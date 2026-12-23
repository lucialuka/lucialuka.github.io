const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const COMMANDS = [
  { href: '/', label: 'Intro', hint: 'Home' },
  { href: '/projects/', label: 'Projects', hint: 'OpenAssembler and Grand Tool' },
  { href: '/projects/openassembler.html', label: 'OpenAssembler', hint: 'Compiler overview' },
  { href: '/blog/', label: 'Blog', hint: 'All writing' },
  { href: '/blog/technical/', label: 'Technical Blog', hint: 'Architecture and research' },
  { href: '/blog/insights/', label: 'Insights & Opinions', hint: 'Essays' },
  { href: '/connect/', label: 'Connect', hint: 'Email, LinkedIn, GitHub' },
  { href: 'https://openassembler.lucaf.me', label: 'OpenAssembler docs', hint: 'External' },
  { href: 'mailto:LucasFang2@outlook.com', label: 'Email Lucas', hint: 'LucasFang2@outlook.com' },
];

const GT_COPY = {
  blueprint: 'Phase 1 (Blueprint): DeepSeek translates prompt + uploaded context (.md, .pdf, images) into blueprint.md with design system, page map, and interaction checklist.',
  design: 'Phase 2 (Pencil MCP): The pipeline turns the reviewed blueprint into Pencil designs that stay inspectable before any code is generated.',
  review: 'Phase 3 (Review): A mandatory human checkpoint reviews the design artifacts before the workflow continues.',
  code: 'Phase 4 (Demo): Approved designs become runnable HTML or React/Tailwind demos.',
};

function applyTheme(theme, persist) {
  document.documentElement.dataset.theme = theme;
  const meta = $('meta[name="theme-color"]');
  if (meta) meta.content = theme === 'dark' ? '#07090d' : '#f3eee4';
  const toggle = $('.theme-toggle');
  if (toggle) {
    toggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    const iconUse = $('use', toggle);
    if (iconUse) iconUse.setAttribute('href', theme === 'dark' ? '#i-sun' : '#i-moon');
  }
  if (persist) {
    try { localStorage.setItem('theme', theme); } catch { /* ignore */ }
  }
}

function initTheme() {
  let stored = null;
  try { stored = localStorage.getItem('theme'); } catch { /* ignore */ }
  const theme = stored === 'light' || stored === 'dark'
    ? stored
    : (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  applyTheme(theme, false);
  $('.theme-toggle')?.addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true);
  });
}

function initNav() {
  const menuToggle = $('.menu-toggle');
  const mobileNav = $('#mobile-nav');
  const closeMobile = () => {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    mobileNav.hidden = true;
  };
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') !== 'true';
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      mobileNav.hidden = !open;
    });
    $$('a', mobileNav).forEach((link) => link.addEventListener('click', closeMobile));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileNav.hidden) {
        closeMobile();
        menuToggle.focus();
      }
    });
  }

  $$('.nav-branch').forEach((branch) => {
    let timer = null;
    const open = () => {
      if (timer) window.clearTimeout(timer);
      branch.classList.add('is-open');
    };
    const close = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => branch.classList.remove('is-open'), 240);
    };
    branch.addEventListener('mouseenter', open);
    branch.addEventListener('mouseleave', close);
    branch.addEventListener('focusin', open);
    branch.addEventListener('focusout', (event) => {
      if (!branch.contains(event.relatedTarget)) close();
    });
  });
}

function initReveal() {
  const nodes = $$('.reveal');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    nodes.forEach((node) => node.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });
  nodes.forEach((node) => observer.observe(node));
}

function initProgress() {
  const bar = $('.scroll-progress');
  if (!bar) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

function initCommandPalette() {
  const dialog = document.createElement('dialog');
  dialog.className = 'command-dialog';
  dialog.innerHTML = `
    <form method="dialog" class="command-search">
      <input type="search" placeholder="Jump to a page…" aria-label="Search site pages" />
      <button class="command-close" value="cancel">Esc</button>
    </form>
    <div class="command-results" role="listbox"></div>
  `;
  document.body.appendChild(dialog);
  const input = $('input', dialog);
  const results = $('.command-results', dialog);

  let active = 0;
  const render = (query = '') => {
    const q = query.trim().toLowerCase();
    const items = COMMANDS.filter((item) => `${item.label} ${item.hint}`.toLowerCase().includes(q));
    active = 0;
    results.innerHTML = items.length
      ? items.map((item, index) => `<a href="${item.href}" role="option" class="${index === 0 ? 'is-active' : ''}"><span>${item.label}</span><small>${item.hint}</small></a>`).join('')
      : '<div class="command-empty">No matching pages.</div>';
  };
  const moveActive = (delta) => {
    const links = $$('a', results);
    if (!links.length) return;
    active = (active + delta + links.length) % links.length;
    links.forEach((link, index) => link.classList.toggle('is-active', index === active));
    links[active].focus();
  };

  const open = () => {
    render(input.value);
    dialog.showModal();
    input.focus();
  };

  $('.cmd-btn')?.addEventListener('click', open);
  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (dialog.open) dialog.close();
      else open();
    }
  });
  input.addEventListener('input', () => render(input.value));
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveActive(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveActive(-1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const links = $$('a', results);
      const target = links[active] || links[0];
      if (target) {
        dialog.close();
        window.location.href = target.href;
      }
    }
  });
  results.addEventListener('click', (event) => {
    if (event.target.closest('a')) dialog.close();
  });
}

function initGithubStats() {
  const root = $('#github-stats');
  if (!root) return;
  const cacheKey = 'lucialuka:public-github-stats:v1';
  const statusEl = $('#github-stats-status', root);
  const els = {
    stars: $('#github-openassembler-stars', root),
    repos: $('#github-public-repos', root),
    followers: $('#github-followers', root),
  };
  const format = new Intl.NumberFormat();
  const render = (data) => {
    if (els.stars) els.stars.textContent = format.format(data.stars);
    if (els.repos) els.repos.textContent = format.format(data.repos);
    if (els.followers) els.followers.textContent = format.format(data.followers);
  };

  let cached = null;
  try {
    const entry = JSON.parse(localStorage.getItem(cacheKey) || 'null');
    if (entry && ['stars', 'repos', 'followers'].every((key) => Number.isFinite(entry[key]))) cached = entry;
  } catch { /* ignore */ }
  if (cached) {
    render(cached);
    if (statusEl) statusEl.textContent = 'Saved public counts · refreshing';
  }

  Promise.all([
    fetch('https://api.github.com/users/lucialuka', { headers: { Accept: 'application/vnd.github+json' } }),
    fetch('https://api.github.com/repos/lucialuka/OpenAssembler', { headers: { Accept: 'application/vnd.github+json' } }),
  ]).then(async ([userResponse, repoResponse]) => {
    if (!userResponse.ok || !repoResponse.ok) throw new Error('stats failed');
    const [user, repo] = await Promise.all([userResponse.json(), repoResponse.json()]);
    const fresh = {
      updatedAt: Date.now(),
      stars: Number(repo.stargazers_count),
      repos: Number(user.public_repos),
      followers: Number(user.followers),
    };
    render(fresh);
    try { localStorage.setItem(cacheKey, JSON.stringify(fresh)); } catch { /* ignore */ }
    if (statusEl) statusEl.textContent = 'Live public counts from GitHub';
  }).catch(() => {
    if (statusEl) statusEl.textContent = cached ? 'Saved public counts · live update unavailable' : 'Live stats unavailable · view GitHub';
  });
}

function initCopyEmail() {
  $$('[data-copy-email]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('LucasFang2@outlook.com');
        button.textContent = 'Copied';
        window.setTimeout(() => { button.textContent = 'Copy email'; }, 1600);
      } catch {
        button.textContent = 'Copy failed';
      }
    });
  });
}

function initGrandTool() {
  const output = $('#gt-output');
  $$('#gt-pills button').forEach((button) => {
    button.addEventListener('click', () => {
      $$('#gt-pills button').forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      if (output) output.textContent = GT_COPY[button.dataset.gtPhase] || output.textContent;
    });
  });
}

function initYear() {
  const year = $('#copyright-year');
  if (year) year.textContent = String(new Date().getFullYear());
}

export function initSite() {
  document.documentElement.classList.add('js');
  initTheme();
  initNav();
  initReveal();
  initProgress();
  initCommandPalette();
  initGithubStats();
  initCopyEmail();
  initGrandTool();
  initYear();
}
