#!/usr/bin/env python3
"""Compile Markdown blog posts into static Apple-fluid HTML pages (stdlib only)."""

from __future__ import annotations

import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BLOG_DIR = ROOT / "blog"
SITE_URL = "https://lucaf.me"

ICONS_SVG = """  <svg class="icon-library" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></symbol>
    <symbol id="i-moon" viewBox="0 0 24 24"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/></symbol>
    <symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 17h16"/></symbol>
    <symbol id="i-chevron" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>
  </svg>"""

HEADER_HTML = """  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="/">Lucas Fang</a>
      <nav class="desktop-nav" aria-label="Primary navigation">
        <a class="nav-link" href="/">About</a>
        <a class="nav-link" href="/projects/">Projects</a>
        <div class="nav-branch">
          <a class="nav-link is-active" href="/blog/">Writing <svg class="icon" style="width:12px;height:12px"><use href="#i-chevron"/></svg></a>
          <div class="nav-dropdown" role="menu">
            <a href="/blog/technical/"><strong>Technical</strong><span>OpenAssembler, SM80, and distributed learning</span></a>
            <a href="/blog/insights/"><strong>Insights</strong><span>Essays on engineering and AI</span></a>
          </div>
        </div>
        <a class="nav-link" href="/connect/">Contact</a>
      </nav>
      <div class="header-actions">
        <button class="cmd-btn" type="button" aria-label="Quick navigation"><span>⌘K</span></button>
        <button class="icon-btn theme-toggle" type="button" aria-label="Switch theme"><svg class="icon"><use href="#i-moon"/></svg></button>
        <button class="menu-toggle" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="mobile-nav"><svg class="icon"><use href="#i-menu"/></svg></button>
      </div>
    </div>
  </header>

  <nav id="mobile-nav" class="mobile-nav" aria-label="Mobile navigation" hidden>
    <a href="/">About</a>
    <a href="/projects/">Projects</a>
    <a href="/blog/">Writing</a>
    <a class="is-sub" href="/blog/technical/">Technical</a>
    <a class="is-sub" href="/blog/insights/">Insights</a>
    <a href="/connect/">Contact</a>
  </nav>"""

FOOTER_HTML = """  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-col">
          <h4>Lucas Fang</h4>
          <p>Electrical and computer engineering student. Open-source developer and creator of OpenAssembler.</p>
        </div>
        <div class="footer-col">
          <h4>Site</h4>
          <ul>
            <li><a href="/">About</a></li>
            <li><a href="/projects/">Projects</a></li>
            <li><a href="/connect/">Contact</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Writing</h4>
          <ul>
            <li><a href="/blog/">All writing</a></li>
            <li><a href="/blog/technical/">Technical</a></li>
            <li><a href="/blog/insights/">Insights</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Links</h4>
          <ul>
            <li><a href="https://www.linkedin.com/in/qingyang-f-0320563a3/" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
            <li><a href="https://github.com/lucialuka" target="_blank" rel="noopener noreferrer">GitHub</a></li>
            <li><a href="mailto:LucasFang2@outlook.com">LucasFang2@outlook.com</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© <span id="copyright-year">2026</span> Qingyang (Lucas) Fang</span>
        <span>Press ⌘K to search</span>
      </div>
    </div>
  </footer>"""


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
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark light">
  <meta name="theme-color" content="#000000">
  <script>try{{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark")t="dark";document.documentElement.dataset.theme=t;var m=document.querySelector("meta[name=theme-color]");if(m)m.content=t==="light"?"#f3ead8":"#000000"}}catch(e){{document.documentElement.dataset.theme="dark"}}</script>
  <meta name="description" content="{html.escape(description, quote=True)}">
  <link rel="canonical" href="{html.escape(canonical, quote=True)}">
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
  <script src="/app.js?v=20261223a" defer></script>{viz_tag}
  <title>{html.escape(title)}</title>
</head>"""


def build_posts() -> list[dict[str, object]]:
    branches = [
        ("technical", "Technical", "Writing / Technical", True),
        ("insights", "Insights", "Writing / Insights", False),
    ]
    all_posts: list[dict[str, object]] = []

    for folder, branch_title, _, is_tech in branches:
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
            pills = [p.strip() for p in re.split(r",\s+", meta.get("pills", "")) if p.strip()]
            body_html = render_markdown(body_md)
            has_viz = "data-viz=" in body_html

            pills_html = "".join(f'<span class="pill">{html.escape(p)}</span>' for p in pills)
            meta_span = f"<span>{html.escape(meta_line)}</span>" if meta_line else ""
            meta_html = (
                f'<div class="article-meta">{pills_html}{meta_span}</div>'
                if (pills_html or meta_span)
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
        article_html = f"""{page_head(f"{p['title']} — Lucas Fang", str(p['summary']), str(p['canonical']), with_viz=bool(p['has_viz']))}
<body>
  <a class="skip-link" href="#main">Skip to content</a>
{ICONS_SVG}
{HEADER_HTML}
  <main id="main">
    <div class="container crumb">
      <a href="/">About</a><span>/</span>
      <a href="/blog/">Writing</a><span>/</span>
      <a href="{p['branch_url']}">{html.escape(str(p['branch_title']))}</a><span>/</span>
      <span>{html.escape(str(p['nav_label']))}</span>
    </div>

    <article class="prose">
      <div class="container-narrow">
        <header class="prose-header">
          <p class="kicker">{html.escape(str(p['branch_title']))}</p>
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
  <div id="liquid-root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
"""
        Path(p["out_path"]).write_text(article_html, encoding="utf-8")

    branch_meta = {
        "technical": {
            "title": "Technical",
            "eyebrow": "Writing",
            "lede": "OpenAssembler walkthroughs, SM80 reverse-engineering notes, and distributed-learning analysis with interactive diagrams.",
            "switch_label": "Insights",
            "switch_url": "/blog/insights/",
            "pill_cls": "pill",
            "btn_cls": "btn btn-secondary",
            "btn_label": "Read",
        },
        "insights": {
            "title": "Insights",
            "eyebrow": "Writing",
            "lede": "Essays on AI, engineering, verification, and the work that remains essential.",
            "switch_label": "Technical",
            "switch_url": "/blog/technical/",
            "pill_cls": "pill",
            "btn_cls": "btn btn-secondary",
            "btn_label": "Read",
        },
    }

    for folder, cfg in branch_meta.items():
        posts = sorted(
            [p for p in all_posts if p["folder"] == folder],
            key=lambda item: (str(item["badge"]), str(item["url"])),
        )
        rows_html = "\n\n".join(
            f"""          <a class="list-row" href="{p['url']}">
            <div>
              <p class="meta">{html.escape(str(p['meta'] or p['badge']))}</p>
              <h3>{html.escape(str(p['title']))}</h3>
              <p class="muted">{html.escape(str(p['summary']))}</p>
            </div>
            <span class="meta">{cfg['btn_label']}</span>
          </a>"""
            for p in posts
        )

        branch_html = f"""{page_head(f"{cfg['title']} — Lucas Fang", cfg['lede'], f"{SITE_URL}/blog/{folder}/")}
<body>
  <a class="skip-link" href="#main">Skip to content</a>
{ICONS_SVG}
{HEADER_HTML}
  <main id="main">
    <div class="container crumb">
      <a href="/">About</a><span>/</span>
      <a href="/blog/">Writing</a><span>/</span>
      <span>{html.escape(cfg['title'])}</span>
    </div>

    <section class="page-hero">
      <div class="container">
        <p class="kicker">{html.escape(cfg['eyebrow'])}</p>
        <h1>{html.escape(cfg['title'])}</h1>
        <p class="lede">{html.escape(cfg['lede'])}</p>
        <div class="hero-actions">
          <a class="btn btn-secondary" href="{cfg['switch_url']}">{html.escape(cfg['switch_label'])}</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="group">
{rows_html}
        </div>
      </div>
    </section>
  </main>
{FOOTER_HTML}
  <div id="liquid-root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
"""
        (BLOG_DIR / folder / "index.html").write_text(branch_html, encoding="utf-8")

    tech_count = sum(1 for p in all_posts if p["folder"] == "technical")
    ins_count = sum(1 for p in all_posts if p["folder"] == "insights")
    recent_rows = "\n\n".join(
        f"""            <a class="list-row" href="{p['url']}">
              <div>
                <p class="meta">{'Technical' if p['is_tech'] else 'Insights'} · {html.escape(str(p['meta']))}</p>
                <h3>{html.escape(str(p['title']))}</h3>
                <p class="muted">{html.escape(str(p['summary']))}</p>
              </div>
              <span class="meta">Read</span>
            </a>"""
        for p in all_posts
    )

    hub_html = f"""{page_head("Writing — Lucas Fang", "Writing by Lucas Fang: technical notes on OpenAssembler, SM80, and decentralized learning, plus essays on engineering and AI.", f"{SITE_URL}/blog/")}
<body>
  <a class="skip-link" href="#main">Skip to content</a>
{ICONS_SVG}
{HEADER_HTML}
  <main id="main">
    <div class="container crumb">
      <a href="/">About</a><span>/</span>
      <span>Writing</span>
    </div>

    <section class="page-hero">
      <div class="container">
        <p class="kicker">Writing</p>
        <h1>Technical notes and essays.</h1>
        <p class="lede">Technical writing covers compiler architecture and convergence math. Insights hold essays on AI, engineering craft, and the role of engineers.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="group">
          <a class="list-row" href="/blog/technical/">
            <div>
              <h3>Technical</h3>
              <p class="muted">OpenAssembler architecture, SM80 instruction encoding, and asynchronous P2P knowledge distillation.</p>
            </div>
            <span class="meta">{tech_count} articles</span>
          </a>
          <a class="list-row" href="/blog/insights/">
            <div>
              <h3>Insights</h3>
              <p class="muted">Essays on AI, engineering, work, and why human verification remains essential.</p>
            </div>
            <span class="meta">{ins_count} essays</span>
          </a>
        </div>

        <h2 class="section-title" style="margin-top:36px;">All writing</h2>
        <div class="group">
{recent_rows}
        </div>
      </div>
    </section>
  </main>
{FOOTER_HTML}
  <div id="liquid-root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
"""
    (BLOG_DIR / "index.html").write_text(hub_html, encoding="utf-8")

    urls = [
        f"{SITE_URL}/",
        f"{SITE_URL}/projects/",
        f"{SITE_URL}/projects/openassembler.html",
        f"{SITE_URL}/blog/",
        f"{SITE_URL}/blog/technical/",
        f"{SITE_URL}/blog/insights/",
        *[str(p["canonical"]) for p in all_posts],
        f"{SITE_URL}/connect/",
    ]
    sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    sitemap += "\n".join(f"  <url><loc>{u}</loc></url>" for u in urls)
    sitemap += "\n</urlset>\n"
    (ROOT / "sitemap.xml").write_text(sitemap, encoding="utf-8")

    return all_posts


if __name__ == "__main__":
    built = build_posts()
    print(f"Built {len(built)} blog entries + branch indexes + sitemap.xml")
