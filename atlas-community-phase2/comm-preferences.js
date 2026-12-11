import { button, node } from './comm-dom.js';
import { fromStorage, intoStorage } from './comm-rooms.js';

const light = {
  '--bg': '#eef1fa', '--glass': 'rgba(255,255,255,.65)', '--line': 'rgba(20,24,38,.1)',
  '--tx': '#141826', '--mut': '#5b6378'
};
const defaults = { theme: 'system', layout: 'default', sidebar: true, width: 0, presence: false };

export function displayPreferences({ app, sidebar, aside, t, updated }) {
  const darkSystem = matchMedia('(prefers-color-scheme: dark)');
  const desktop = matchMedia('(min-width: 1101px)');
  const tablet = matchMedia('(min-width: 721px)');
  let key, values = { ...defaults };
  const root = document.documentElement;

  function apply() {
    if (values.theme === 'dark') root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    for (const [name, value] of Object.entries(light)) {
      if (values.theme === 'light' && darkSystem.matches) root.style.setProperty(name, value);
      else root.style.removeProperty(name);
    }
    const hideSidebar = tablet.matches && (!values.sidebar || values.layout === 'zen');
    const hideAside = desktop.matches && ['focus','zen'].includes(values.layout);
    sidebar.hidden = hideSidebar;
    aside.hidden = hideAside;
    const compact = values.layout === 'compact';
    const changed = tablet.matches && (hideSidebar || hideAside || compact || values.width);
    if (!changed) {
      app.style.removeProperty('grid-template-columns');
      return;
    }
    const width = values.width || (compact ? 180 : desktop.matches ? 250 : 230);
    const columns = ['76px', ...(!hideSidebar ? [Math.max(165, Math.min(340, width)) + 'px'] : []), 'minmax(0,1fr)'];
    if (desktop.matches && !hideAside) columns.push(compact ? '225px' : '270px');
    app.style.gridTemplateColumns = columns.join(' ');
  }

  for (const media of [darkSystem, desktop, tablet]) media.addEventListener('change', apply);

  function change(next) {
    values = { ...values, ...next };
    if (key) intoStorage(key, values);
    apply();
    updated(values);
  }

  const label = (text, control) => {
    const item = node('label', 'mem');
    control.setAttribute('aria-label', text);
    item.append(text, control);
    return item;
  };

  function select(entries, setting) {
    const control = node('select');
    for (const [id, name] of entries) {
      const option = node('option', '', name);
      option.value = id;
      control.append(option);
    }
    control.value = values[setting];
    control.addEventListener('change', () => change({ [setting]: control.value }));
    return control;
  }

  function panel() {
    const card = node('section', 'post');
    const theme = select([['system', t('all')], ['light', t('light_theme')], ['dark', t('dark_theme')]], 'theme');
    const mode = select([['default', t('all')], ['compact', t('compact')], ['focus', t('focus')], ['zen', t('zen')]], 'layout');
    const optIn = node('input');
    optIn.type = 'checkbox';
    optIn.checked = values.presence;
    optIn.addEventListener('change', () => change({ presence: optIn.checked }));
    card.append(node('h3', '', t('settings')),
      label(t('theme'), theme), label(t('layout'), mode), label(t('presence'), optIn),
      node('p', 'sub', t('presence_desc')));
    if (tablet.matches) {
      const sidebarToggle = node('input');
      sidebarToggle.type = 'checkbox';
      sidebarToggle.checked = values.sidebar;
      sidebarToggle.addEventListener('change', () => change({ sidebar: sidebarToggle.checked }));
      const width = node('input');
      width.type = 'range';
      width.min = '165';
      width.max = '340';
      width.value = values.width || (desktop.matches ? 250 : 230);
      width.addEventListener('input', () => change({ width: Number(width.value) }));
      card.append(label(t('rooms'), sidebarToggle), label(t('room_tools'), width));
    }
    card.append(button(t('reset_filters'), () => {
      change(defaults);
      card.replaceWith(panel());
    }, 'chip'));
    return card;
  }

  return {
    setUser(id) {
      key = id ? 'atlas-phase2-display:' + id : null;
      values = { ...defaults, ...(key ? fromStorage(key, {}) : {}) };
      apply();
    },
    get presence() { return values.presence === true; },
    get splitAllowed() { return desktop.matches && !['focus','zen'].includes(values.layout); },
    panel
  };
}
