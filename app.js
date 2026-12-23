'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const themeToggle = $('.theme-toggle');
const themeMeta = $('meta[name="theme-color"]');

function applyTheme(theme, persist) {
  document.documentElement.dataset.theme = theme;
  if (themeMeta) themeMeta.content = theme === 'light' ? '#f3ead8' : '#000000';
  if (themeToggle) {
    themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    const iconUse = $('use', themeToggle);
    if (iconUse) iconUse.setAttribute('href', theme === 'dark' ? '#i-sun' : '#i-moon');
  }
  if (persist) {
    try { localStorage.setItem('theme', theme); } catch { /* ignore storage restrictions */ }
  }
}

applyTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark', false);

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true);
  });
}

const menuToggle = $('.menu-toggle');
const mobileNav = $('#mobile-nav');

function closeMobileMenu() {
  if (!menuToggle || !mobileNav) return;
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
  mobileNav.hidden = true;
}

if (menuToggle && mobileNav) {
  menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    mobileNav.hidden = !open;
  });
  $$('a', mobileNav).forEach((link) => link.addEventListener('click', closeMobileMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !mobileNav.hidden) {
      closeMobileMenu();
      menuToggle.focus();
    }
  });
  window.matchMedia('(min-width: 861px)').addEventListener('change', (event) => {
    if (event.matches) closeMobileMenu();
  });
}

$$('.nav-branch').forEach((branch) => {
  let closeTimer = null;
  const open = () => {
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    branch.classList.add('is-open');
  };
  const scheduleClose = () => {
    if (closeTimer) window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => branch.classList.remove('is-open'), 240);
  };
  branch.addEventListener('mouseenter', open);
  branch.addEventListener('mouseleave', scheduleClose);
  branch.addEventListener('focusin', open);
  branch.addEventListener('focusout', (event) => {
    if (!branch.contains(event.relatedTarget)) scheduleClose();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') branch.classList.remove('is-open');
  });
});

const yearEl = $('#copyright-year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

const githubStats = $('#github-stats');
if (githubStats) {
  const cacheKey = 'lucialuka:public-github-stats:v1';
  const cacheTtl = 6 * 60 * 60 * 1000;
  const cacheMaxAge = 30 * 24 * 60 * 60 * 1000;
  const numberFormat = new Intl.NumberFormat();
  const statusEl = $('#github-stats-status', githubStats);
  const statEls = {
    stars: $('#github-openassembler-stars', githubStats),
    repos: $('#github-public-repos', githubStats),
    followers: $('#github-followers', githubStats),
  };

  function renderGithubStats(data) {
    if (!data) return;
    if (statEls.stars) statEls.stars.textContent = numberFormat.format(data.stars);
    if (statEls.repos) statEls.repos.textContent = numberFormat.format(data.repos);
    if (statEls.followers) statEls.followers.textContent = numberFormat.format(data.followers);
  }

  let cached = null;
  let cacheIsFresh = false;
  try {
    const entry = JSON.parse(localStorage.getItem(cacheKey) || 'null');
    if (entry && Number.isFinite(entry.updatedAt)) {
      const age = Date.now() - entry.updatedAt;
      if (age >= 0 && age < cacheMaxAge && ['stars', 'repos', 'followers'].every((key) => Number.isFinite(entry[key]))) {
        cached = entry;
        cacheIsFresh = age < cacheTtl;
      }
    }
  } catch { /* ignore unavailable or invalid local storage */ }

  if (cached) {
    renderGithubStats(cached);
    if (statusEl) statusEl.textContent = cacheIsFresh ? 'Saved public counts · refreshing' : 'Last saved counts · refreshing';
  }

  const requestOptions = { headers: { Accept: 'application/vnd.github+json' } };
  Promise.all([
    fetch('https://api.github.com/users/lucialuka', requestOptions),
    fetch('https://api.github.com/repos/lucialuka/OpenAssembler', requestOptions),
  ]).then(async ([userResponse, repositoryResponse]) => {
    if (!userResponse.ok || !repositoryResponse.ok) throw new Error('GitHub stats request failed');
    const [user, repository] = await Promise.all([userResponse.json(), repositoryResponse.json()]);
    const fresh = {
      updatedAt: Date.now(),
      stars: Number(repository.stargazers_count),
      repos: Number(user.public_repos),
      followers: Number(user.followers),
    };
    if (!['stars', 'repos', 'followers'].every((key) => Number.isFinite(fresh[key]))) {
      throw new Error('GitHub stats response was incomplete');
    }
    renderGithubStats(fresh);
    try { localStorage.setItem(cacheKey, JSON.stringify(fresh)); } catch { /* ignore storage restrictions */ }
    if (statusEl) statusEl.textContent = 'Live public counts from GitHub';
  }).catch(() => {
    if (cached) {
      if (statusEl) statusEl.textContent = 'Saved public counts · live update unavailable';
    } else if (statusEl) {
      statusEl.textContent = 'Live stats unavailable · view GitHub';
    }
  });
}

$$('[data-copy-email]').forEach((button) => {
  button.addEventListener('click', async () => {
    const original = button.textContent;
    try {
      await navigator.clipboard.writeText('LucasFang2@outlook.com');
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Copy failed';
    }
    window.setTimeout(() => {
      button.textContent = original;
    }, 1600);
  });
});

const oaStars = $('#oa-stars');
const oaForks = $('#oa-forks');
if (oaStars || oaForks) {
  fetch('https://api.github.com/repos/lucialuka/OpenAssembler', { headers: { Accept: 'application/vnd.github+json' } })
    .then((response) => (response.ok ? response.json() : Promise.reject()))
    .then((repository) => {
      if (oaStars && Number.isFinite(repository.stargazers_count)) oaStars.textContent = String(repository.stargazers_count);
      if (oaForks && Number.isFinite(repository.forks_count)) oaForks.textContent = String(repository.forks_count);
    })
    .catch(() => {});
}

const workflowOutput = {
  blueprint: 'Phase 1 (Blueprint): DeepSeek translates the prompt and uploaded context (.md, .pdf, images) into blueprint.md with the design system, page map, and interaction checklist.',
  design: 'Phase 2 (Pencil MCP): the blueprint is turned into Pencil design artifacts that stay inspectable before any code is generated.',
  review: 'Phase 3 (Review): a person reviews the blueprint and design artifacts. The pipeline waits at this checkpoint.',
  code: 'Phase 4 (Demo): after review, the workflow emits a runnable HTML or React/Tailwind demo.',
};

$$('[data-gt-phase]').forEach((button) => {
  button.addEventListener('click', () => {
    $$('[data-gt-phase]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    const output = $('#gt-output');
    if (output) output.textContent = workflowOutput[button.dataset.gtPhase] || '';
  });
});
