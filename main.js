const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- theme ---------------- */

const themeToggle = document.querySelector('[data-theme-toggle]');

function setTheme(theme, persist) {
  root.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#08080a' : '#f7f7f8');
  if (persist) {
    try {
      localStorage.setItem('theme', theme);
    } catch (e) {
      /* storage unavailable */
    }
  }
  if (themeToggle) {
    themeToggle.setAttribute('aria-label', theme === 'dark' ? '切换到浅色主题' : '切换到深色主题');
  }
}

if (themeToggle) {
  setTheme(root.dataset.theme === 'light' ? 'light' : 'dark', false);
  themeToggle.addEventListener('click', () => {
    setTheme(root.dataset.theme === 'light' ? 'dark' : 'light', true);
  });
}

/* ---------------- mobile menu ---------------- */

const menuToggle = document.querySelector('[data-menu-toggle]');
const mobileMenu = document.querySelector('[data-mobile-menu]');

function setMenu(open) {
  if (!menuToggle || !mobileMenu) return;
  mobileMenu.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
}

if (menuToggle && mobileMenu) {
  menuToggle.addEventListener('click', () => {
    setMenu(!mobileMenu.classList.contains('is-open'));
  });

  mobileMenu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenu(false);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 880) setMenu(false);
  });
}

/* ---------------- header state ---------------- */

const header = document.querySelector('[data-header]');

function onScroll() {
  if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
}

onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

/* ---------------- scroll reveal ---------------- */

const revealItems = Array.from(document.querySelectorAll('.reveal'));

// A small stagger for items that share a grid.
document.querySelectorAll('.grid').forEach((grid) => {
  Array.from(grid.children).forEach((child, index) => {
    if (child.classList.contains('reveal')) {
      child.style.transitionDelay = `${Math.min(index * 70, 280)}ms`;
    }
  });
});

if (reduceMotion || !('IntersectionObserver' in window)) {
  revealItems.forEach((el) => el.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
  );

  revealItems.forEach((el) => revealObserver.observe(el));
}

/* ---------------- copy buttons for code blocks ---------------- */

document.querySelectorAll('.codeblock').forEach((block) => {
  const head = block.querySelector('.codeblock-head');
  const code = block.querySelector('.codeblock-body code');
  if (!head || !code) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy-btn';
  button.textContent = '复制';
  button.setAttribute('aria-label', '复制代码');

  let resetTimer;
  button.addEventListener('click', async () => {
    const text = code.innerText;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
      }
      button.textContent = '已复制';
      button.classList.add('is-done');
    } catch (e) {
      button.textContent = '复制失败';
    }

    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      button.textContent = '复制';
      button.classList.remove('is-done');
    }, 1800);
  });

  head.appendChild(button);
});
