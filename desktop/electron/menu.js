const { Menu, shell } = require('electron');
const { t, currentLocale } = require('./i18n');

function buildMenu({ onNewWindow, onSetLocale, onNavigate }) {
  const isMac = process.platform === 'darwin';
  const lng = currentLocale();

  const template = [
    ...(isMac
      ? [
          {
            label: t('menu:app'),
            submenu: [
              { label: t('menu:about'), role: 'about' },
              { type: 'separator' },
              { label: t('menu:services'), role: 'services' },
              { type: 'separator' },
              { label: t('menu:hide'), role: 'hide' },
              { label: t('menu:hideOthers'), role: 'hideOthers' },
              { label: t('menu:unhide'), role: 'unhide' },
              { type: 'separator' },
              { label: t('menu:quit'), role: 'quit' },
            ],
          },
        ]
      : []),
    {
      label: t('menu:file'),
      submenu: [
        {
          label: t('menu:newWindow'),
          accelerator: 'CmdOrCtrl+N',
          click: () => onNewWindow && onNewWindow(),
        },
        { type: 'separator' },
        isMac
          ? { label: t('menu:close'), role: 'close' }
          : { label: t('menu:quit'), role: 'quit' },
      ],
    },
    {
      label: t('menu:edit'),
      submenu: [
        { label: t('menu:undo'), role: 'undo' },
        { label: t('menu:redo'), role: 'redo' },
        { type: 'separator' },
        { label: t('menu:cut'), role: 'cut' },
        { label: t('menu:copy'), role: 'copy' },
        { label: t('menu:paste'), role: 'paste' },
        { label: t('menu:pasteAndMatchStyle'), role: 'pasteAndMatchStyle' },
        { label: t('menu:delete'), role: 'delete' },
        { label: t('menu:selectAll'), role: 'selectAll' },
      ],
    },
    {
      label: t('menu:view'),
      submenu: [
        { label: t('menu:reload'), role: 'reload' },
        { label: t('menu:forceReload'), role: 'forceReload' },
        { label: t('menu:toggleDevTools'), role: 'toggleDevTools' },
        { type: 'separator' },
        { label: t('menu:resetZoom'), role: 'resetZoom' },
        { label: t('menu:zoomIn'), role: 'zoomIn' },
        { label: t('menu:zoomOut'), role: 'zoomOut' },
        { type: 'separator' },
        { label: t('menu:toggleFullscreen'), role: 'togglefullscreen' },
      ],
    },
    {
      label: t('menu:window'),
      submenu: [
        { label: t('menu:minimize'), role: 'minimize' },
        { label: t('menu:zoom'), role: 'zoom' },
        ...(isMac
          ? [
              { type: 'separator' },
              { label: t('menu:front'), role: 'front' },
            ]
          : [{ label: t('menu:close'), role: 'close' }]),
      ],
    },
    {
      label: t('menu:language'),
      submenu: [
        {
          label: t('menu:langZhCN'),
          type: 'radio',
          checked: lng === 'zh-CN',
          click: () => onSetLocale && onSetLocale('zh-CN'),
        },
        {
          label: t('menu:langEn'),
          type: 'radio',
          checked: lng === 'en',
          click: () => onSetLocale && onSetLocale('en'),
        },
      ],
    },
    {
      label: t('menu:help'),
      submenu: [
        {
          label: t('menu:openDocs'),
          click: () => onNavigate && onNavigate('guide'),
        },
        {
          label: t('menu:learnMore'),
          click: async () => {
            await shell.openExternal('https://github.com/Aaron-sun1900/filumena');
          },
        },
      ],
    },
  ];

  return Menu.buildFromTemplate(template);
}

function applyMenu(handlers) {
  Menu.setApplicationMenu(buildMenu(handlers));
}

module.exports = { buildMenu, applyMenu };
