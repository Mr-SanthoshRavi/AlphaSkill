import fs from 'node:fs';
import path from 'node:path';
import { parseArgs, readTextSafe, walkFiles, writeFileAtomic, isMainModule } from '../lib/fs-utils.mjs';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderInline(raw, currentRelDir) {
  // Extract code spans first to prevent markdown formatting inside inline code
  const codes = [];
  let text = raw.replace(/`([^`]+)`/g, (_, code) => {
    const id = `\u0000CODE${codes.length}\u0000`;
    codes.push(`<code>${escapeHtml(code)}</code>`);
    return id;
  });

  text = escapeHtml(text);

  // Images ![alt](src)
  text = text.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => {
    const resolvedSrc = src.startsWith('http') ? src : path.posix.normalize(path.posix.join(currentRelDir, src));
    const fixedSrc = resolvedSrc.replace(/^\.\.\//, '');
    return `<img src="${escapeHtml(fixedSrc.startsWith('assets/') ? rootPrefix(currentRelDir) + fixedSrc : src)}" alt="${alt}" loading="lazy" />`;
  });

  // Links [label](href)
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    let outHref = href;
    if (!/^https?:|^#|^mailto:/.test(href)) {
      outHref = href.replace(/\.md(#.*)?$/, '.html$1');
    }
    return `<a href="${escapeHtml(outHref)}">${label}</a>`;
  });

  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/\*([^*]+)\*/g, '<em>$1</em>');

  return text.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codes[Number(idx)]);
}

function rootPrefix(relDir) {
  if (!relDir || relDir === '.') return './';
  const depth = relDir.split('/').filter(Boolean).length;
  return '../'.repeat(depth);
}

function markdownToHtml(md, relPath) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const currentRelDir = path.posix.dirname(relPath);
  const html = [];
  let title = path.basename(relPath, '.md');
  let description = 'AlphaSkill open-source Agent Skill documentation.';
  let inCode = false;
  let codeLang = '';
  let codeLines = [];
  let inList = false;
  let inTable = false;
  let tableHeaderDone = false;

  const closeList = () => { if (inList) { html.push('</ul>'); inList = false; } };
  const closeTable = () => { if (inTable) { html.push('</tbody></table></div>'); inTable = false; tableHeaderDone = false; } };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.startsWith('```')) {
      if (inCode) {
        html.push(`<div class="code-wrap"><button class="copy-btn" type="button" aria-label="Copy code">Copy</button><pre><code class="lang-${escapeHtml(codeLang)}">${escapeHtml(codeLines.join('\n'))}</code></pre></div>`);
        inCode = false; codeLang = ''; codeLines = [];
      } else {
        closeList(); closeTable();
        inCode = true;
        codeLang = line.slice(3).trim() || 'text';
      }
      continue;
    }
    if (inCode) { codeLines.push(line); continue; }

    const trimmed = line.trim();
    if (!trimmed) { closeList(); closeTable(); continue; }

    if (trimmed === '---') { closeList(); closeTable(); html.push('<hr />'); continue; }

    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      closeList(); closeTable();
      const level = headingMatch[1].length;
      const rawTitle = headingMatch[2].trim();
      if (level === 1 && title === path.basename(relPath, '.md')) title = rawTitle.replace(/`/g, '');
      const slug = rawTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      html.push(`<h${level} id="${slug}">${renderInline(rawTitle, currentRelDir)}</h${level}>`);
      continue;
    }

    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      closeList();
      const cells = trimmed.slice(1, -1).split('|').map((c) => c.trim());
      if (cells.every((c) => /^:?-{2,}:?$/.test(c))) {
        tableHeaderDone = true;
        continue;
      }
      if (!inTable) {
        inTable = true;
        tableHeaderDone = false;
        html.push('<div class="table-wrap"><table><thead><tr>' + cells.map((c) => `<th>${renderInline(c, currentRelDir)}</th>`).join('') + '</tr></thead><tbody>');
      } else {
        html.push('<tr>' + cells.map((c) => `<td>${renderInline(c, currentRelDir)}</td>`).join('') + '</tr>');
      }
      continue;
    }
    closeTable();

    if (trimmed.startsWith('> ')) {
      closeList();
      html.push(`<blockquote><p>${renderInline(trimmed.slice(2), currentRelDir)}</p></blockquote>`);
      continue;
    }

    if (/^[-*]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
      if (!inList) { html.push('<ul>'); inList = true; }
      const itemText = trimmed.replace(/^([-*]|\d+\.)\s+/, '');
      html.push(`<li>${renderInline(itemText, currentRelDir)}</li>`);
      continue;
    }
    closeList();

    if (description === 'AlphaSkill open-source Agent Skill documentation.' && !trimmed.startsWith('![')) {
      description = trimmed.replace(/[*`#]/g, '').slice(0, 155);
    }
    html.push(`<p>${renderInline(trimmed, currentRelDir)}</p>`);
  }

  closeList();
  closeTable();
  return { title, description, bodyHtml: html.join('\n') };
}

const CSS = `:root {
  --bg: #0B1220; --surface: #111827; --elevated: #1E293B;
  --accent: #6366F1; --teal: #14B8A6; --fg: #F8FAFC;
  --muted: #94A3B8; --border: #334155;
}
:root[data-theme="light"] {
  --bg: #F8FAFC; --surface: #FFFFFF; --elevated: #F1F5F9;
  --accent: #4F46E5; --teal: #0F766E; --fg: #0F172A;
  --muted: #475569; --border: #CBD5E1;
}
* { box-sizing: border-box; }
html, body { margin: 0; background: var(--bg); color: var(--fg); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.65; }
a { color: var(--teal); text-decoration: none; }
a:hover { text-decoration: underline; }
.topbar { position: sticky; top: 0; z-index: 20; display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.75rem 1.25rem; background: var(--surface); border-bottom: 1px solid var(--border); }
.brand { display: flex; align-items: center; gap: 0.55rem; font-weight: 700; color: var(--fg); white-space: nowrap; }
.topbar-actions { display: flex; align-items: center; gap: 0.5rem; }
.btn { background: var(--elevated); color: var(--fg); border: 1px solid var(--border); border-radius: 8px; padding: 0.38rem 0.75rem; font-size: 0.85rem; cursor: pointer; }
.menu-btn { display: none; }
.layout { display: grid; grid-template-columns: 270px minmax(0, 1fr); max-width: 1380px; margin: 0 auto; min-height: calc(100dvh - 58px); }
.sidebar { border-right: 1px solid var(--border); background: var(--surface); padding: 1rem; position: sticky; top: 58px; height: calc(100dvh - 58px); overflow-y: auto; }
.search { width: 100%; padding: 0.5rem 0.7rem; border-radius: 8px; border: 1px solid var(--border); background: var(--bg); color: var(--fg); margin-bottom: 0.9rem; font-size: 0.9rem; }
.nav-group { margin-bottom: 1rem; }
.nav-label { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted); font-weight: 700; margin: 0 0 0.35rem; }
.nav-link { display: block; padding: 0.25rem 0.5rem; border-radius: 6px; font-size: 0.88rem; color: var(--fg); }
.nav-link.active { background: var(--elevated); color: var(--teal); font-weight: 600; }
.content { padding: 2rem clamp(1rem, 4vw, 3rem); max-width: 900px; width: 100%; }
.content img { max-width: 100%; height: auto; border-radius: 10px; margin: 1rem 0; }
.content h1 { margin-top: 0; font-size: clamp(1.6rem, 3vw, 2.2rem); letter-spacing: -0.02em; }
.content h2 { margin-top: 2rem; border-bottom: 1px solid var(--border); padding-bottom: 0.3rem; }
.content code { font-family: ui-monospace, Consolas, Menlo, monospace; font-size: 0.88em; background: var(--elevated); padding: 0.12rem 0.35rem; border-radius: 5px; }
.code-wrap { position: relative; margin: 1rem 0; }
.code-wrap pre { margin: 0; padding: 1rem; border-radius: 10px; background: #0F172A; color: #F8FAFC; overflow-x: auto; border: 1px solid var(--border); }
.code-wrap pre code { background: none; padding: 0; color: inherit; }
.copy-btn { position: absolute; top: 0.55rem; right: 0.55rem; background: #1E293B; color: #F8FAFC; border: 1px solid #334155; border-radius: 6px; padding: 0.22rem 0.55rem; font-size: 0.75rem; cursor: pointer; }
.table-wrap { overflow-x: auto; margin: 1rem 0; }
table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
th, td { border: 1px solid var(--border); padding: 0.55rem 0.75rem; text-align: left; }
th { background: var(--elevated); }
blockquote { margin: 1rem 0; padding: 0.65rem 1rem; border-left: 3px solid var(--accent); background: var(--elevated); border-radius: 0 8px 8px 0; }
.footer { margin-top: 3rem; padding-top: 1rem; border-top: 1px solid var(--border); font-size: 0.82rem; color: var(--muted); }
@media (max-width: 860px) {
  .layout { grid-template-columns: 1fr; }
  .menu-btn { display: inline-block; }
  .sidebar { display: none; position: fixed; left: 0; right: 0; top: 56px; bottom: 0; z-index: 30; height: auto; }
  .sidebar.open { display: block; }
}`;

const JS = `(() => {
  const root = document.documentElement;
  const saved = localStorage.getItem('as-theme');
  if (saved) root.dataset.theme = saved;
  const toggle = document.getElementById('theme-toggle');
  if (toggle) toggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    localStorage.setItem('as-theme', next);
  });
  const menu = document.getElementById('menu-toggle');
  const sidebar = document.getElementById('sidebar');
  if (menu && sidebar) menu.addEventListener('click', () => sidebar.classList.toggle('open'));
  const search = document.getElementById('doc-search');
  if (search) search.addEventListener('input', () => {
    const q = search.value.trim().toLowerCase();
    document.querySelectorAll('.nav-link').forEach((el) => {
      el.style.display = !q || el.textContent.toLowerCase().includes(q) ? 'block' : 'none';
    });
  });
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = btn.parentElement.querySelector('code')?.textContent || '';
      try { await navigator.clipboard.writeText(code); btn.textContent = 'Copied'; setTimeout(() => btn.textContent = 'Copy', 1200); }
      catch { btn.textContent = 'Copy failed'; }
    });
  });
})();`;

export function buildDocsSite(repoRoot = process.cwd(), options = {}) {
  const root = path.resolve(repoRoot);
  const docsDir = path.join(root, 'docs');
  const outDir = path.resolve(options.outDir || path.join(root, '_site'));
  const siteUrl = options.siteUrl ? String(options.siteUrl).replace(/\/+$/, '') : '';

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  // Copy assets/ so diagrams/icons load cleanly offline and on GitHub Pages
  const assetsSrc = path.join(root, 'assets');
  if (fs.existsSync(assetsSrc)) {
    fs.cpSync(assetsSrc, path.join(outDir, 'assets'), { recursive: true });
  }

  const mdFiles = walkFiles(docsDir, { maxFiles: 300, extensions: new Set(['.md']) });
  const pages = mdFiles.map((f) => {
    const content = readTextSafe(f.fullPath) || '';
    const parsed = markdownToHtml(content, f.relPath);
    const group = f.relPath.includes('/') ? f.relPath.split('/')[0] : 'overview';
    return {
      relPath: f.relPath,
      htmlPath: f.relPath.replace(/\.md$/, '.html'),
      group,
      ...parsed
    };
  });

  // Group nav items
  const groups = new Map();
  for (const p of pages) {
    if (!groups.has(p.group)) groups.set(p.group, []);
    groups.get(p.group).push(p);
  }

  for (const page of pages) {
    const prefix = rootPrefix(path.posix.dirname(page.htmlPath));
    const navHtml = [...groups.entries()].map(([grp, items]) => {
      const links = items.map((item) => {
        const cls = item.htmlPath === page.htmlPath ? 'nav-link active' : 'nav-link';
        return `<a class="${cls}" href="${prefix}${item.htmlPath}">${escapeHtml(item.title)}</a>`;
      }).join('\n');
      return `<div class="nav-group"><p class="nav-label">${escapeHtml(grp.replace(/-/g, ' '))}</p>${links}</div>`;
    }).join('\n');

    const canonicalTag = siteUrl ? `<link rel="canonical" href="${escapeHtml(`${siteUrl}/${page.htmlPath}`)}" />` : '';
    const doc = `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(page.title)} — AlphaSkill Docs</title>
  <meta name="description" content="${escapeHtml(page.description)}" />
  <meta property="og:title" content="${escapeHtml(page.title)} — AlphaSkill" />
  <meta property="og:description" content="${escapeHtml(page.description)}" />
  <meta property="og:type" content="article" />
  ${canonicalTag}
  <link rel="icon" type="image/svg+xml" href="${prefix}assets/brand/alphaskill-icon.svg" />
  <link rel="stylesheet" href="${prefix}style.css" />
</head>
<body>
  <header class="topbar">
    <a class="brand" href="${prefix}index.html">
      <img src="${prefix}assets/brand/alphaskill-icon.svg" alt="AlphaSkill" width="26" height="26" />
      <span>AlphaSkill Docs</span>
      <span style="font-size:0.75rem;color:var(--muted);font-weight:500;">v1.0.0</span>
    </a>
    <div class="topbar-actions">
      <button id="theme-toggle" class="btn" type="button">Theme</button>
      <button id="menu-toggle" class="btn menu-btn" type="button">Menu</button>
    </div>
  </header>
  <div class="layout">
    <aside id="sidebar" class="sidebar" aria-label="Documentation navigation">
      <input id="doc-search" class="search" type="search" placeholder="Filter pages..." aria-label="Filter documentation pages" />
      ${navHtml}
    </aside>
    <main class="content">
      ${page.bodyHtml}
      <footer class="footer">AlphaSkill v1.0.0 · Zero-dependency docs build · MIT License (original AlphaSkill content)</footer>
    </main>
  </div>
  <script src="${prefix}app.js" defer></script>
</body>
</html>\n`;

    writeFileAtomic(path.join(outDir, page.htmlPath), doc);
  }

  writeFileAtomic(path.join(outDir, 'style.css'), CSS);
  writeFileAtomic(path.join(outDir, 'app.js'), JS);
  writeFileAtomic(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n${siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml\n` : ''}`);

  if (siteUrl) {
    const urls = pages.map((p) => `  <url><loc>${escapeHtml(`${siteUrl}/${p.htmlPath}`)}</loc></url>`).join('\n');
    writeFileAtomic(path.join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  }

  return { outDir, pagesBuilt: pages.length, sitemapGenerated: Boolean(siteUrl) };
}

if (isMainModule(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const outDir = typeof args.flags.out === 'string' ? args.flags.out : undefined;
  const siteUrl = typeof args.flags['site-url'] === 'string' ? args.flags['site-url'] : undefined;
  const result = buildDocsSite(process.cwd(), { outDir, siteUrl });
  console.log(`Built AlphaSkill docs site: ${result.pagesBuilt} pages -> ${result.outDir} (sitemap: ${result.sitemapGenerated})`);
}
