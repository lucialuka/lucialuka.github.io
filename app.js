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
