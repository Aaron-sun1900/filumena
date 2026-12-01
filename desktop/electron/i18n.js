const path = require('path');
const fs = require('fs');
const i18next = require('i18next');

const LOCALES_DIR = path.join(__dirname, '..', 'locales');
const SUPPORTED = ['zh-CN', 'en'];
const DEFAULT_LOCALE = 'zh-CN';

function loadNamespace(lng, ns) {
  const file = path.join(LOCALES_DIR, lng, `${ns}.json`);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function resolveLocale(preferred) {
  if (!preferred) return DEFAULT_LOCALE;
  const normalized = String(preferred).replace(/_/g, '-');
  if (SUPPORTED.includes(normalized)) return normalized;
  const lower = normalized.toLowerCase();
  if (lower === 'zh' || lower.startsWith('zh-hans') || lower.startsWith('zh-cn') || lower.startsWith('zh-sg')) {
    return 'zh-CN';
  }
  if (lower.startsWith('en')) return 'en';
  return DEFAULT_LOCALE;
}

let ready = false;

async function initI18n(preferred) {
  const lng = resolveLocale(preferred);
  if (ready) {
    await i18next.changeLanguage(lng);
    return i18next;
  }

  await i18next.init({
    lng,
    fallbackLng: 'zh-CN',
    defaultNS: 'app',
    ns: ['app', 'common', 'menu'],
    resources: {
      'zh-CN': {
        app: loadNamespace('zh-CN', 'app'),
        common: loadNamespace('zh-CN', 'common'),
        menu: loadNamespace('zh-CN', 'menu'),
      },
      en: {
        app: loadNamespace('en', 'app'),
        common: loadNamespace('en', 'common'),
        menu: loadNamespace('en', 'menu'),
      },
    },
    interpolation: { escapeValue: false },
    initImmediate: false,
  });
  ready = true;
  return i18next;
}

function t(key, options) {
  return i18next.t(key, options);
}

function currentLocale() {
  return i18next.language || DEFAULT_LOCALE;
}

function getResources(lng) {
  const locale = resolveLocale(lng || currentLocale());
  return {
    app: loadNamespace(locale, 'app'),
    common: loadNamespace(locale, 'common'),
    menu: loadNamespace(locale, 'menu'),
  };
}

module.exports = {
  DEFAULT_LOCALE,
  SUPPORTED,
  initI18n,
  resolveLocale,
  t,
  currentLocale,
  getResources,
  i18next,
};
