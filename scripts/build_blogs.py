#!/usr/bin/env python3
"""Compile Markdown blog posts into static HTML pages aligned with the main site theme (stdlib only)."""

from __future__ import annotations

import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BLOG_DIR = ROOT / "blog"
SITE_URL = "https://lucaf.me"

ICONS_SVG = """  <svg class="icon-library" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
    <symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></symbol>
    <symbol id="i-moon" viewBox="0 0 24 24"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/></symbol>
    <symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 17h16"/></symbol>
    <symbol id="i-github" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/></symbol>
    <symbol id="i-linkedin" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/></symbol>
    <symbol id="i-scholar" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M12 3 1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3Zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9ZM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72Z"/></symbol>
    <symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></symbol>
  </svg>"""

HEADER_HTML = """  <div class="site-shell">
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="/" aria-label="Qingyang (Lucas) Fang — Home">
        <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="6" height="6" rx="1.5" fill="currentColor" />
          <rect x="3" y="11" width="6" height="6" rx="1.5" fill="currentColor" opacity="0.72" />
          <rect x="3" y="19" width="6" height="6" rx="1.5" fill="currentColor" />
          <rect x="11" y="19" width="6" height="6" rx="1.5" fill="currentColor" opacity="0.72" />
          <rect x="19" y="11" width="6" height="6" rx="1.5" fill="#d97757" />
          <rect x="11" y="11" width="6" height="6" rx="1.5" fill="currentColor" opacity="0.28" />
        </svg>
      </a>
      <nav class="desktop-nav" aria-label="Primary navigation">
        <span class="nav-hover-pill" aria-hidden="true"></span>
        <a class="nav-link" href="/">Home</a>
        <a class="nav-link" href="/projects/">Projects</a>
        <a class="nav-link is-active" href="/writings/">Writings</a>
        <a class="nav-link" href="/research/">Research</a>
        <a class="nav-link" href="/connect/">Connect</a>
      </nav>
      <div class="header-actions">
        <a class="icon-btn" href="https://github.com/lucialuka" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub"><svg class="icon"><use href="#i-github"/></svg></a>
        <a class="icon-btn" href="https://www.linkedin.com/in/qingyang-f-0320563a3/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn"><svg class="icon"><use href="#i-linkedin"/></svg></a>
        <button class="icon-btn theme-toggle" type="button" aria-label="Switch theme"><svg class="icon"><use href="#i-sun"/></svg></button>
        <button class="menu-toggle" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="mobile-nav"><svg class="icon"><use href="#i-menu"/></svg></button>
      </div>
    </div>
  </header>

  <nav id="mobile-nav" class="mobile-nav" aria-label="Mobile navigation" hidden>
    <a href="/">Home</a>
    <a href="/projects/">Projects</a>
    <a href="/writings/">Writings</a>
    <a href="/research/">Research</a>
    <a href="/connect/">Connect</a>
  </nav>"""

FOOTER_HTML = """  <footer class="site-footer">
    <div class="container">
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:20px;">
        <div>
          <p style="margin:0;font-family:var(--font-serif);font-size:20px;color:var(--ink);">Built to be understood, verified, and kept in human hands.</p>
          <p style="margin:6px 0 0;font-size:13.5px;color:var(--ink-muted);">Qingyang (Lucas) Fang · California, United States</p>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <a class="icon-btn" href="https://github.com/lucialuka" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub"><svg class="icon"><use href="#i-github"/></svg></a>
          <a class="icon-btn" href="https://www.linkedin.com/in/qingyang-f-0320563a3/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn"><svg class="icon"><use href="#i-linkedin"/></svg></a>
          <a class="icon-btn" href="https://scholar.google.com/citations?user=5snMbcMAAAAJ&hl=en" target="_blank" rel="noopener noreferrer" aria-label="Google Scholar" title="Google Scholar"><svg class="icon"><use href="#i-scholar"/></svg></a>
          <a class="icon-btn" href="mailto:LucasFang2@outlook.com" aria-label="Email LucasFang2@outlook.com" title="LucasFang2@outlook.com"><svg class="icon"><use href="#i-mail"/></svg></a>
        </div>
      </div>
      <div class="footer-bottom">
        <nav aria-label="Footer navigation" style="display:flex;flex-wrap:wrap;gap:18px;">
          <a href="/">Home</a>
          <a href="/projects/">Projects</a>
          <a href="/writings/">Writings</a>
          <a href="/research/">Research</a>
          <a href="/connect/">Connect</a>
        </nav>
        <span>© 2026 Qingyang (Lucas) Fang</span>
      </div>
    </div>
  </footer>
  </div>"""


def parse_frontmatter(text: str) -> tuple[dict[str, str], str]:
    text = text.replace("\r\n", "\n")
    if text.startswith("---\n"):
        end = text.find("\n---\n", 4)
        if end != -1:
            raw_meta = text[4:end]
            body = text[end + 5:]
            meta: dict[str, str] = {}
            for line in raw_meta.splitlines():
                if ":" in line:
                    k, v = line.split(":", 1)
                    meta[k.strip()] = v.strip()
            return meta, body.strip()
    return {}, text.strip()


def format_inline(text: str) -> str:
    tokens: list[str] = []

    def stash(html_chunk: str) -> str:
        idx = len(tokens)
        tokens.append(html_chunk)
        return f"\x00{idx}\x00"

    def repl_code(m: re.Match[str]) -> str:
        return stash(f"<code>{html.escape(m.group(1))}</code>")

    text = re.sub(r"`([^`]+)`", repl_code, text)

    def repl_link(m: re.Match[str]) -> str:
        label = format_inline(m.group(1))
        url = html.escape(m.group(2), quote=True)
        external = url.startswith("http://") or url.startswith("https://")
        extra = ' target="_blank" rel="noopener noreferrer"' if external else ""
        return stash(f'<a href="{url}"{extra}>{label}</a>')

    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", repl_link, text)

    escaped = html.escape(text)
    escaped = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", escaped)
    escaped = re.sub(r"\*([^*]+)\*", r"<em>\1</em>", escaped)

    for idx, chunk in enumerate(tokens):
        escaped = escaped.replace(f"\x00{idx}\x00", chunk)
    return escaped


def render_markdown(md: str) -> str:
    lines = md.splitlines()
    out: list[str] = []
    i = 0
    n = len(lines)

    while i < n:
        line = lines[i]
        stripped = line.strip()
        if not stripped:
            i += 1
            continue

        viz_match = re.fullmatch(r"<!--\s*viz:([a-zA-Z0-9_-]+)\s*-->", stripped)
        if viz_match:
            out.append(f'<div data-viz="{html.escape(viz_match.group(1))}"></div>')
            i += 1
            continue

        if stripped.startswith("```"):
            i += 1
            code_lines: list[str] = []
            while i < n and not lines[i].strip().startswith("```"):
                code_lines.append(lines[i])
                i += 1
            i += 1
            code_body = html.escape("\n".join(code_lines))
            out.append(f"<pre><code>{code_body}</code></pre>")
            continue

        h_match = re.match(r"^(#{2,4})\s+(.+)$", stripped)
        if h_match:
            level = len(h_match.group(1))
            out.append(f"<h{level}>{format_inline(h_match.group(2).strip())}</h{level}>")
            i += 1
            continue

        if stripped.startswith(">"):
            q_lines: list[str] = []
            while i < n and lines[i].strip().startswith(">"):
                q_lines.append(lines[i].strip().lstrip(">").strip())
                i += 1
            q_text = format_inline(" ".join(q_lines))
            out.append(f"<blockquote><p>{q_text}</p></blockquote>")
            continue

        if stripped.startswith("|") and i + 1 < n and re.match(r"^\|[\s:|-]+\|?$", lines[i + 1].strip()):
            headers = [c.strip() for c in stripped.strip("|").split("|")]
            i += 2
            rows: list[list[str]] = []
            while i < n and lines[i].strip().startswith("|"):
                rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")])
                i += 1
            thead = "".join(f"<th>{format_inline(h)}</th>" for h in headers)
            tbody = "".join(
                "<tr>" + "".join(f"<td>{format_inline(cell)}</td>" for cell in row) + "</tr>"
                for row in rows
            )
            out.append(
                f'<div class="data-table-wrap"><table class="data-table"><thead><tr>{thead}</tr></thead><tbody>{tbody}</tbody></table></div>'
            )
            continue

        if re.match(r"^[-*]\s+", stripped):
            items: list[str] = []
            while i < n and re.match(r"^[-*]\s+", lines[i].strip()):
                item_text = re.sub(r"^[-*]\s+", "", lines[i].strip())
                items.append(f"<li>{format_inline(item_text)}</li>")
                i += 1
            out.append("<ul>\n" + "\n".join(items) + "\n</ul>")
            continue

        if re.match(r"^\d+\.\s+", stripped):
            items = []
            while i < n and re.match(r"^\d+\.\s+", lines[i].strip()):
                item_text = re.sub(r"^\d+\.\s+", "", lines[i].strip())
                items.append(f"<li>{format_inline(item_text)}</li>")
                i += 1
            out.append("<ol>\n" + "\n".join(items) + "\n</ol>")
            continue

        p_lines: list[str] = []
        while i < n:
            cur = lines[i].strip()
            if (
                not cur
                or cur.startswith("#")
                or cur.startswith(">")
                or cur.startswith("```")
                or cur.startswith("|")
                or re.match(r"^[-*]\s+", cur)
                or re.match(r"^\d+\.\s+", cur)
                or re.fullmatch(r"<!--\s*viz:[a-zA-Z0-9_-]+\s*-->", cur)
            ):
                break
            p_lines.append(cur)
            i += 1
        p_text = format_inline(" ".join(p_lines))
        out.append(f"<p>{p_text}</p>")

    return "\n".join(out)


def page_head(title: str, description: str, canonical: str, with_viz: bool = False) -> str:
    viz_tag = '\n  <script src="/visualizations.js?v=20261217a" defer></script>' if with_viz else ""
    return f"""<!doctype html>
<html lang="en" class="dark" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark light">
  <meta name="theme-color" content="#000000">
  <script>try{{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark")t="dark";document.documentElement.dataset.theme=t;document.documentElement.classList.toggle("dark",t==="dark");var m=document.querySelector("meta[name=theme-color]");if(m)m.content=t==="light"?"#f5f0e6":"#000000"}}catch(e){{document.documentElement.dataset.theme="dark";document.documentElement.classList.add("dark")}}</script>
  <meta name="description" content="{html.escape(description, quote=True)}">
  <link rel="canonical" href="{html.escape(canonical, quote=True)}">
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,400..600;1,8..60,400..600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/styles.css">{viz_tag}
  <title>{html.escape(title)}</title>
</head>"""


def build_posts() -> list[dict[str, object]]:
    branches = [
        ("technical", "Technical Blog", True),
        ("insights", "Essays & Insights", False),
    ]
    all_posts: list[dict[str, object]] = []

    for folder, branch_title, is_tech in branches:
        branch_dir = BLOG_DIR / folder
        branch_dir.mkdir(parents=True, exist_ok=True)
        for md_path in sorted(branch_dir.glob("*.md")):
            meta, body_md = parse_frontmatter(md_path.read_text(encoding="utf-8"))
            slug = md_path.stem
            url = f"/blog/{folder}/{slug}.html"
            title = meta.get("title", slug)
            summary = meta.get("summary", "")
            badge = meta.get("badge", branch_title)
            meta_line = meta.get("meta", "")
            nav_label = meta.get("nav_label", title)
            tags = [p.strip() for p in re.split(r",\s+", meta.get("pills", "")) if p.strip()]
            body_html = render_markdown(body_md)
            has_viz = "data-viz=" in body_html

            meta_parts = [*tags]
            if meta_line:
                meta_parts.append(meta_line)
            meta_html = (
                f'<p class="article-meta" style="margin-top:14px;font-family:var(--font-mono);font-size:12.5px;">{" · ".join(html.escape(part) for part in meta_parts)}</p>'
                if meta_parts
                else ""
            )

            all_posts.append({
                "folder": folder,
                "branch_title": branch_title,
                "branch_url": f"/blog/{folder}/",
                "url": url,
                "canonical": f"{SITE_URL}{url}",
                "title": title,
                "summary": summary,
                "badge": badge,
                "meta": meta_line,
                "nav_label": nav_label,
                "is_tech": is_tech,
                "has_viz": has_viz,
                "body_html": body_html,
                "meta_html": meta_html,
                "out_path": branch_dir / f"{slug}.html",
            })

    for p in all_posts:
        article_html = f"""{page_head(f"{p['title']} — Qingyang (Lucas) Fang", str(p['summary']), str(p['canonical']), with_viz=bool(p['has_viz']))}
<body data-page="article">
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="scroll-progress" aria-hidden="true"></div>
{ICONS_SVG}
{HEADER_HTML}
  <main id="main">
    <div class="container tree-bar">
      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <span class="crumb-sep">/</span>
        <a href="/writings/">Writings</a>
        <span class="crumb-sep">/</span>
        <a href="{p['branch_url']}">{html.escape(str(p['branch_title']))}</a>
        <span class="crumb-sep">/</span>
        <span class="crumb-current">{html.escape(str(p['nav_label']))}</span>
      </nav>
    </div>

    <article class="prose">
      <div class="container-narrow">
        <header class="prose-header">
          <div style="font-size:13px;font-weight:500;color:var(--accent);">{html.escape(str(p['branch_title']))} · {html.escape(str(p['badge']))}</div>
          <h1>{html.escape(str(p['title']))}</h1>
          <p class="lede">{html.escape(str(p['summary']))}</p>
          {p['meta_html']}
        </header>

        <div class="prose-body">
{p['body_html']}
        </div>
      </div>
    </article>
  </main>
{FOOTER_HTML}
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
"""
        Path(p["out_path"]).write_text(article_html, encoding="utf-8")

    urls = [
        f"{SITE_URL}/",
        f"{SITE_URL}/projects/",
        f"{SITE_URL}/writings/",
        f"{SITE_URL}/research/",
        f"{SITE_URL}/connect/",
        f"{SITE_URL}/blog/",
        f"{SITE_URL}/blog/technical/",
        f"{SITE_URL}/blog/insights/",
        *[str(p["canonical"]) for p in all_posts],
    ]
    sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    sitemap += "\n".join(f"  <url><loc>{u}</loc></url>" for u in urls)
    sitemap += "\n</urlset>\n"
    (ROOT / "sitemap.xml").write_text(sitemap, encoding="utf-8")

    return all_posts


if __name__ == "__main__":
    built = build_posts()
    print(f"Built {len(built)} blog article pages + sitemap.xml")
