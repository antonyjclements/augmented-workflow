#!/usr/bin/env ruby
# Read-only selector validation. No tracker access, dispatch or state writes.
require 'yaml'
require 'json'
require 'digest'
require 'optparse'
require 'open3'

def require_value(condition, message)
  raise ArgumentError, message unless condition
end

def mapping(value, allowed, name)
  require_value(value.is_a?(Hash), "#{name} must be a mapping")
  require_value((value.keys - allowed).empty?, "unsupported #{name} keys")
end

def text?(value)
  value.is_a?(String) && !value.strip.empty?
end

def unique_keys(node)
  if node.is_a?(Psych::Nodes::Mapping)
    keys = node.children.each_slice(2).map do |key, _|
      require_value(key.is_a?(Psych::Nodes::Scalar), 'YAML keys must be scalars')
      key.value
    end
    require_value(keys.uniq.length == keys.length, 'duplicate YAML keys')
  end
  (node.respond_to?(:children) ? node.children : nil)&.each { |child| unique_keys(child) }
end

begin
  options = { repo: '.' }
  OptionParser.new do |parser|
    parser.on('--repo PATH') { |v| options[:repo] = v }
    parser.on('--queue NAME') { |v| options[:queue] = v }
  end.parse!
  require_value(ARGV.empty?, 'unexpected arguments')
  root = File.realpath(options[:repo])
  filename = File.join(root, '.aw-manager.yml')
  require_value(File.exist?(filename), 'missing .aw-manager.yml; use explicit IDs or configure a queue')
  require_value(!File.symlink?(filename) && File.file?(filename), 'configuration must be a regular non-symlink file')
  top, _, repository = Open3.capture3('git', '-C', root, 'rev-parse', '--show-toplevel')
  require_value(repository.success? && File.realpath(top.strip) == root, '--repo must be the repository root')
  tracked, _, status = Open3.capture3('git', '-C', root, 'ls-files', '--', '.aw-manager.yml')
  require_value(status.success?, 'cannot inspect configuration tracking status')
  require_value(tracked.empty?, 'configuration is tracked; do not untrack automatically')
  _, _, ignored = Open3.capture3('git', '-C', root, 'check-ignore', '-q', '--', '.aw-manager.yml')
  require_value(ignored.success?, 'configuration must be ignored with /.aw-manager.yml')

  raw = File.read(filename)
  unique_keys(Psych.parse_stream(raw))
  config = YAML.safe_load(raw, permitted_classes: [], permitted_symbols: [], aliases: false)
  mapping(config, %w[version default_queue queues], 'configuration')
  require_value(config['version'].is_a?(Integer) && config['version'] == 1, 'unsupported configuration version')
  queues = config['queues']
  require_value(queues.is_a?(Hash) && !queues.empty?, 'queues must be a nonempty mapping')
  normalized = {}
  queues.each do |name, queue|
    require_value(text?(name), 'queue names must be nonempty strings')
    mapping(queue, %w[provider filter max_tickets], 'queue')
    limit = queue.fetch('max_tickets', 10)
    require_value(limit.is_a?(Integer) && (1..100).cover?(limit), 'max_tickets must be 1–100')
    filter = queue['filter']
    provider = queue['provider']
    case provider
    when 'jira'
      mapping(filter, %w[jql saved_filter], 'Jira filter')
      require_value(filter.length == 1, 'Jira requires exactly one selector')
      if filter.key?('jql')
        require_value(text?(filter['jql']), 'jql must be a nonempty string')
        request = { 'jql' => filter['jql'] }
      else
        id = filter['saved_filter']
        require_value((id.is_a?(String) || id.is_a?(Integer)) && /\A[1-9][0-9]*\z/.match?(id.to_s), 'saved_filter must be a positive numeric ID')
        request = { 'jql' => "filter = #{id}" }
      end
    when 'linear'
      mapping(filter, %w[team project state label assignee customView priority], 'Linear filter')
      require_value(!filter.empty?, 'Linear filter must not be empty')
      filter.each do |key, value|
        valid = key == 'priority' ? value.is_a?(Integer) && (0..4).cover?(value) : text?(value)
        require_value(valid, "invalid Linear #{key}")
      end
      request = filter
    else
      raise ArgumentError, 'provider must be jira or linear'
    end
    normalized[name] = { provider: provider, request: request, max_tickets: limit }
  end
  default = config['default_queue']
  if config.key?('default_queue')
    require_value(text?(default) && normalized.key?(default), 'unknown default_queue')
  end
  selected = options[:queue] || default || (normalized.keys.first if normalized.length == 1)
  require_value(selected, 'multiple queues; select --queue NAME')
  require_value(normalized.key?(selected), 'unknown queue')
  puts JSON.pretty_generate(normalized.fetch(selected).merge(queue: selected,
    config: '.aw-manager.yml', config_sha256: Digest::SHA256.hexdigest(raw)))
rescue Psych::Exception
  warn 'aw-manage: invalid YAML (unsafe tags and aliases are not supported)'
  exit 1
rescue ArgumentError, OptionParser::ParseError, SystemCallError => error
  warn "aw-manage: #{error.message}"
  exit 1
end
