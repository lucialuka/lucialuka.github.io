'use strict';

document.documentElement.classList.add('js');

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// Theme toggle + OS preference sync
const themeToggle = $('.theme-toggle');
const themeMeta = $('meta[name="theme-color"]');

function applyTheme(theme, persist) {
  document.documentElement.dataset.theme = theme;
  if (themeMeta) {
    themeMeta.content = theme === 'dark' ? '#0b0c0e' : '#fbfbfd';
  }
  if (themeToggle) {
    themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    const iconUse = $('use', themeToggle);
    if (iconUse) iconUse.setAttribute('href', theme === 'dark' ? '#i-sun' : '#i-moon');
  }
  if (persist) {
    try { localStorage.setItem('theme', theme); } catch { /* ignore storage restrictions */ }
  }
}

applyTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light', false);

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true);
  });
}

// Keep the embedded OpenAssembler explorer in sync with this page's theme and height.
const explorerFrame = $('#oa-explorer-frame');
if (explorerFrame) {
  const sendExplorerTheme = () => {
    explorerFrame.contentWindow?.postMessage({
      type: 'oa-explorer:theme',
      theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
    }, window.location.origin);
  };

  explorerFrame.addEventListener('load', sendExplorerTheme);
  new MutationObserver(sendExplorerTheme).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  });

  window.addEventListener('message', event => {
    if (event.origin !== window.location.origin || event.source !== explorerFrame.contentWindow) return;
    if (event.data?.type !== 'oa-explorer:height') return;
    const height = Number(event.data.height);
    if (!Number.isFinite(height)) return;
    explorerFrame.style.height = `${Math.min(16000, Math.max(680, Math.ceil(height)))}px`;
  });
}

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', event => {
  let stored = null;
  try { stored = localStorage.getItem('theme'); } catch { /* ignore */ }
  if (!stored) applyTheme(event.matches ? 'dark' : 'light', false);
});

// Mobile navigation drawer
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
  $$('a', mobileNav).forEach(link => link.addEventListener('click', closeMobileMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !mobileNav.hidden) {
      closeMobileMenu();
      menuToggle.focus();
    }
  });
  window.matchMedia('(min-width: 721px)').addEventListener('change', event => {
    if (event.matches) closeMobileMenu();
  });
}

// Desktop Blog dropdown hover-bridge & grace timer
$$('.nav-branch').forEach(branch => {
  let closeTimer = null;
  const trigger = $('.nav-link', branch);
  const dropdown = $('.nav-dropdown', branch);
  const open = () => {
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    branch.classList.add('is-open');
  };
  const scheduleClose = () => {
    if (closeTimer) window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      branch.classList.remove('is-open');
    }, 320);
  };
  [branch, trigger, dropdown].forEach(el => {
    if (!el) return;
    el.addEventListener('mouseenter', open);
    el.addEventListener('mousemove', open);
  });
  branch.addEventListener('mouseleave', scheduleClose);
  if (dropdown) dropdown.addEventListener('mouseleave', scheduleClose);
  branch.addEventListener('focusin', open);
  branch.addEventListener('focusout', event => {
    if (!branch.contains(event.relatedTarget)) scheduleClose();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') branch.classList.remove('is-open');
  });
});

// Command palette (Quick Tree Jump)
const commandDialog = $('#command-dialog');
const commandSearch = $('#command-search');

function filterCommands(query) {
  if (!commandDialog) return;
  const q = query.trim().toLowerCase();
  let count = 0;
  $$('#command-results a', commandDialog).forEach(link => {
    const text = `${link.dataset.search || ''} ${link.textContent}`.toLowerCase();
    link.hidden = q.length > 0 && !text.includes(q);
    if (!link.hidden) count++;
  });
  const empty = $('.command-empty', commandDialog);
  if (empty) empty.hidden = count > 0;
}

function openCommands() {
  if (!commandDialog) return;
  if (commandSearch) commandSearch.value = '';
  filterCommands('');
  commandDialog.showModal();
  if (commandSearch) commandSearch.focus();
}

if (commandDialog) {
  $$('.cmd-btn').forEach(btn => btn.addEventListener('click', openCommands));
  const closeBtn = $('.command-close', commandDialog);
  if (closeBtn) closeBtn.addEventListener('click', () => commandDialog.close());
  if (commandSearch) {
    commandSearch.addEventListener('input', () => filterCommands(commandSearch.value));
  }
  $$('#command-results a', commandDialog).forEach(link => {
    link.addEventListener('click', () => commandDialog.close());
  });
  commandDialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      commandDialog.close();
      return;
    }
    const items = $$('#command-results a', commandDialog).filter(el => !el.hidden);
    const index = items.indexOf(document.activeElement);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!items.length) return;
      const next = event.key === 'ArrowDown'
        ? (index + 1) % items.length
        : (index <= 0 ? items.length - 1 : index - 1);
      items[next].focus();
    } else if (event.key === 'Enter' && document.activeElement === commandSearch && items[0]) {
      event.preventDefault();
      items[0].click();
    }
  });
  commandDialog.addEventListener('click', event => {
    if (event.target === commandDialog) commandDialog.close();
  });
}

document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && commandDialog) {
    event.preventDefault();
    if (commandDialog.open) commandDialog.close();
    else openCommands();
  }
});

// Copy email helper
$$('[data-copy-email]').forEach(button => {
  button.addEventListener('click', async () => {
    const email = 'LucasFang2@outlook.com';
    const targetId = button.dataset.copyTarget;
    const status = targetId ? document.getElementById(targetId) : $('.copy-status');
    try {
      await navigator.clipboard.writeText(email);
      if (status) status.textContent = 'Copied LucasFang2@outlook.com';
      window.setTimeout(() => { if (status) status.textContent = ''; }, 2800);
    } catch {
      if (status) status.textContent = email;
    }
  });
});

// Scroll progress + reveal animations
const progress = $('.scroll-progress');
let scrollPending = false;
function updateScrollProgress() {
  if (progress) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  }
  scrollPending = false;
}
window.addEventListener('scroll', () => {
  if (!scrollPending) {
    scrollPending = true;
    window.requestAnimationFrame(updateScrollProgress);
  }
}, { passive: true });
window.addEventListener('resize', updateScrollProgress);
updateScrollProgress();

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.06 });
  $$('.reveal').forEach(el => observer.observe(el));
} else {
  $$('.reveal').forEach(el => el.classList.add('is-visible'));
}

const yearEl = $('#copyright-year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

// Public GitHub counts; keep a short-lived local copy for rate-limit and offline resilience.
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
    followers: $('#github-followers', githubStats)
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
      if (age >= 0 && age < cacheMaxAge && ['stars', 'repos', 'followers'].every(key => Number.isFinite(entry[key]))) {
        cached = entry;
        cacheIsFresh = age < cacheTtl;
      }
    }
  } catch { /* ignore unavailable or invalid local storage */ }

  if (cached) {
    renderGithubStats(cached);
    if (statusEl) statusEl.textContent = cacheIsFresh
      ? 'Saved public counts · refreshing'
      : 'Last saved counts · refreshing';
  }

  const requestOptions = {
    headers: { Accept: 'application/vnd.github+json' }
  };
  Promise.all([
    fetch('https://api.github.com/users/lucialuka', requestOptions),
    fetch('https://api.github.com/repos/lucialuka/OpenAssembler', requestOptions)
  ]).then(async ([userResponse, repositoryResponse]) => {
    if (!userResponse.ok || !repositoryResponse.ok) throw new Error('GitHub stats request failed');
    const [user, repository] = await Promise.all([userResponse.json(), repositoryResponse.json()]);
    const fresh = {
      updatedAt: Date.now(),
      stars: Number(repository.stargazers_count),
      repos: Number(user.public_repos),
      followers: Number(user.followers)
    };
    if (!['stars', 'repos', 'followers'].every(key => Number.isFinite(fresh[key]))) {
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
