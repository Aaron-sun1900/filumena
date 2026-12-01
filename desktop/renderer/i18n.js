/* Renderer i18n — locale JSON is injected by Electron main via IPC. */
(() => {
  function lookup(resources, key) {
    const [ns, ...rest] = key.includes(':') ? key.split(':') : ['app', key];
    const path = rest.join(':').split('.');
    let cur = resources[ns];
    for (const part of path) {
      if (cur == null) return null;
      cur = cur[part];
    }
    return cur;
  }

  function interpolate(value, vars = {}) {
    if (typeof value !== 'string') return value;
    return value.replace(/\{\{(\w+)\}\}/g, (_, name) =>
      vars[name] != null ? String(vars[name]) : '',
    );
  }

  window.FilumenaI18n = {
    lng: 'zh-CN',
    resources: null,
    async init(lng, resources) {
      this.lng = lng || 'zh-CN';
      if (!resources) {
        throw new Error('Locale resources required');
      }
      this.resources = resources;
      document.documentElement.lang = this.lng === 'zh-CN' ? 'zh-CN' : 'en';
      return this;
    },
    t(key, vars) {
      if (!this.resources) return key;
      const value = lookup(this.resources, key);
      if (value == null) return key;
      return interpolate(value, vars);
    },
    list(key) {
      const value = lookup(this.resources, key);
      return Array.isArray(value) ? value : [];
    },
    applyDom(root = document) {
      root.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        const translated = this.t(key);
        if (translated != null) el.textContent = translated;
      });
      root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const key = el.getAttribute('data-i18n-placeholder');
        el.setAttribute('placeholder', this.t(key));
      });
    },
  };
})();
