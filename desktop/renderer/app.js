(() => {
  const state = {
    page: 'home',
    locale: 'zh-CN',
    theme: 'system',
    startupPage: 'home',
    version: '1.0.0',
  };

  const toastEl = document.getElementById('toast');
  const appEl = document.getElementById('app');

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toastEl.hidden = true;
    }, 1800);
  }

  function applyTheme(theme) {
    state.theme = theme;
    if (theme === 'system') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
    document.querySelectorAll('[data-theme]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-theme') === theme);
    });
  }

  function setActiveNav(page) {
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.page === page);
    });
  }

  function showPage(page) {
    state.page = page;
    document.querySelectorAll('[data-page-panel]').forEach((panel) => {
      const active = panel.getAttribute('data-page-panel') === page;
      panel.hidden = !active;
      panel.classList.toggle('is-visible', active);
    });
    setActiveNav(page);
    const search = document.getElementById('search-input');
    if (search) search.value = '';
    filterGuide('');
  }

  function renderWorkflow() {
    const list = document.getElementById('workflow-list');
    if (!list) return;
    const items = window.FilumenaI18n.list('app:guide.workflowItems');
    list.innerHTML = items.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  }

  function renderChecklist() {
    const list = document.getElementById('checklist-list');
    if (!list) return;
    const items = window.FilumenaI18n.list('app:guide.checklistItems');
    list.innerHTML = items.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  }

  function escapeHtml(text) {
    return String(text)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }

  function updateStatus() {
    const localeStatus = document.getElementById('status-locale');
    if (localeStatus) {
      localeStatus.textContent = window.FilumenaI18n.t('app:status.locale', {
        lng: state.locale,
      });
    }
    document.querySelectorAll('[data-locale]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-locale') === state.locale);
    });
    document.querySelectorAll('[data-startup]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-startup') === state.startupPage);
    });
    const versionEl = document.getElementById('about-version');
    if (versionEl) {
      versionEl.textContent = window.FilumenaI18n.t('common:version', {
        version: state.version,
      });
    }
  }

  async function applyLocale(lng, resources) {
    state.locale = lng;
    await window.FilumenaI18n.init(lng, resources);
    window.FilumenaI18n.applyDom(document);
    renderWorkflow();
    renderChecklist();
    updateStatus();
  }

  function filterGuide(query) {
    const q = query.trim().toLowerCase();
    const blocks = document.querySelectorAll('#page-guide [data-searchable]');
    let visible = 0;
    blocks.forEach((block) => {
      const text = block.textContent.toLowerCase();
      const match = !q || text.includes(q);
      block.classList.toggle('is-filtered-out', !match);
      if (match) visible += 1;
    });
    const empty = document.getElementById('no-results');
    if (empty) empty.hidden = !(q && visible === 0);
  }

  function wireEvents() {
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => showPage(btn.dataset.page));
    });

    document.querySelectorAll('[data-go]').forEach((btn) => {
      btn.addEventListener('click', () => showPage(btn.getAttribute('data-go')));
    });

    document.querySelectorAll('[data-locale]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const lng = btn.getAttribute('data-locale');
        if (window.filumena?.setLocale) {
          const result = await window.filumena.setLocale(lng);
          if (result?.resources) await applyLocale(result.locale, result.resources);
        }
      });
    });

    document.querySelectorAll('[data-theme]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const theme = btn.getAttribute('data-theme');
        applyTheme(theme);
        if (window.filumena?.setTheme) await window.filumena.setTheme(theme);
      });
    });

    document.querySelectorAll('[data-startup]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const page = btn.getAttribute('data-startup');
        state.startupPage = page;
        updateStatus();
        if (window.filumena?.setStartupPage) await window.filumena.setStartupPage(page);
      });
    });

    document.querySelectorAll('[data-copy-block]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const block = btn.closest('.guide-block');
        const text = block ? block.innerText : '';
        try {
          await navigator.clipboard.writeText(text);
          showToast(window.FilumenaI18n.t('common:copied'));
        } catch {
          showToast(window.FilumenaI18n.t('common:copyFailed'));
        }
      });
    });

    const search = document.getElementById('search-input');
    if (search) {
      search.addEventListener('input', () => {
        if (state.page !== 'guide') showPage('guide');
        filterGuide(search.value);
      });
    }

    if (window.filumena?.onLocaleChanged) {
      window.filumena.onLocaleChanged(async ({ locale, resources }) => {
        if (resources) await applyLocale(locale, resources);
      });
    }

    if (window.filumena?.onNavigate) {
      window.filumena.onNavigate((page) => showPage(page));
    }
  }

  async function boot() {
    if (!window.filumena?.getBootstrap) {
      throw new Error('Filumena desktop bridge missing — launch via Electron (npm start)');
    }

    const bootstrap = await window.filumena.getBootstrap();
    state.version = bootstrap.version || '1.0.0';
    state.startupPage = bootstrap.startupPage || 'home';
    applyTheme(bootstrap.theme || 'system');
    await applyLocale(bootstrap.locale || 'zh-CN', bootstrap.resources);
    wireEvents();

    const params = new URLSearchParams(location.search);
    const initialPage = params.get('page') || bootstrap.startupPage || 'home';
    showPage(initialPage);
    appEl.setAttribute('aria-busy', 'false');
  }

  boot().catch((err) => {
    console.error(err);
    appEl.setAttribute('aria-busy', 'false');
  });
})();
