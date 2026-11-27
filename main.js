// An empty link renders that store's button as "coming soon".
const STORE_LINKS = {
  ios: '',
  android: 'https://play.google.com/store/apps/details?id=com.ofuqlabs.refq',
};

const COMING_SOON_CAPTION = 'قريباً على';

const THEME_STORAGE_KEY = 'refq-theme';
const THEME_COLORS = { light: '#fdfbf7', dark: '#1c1c1c' };
const THEME_TOGGLE_LABELS = { light: 'تفعيل المظهر الداكن', dark: 'تفعيل المظهر الفاتح' };
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = THEME_COLORS[theme];
  document.querySelector('[data-theme-toggle]').setAttribute('aria-label', THEME_TOGGLE_LABELS[theme]);
}

function readStoredTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

function setupThemeToggle() {
  applyTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

  document.querySelector('[data-theme-toggle]').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Private mode: the choice just won't persist.
    }
  });

  systemDark.addEventListener('change', (event) => {
    if (readStoredTheme()) return;
    applyTheme(event.matches ? 'dark' : 'light');
  });
}

function detectPlatform() {
  const ua = navigator.userAgent;
  if (/android/i.test(ua)) return 'android';
  const isIpadOs = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  if (/iphone|ipad|ipod/i.test(ua) || isIpadOs) return 'ios';
  return null;
}

function setupStoreButton(button, platform) {
  const store = button.dataset.store;
  const link = STORE_LINKS[store];

  if (!link) {
    button.removeAttribute('href');
    button.setAttribute('aria-disabled', 'true');
    button.classList.add('is-unavailable');
    button.querySelector('[data-store-caption]').textContent = COMING_SOON_CAPTION;
    return;
  }

  button.href = link;
  button.target = '_blank';
  button.classList.toggle('is-suggested', !platform || platform === store);
}

function setupStoreButtons() {
  const platform = detectPlatform();
  const [source, ...targets] = document.querySelectorAll('[data-store-buttons]');

  source.querySelectorAll('.store-btn').forEach((button) => {
    setupStoreButton(button, platform);
    if (button.classList.contains('is-unavailable')) source.append(button);
    else if (button.dataset.store === platform) source.prepend(button);
  });

  targets.forEach((target) => {
    target.replaceChildren(...[...source.children].map((button) => button.cloneNode(true)));
  });
}

function setupYear() {
  document.querySelector('[data-year]').textContent = new Intl.NumberFormat('ar-EG', {
    useGrouping: false,
  }).format(new Date().getFullYear());
}

function setupReveal() {
  const elements = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window)) {
    elements.forEach((element) => element.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15 },
  );

  elements.forEach((element) => observer.observe(element));
}

setupThemeToggle();
setupStoreButtons();
setupYear();
setupReveal();
