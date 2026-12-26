/**
 * Minimal, safe YAML frontmatter parser and YAML serializer with zero dependencies.
 * Handles scalars, folded/literal block scalars (>- / |), flat/nested maps, and string arrays.
 */

export function parseFrontmatter(markdown) {
  const normalized = markdown.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { data: null, body: normalized, error: 'Missing opening --- frontmatter fence' };
  }
  const endIdx = normalized.indexOf('\n---\n', 4);
  const altEnd = normalized.endsWith('\n---') ? normalized.length - 4 : -1;
  const closeIdx = endIdx !== -1 ? endIdx : altEnd;
  if (closeIdx === -1) {
    return { data: null, body: normalized, error: 'Missing closing --- frontmatter fence' };
  }
  const rawYaml = normalized.slice(4, closeIdx);
  const body = normalized.slice(closeIdx + (endIdx !== -1 ? 5 : 4)).replace(/^\n/, '');
  const data = parseSimpleYaml(rawYaml);
  return { data, body, error: null };
}

export function parseSimpleYaml(raw) {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const root = {};
  const stack = [{ indent: -1, container: root }];

  let i = 0;
  while (i < lines.length) {
    const rawLine = lines[i];
    if (!rawLine.trim() || rawLine.trim().startsWith('#')) {
      i += 1;
      continue;
    }
    const indent = rawLine.search(/\S/);
    const trimmed = rawLine.trim();

    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) {
      stack.pop();
    }
    const parent = stack[stack.length - 1].container;

    if (trimmed.startsWith('- ')) {
      if (Array.isArray(parent)) {
        parent.push(parseScalar(trimmed.slice(2).trim()));
      }
      i += 1;
      continue;
    }

    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) {
      i += 1;
      continue;
    }

    const key = trimmed.slice(0, colonIdx).trim();
    const rest = trimmed.slice(colonIdx + 1).trim();

    if (rest === '>-' || rest === '>' || rest === '|-' || rest === '|') {
      const folded = rest.startsWith('>');
      const blockLines = [];
      let j = i + 1;
      while (j < lines.length) {
        const nextLine = lines[j];
        if (!nextLine.trim()) {
          blockLines.push('');
          j += 1;
          continue;
        }
        const nextIndent = nextLine.search(/\S/);
        if (nextIndent <= indent) break;
        blockLines.push(nextLine.trim());
        j += 1;
      }
      parent[key] = folded
        ? blockLines.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()
        : blockLines.join('\n').trim();
      i = j;
      continue;
    }

    if (rest === '') {
      // Peek next non-empty line to decide array vs object
      let nextIdx = i + 1;
      while (nextIdx < lines.length && (!lines[nextIdx].trim() || lines[nextIdx].trim().startsWith('#'))) {
        nextIdx += 1;
      }
      const nextTrimmed = nextIdx < lines.length ? lines[nextIdx].trim() : '';
      const child = nextTrimmed.startsWith('- ') ? [] : {};
      parent[key] = child;
      stack.push({ indent, container: child });
      i += 1;
      continue;
    }

    parent[key] = parseScalar(rest);
    i += 1;
  }

  return root;
}

function parseScalar(raw) {
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  if (raw === 'null' || raw === '~') return null;
  if (raw === '[]') return [];
  if (raw === '{}') return {};
  if (/^-?\d+(\.\d+)?$/.test(raw)) return Number(raw);
  if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) {
    return raw.slice(1, -1).replace(/\\"/g, '"').replace(/\\n/g, '\n');
  }
  return raw;
}

export function toYaml(value, indent = 0) {
  const pad = ' '.repeat(indent);
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean' || typeof value === 'number') return String(value);
  if (typeof value === 'string') {
    if (value === '' || /[:#\[\]{}&*!|>'"%@`\n]/.test(value) || /^\s|\s$/.test(value)) {
      return JSON.stringify(value);
    }
    return value;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    return value
      .map((item) => {
        if (item !== null && typeof item === 'object') {
          const lines = toYaml(item, indent + 2).split('\n');
          return `${pad}- ${lines[0].trimStart()}${lines.length > 1 ? '\n' + lines.slice(1).join('\n') : ''}`;
        }
        return `${pad}- ${toYaml(item, indent + 2)}`;
      })
      .join('\n');
  }
  const entries = Object.entries(value);
  if (entries.length === 0) return '{}';
  return entries
    .map(([key, val]) => {
      if (val !== null && typeof val === 'object' && !(Array.isArray(val) && val.length === 0) && Object.keys(val).length > 0) {
        return `${pad}${key}:\n${toYaml(val, indent + 2)}`;
      }
      if (Array.isArray(val) && val.length === 0) {
        return `${pad}${key}: []`;
      }
      if (val !== null && typeof val === 'object' && !Array.isArray(val) && Object.keys(val).length === 0) {
        return `${pad}${key}: {}`;
      }
      return `${pad}${key}: ${toYaml(val, indent)}`;
    })
    .join('\n');
}
