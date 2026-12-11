import { button, input, node } from './comm-dom.js';

const roomOrder = ['ann', 'general', 'physics', 'study', 'science', 'ideas'];
const key = ({ lang, room }) => lang + '/' + room;

export function fromStorage(name, fallback) {
  try { return JSON.parse(localStorage.getItem(name)) ?? fallback; } catch { return fallback; }
}

export function intoStorage(name, value) {
  try { localStorage.setItem(name, JSON.stringify(value)); } catch {}
}

export function roomPreferences(userId) {
  const storageKey = 'atlas-phase-one-rooms:' + userId;
  const stored = fromStorage(storageKey, {});
  const data = new Map(Object.entries(stored && typeof stored === 'object' ? stored : {}));
  return {
    get: room => data.get(key(room)) || {},
    update(room, values) {
      data.set(key(room), { ...data.get(key(room)), ...values });
      intoStorage(storageKey, Object.fromEntries(data));
    }
  };
}

export function roomName(room, labels) {
  return room.label || labels[room.lang]?.[roomOrder.indexOf(room.room)] || room.room;
}

export function roomsForLanguage(rooms, lang) {
  const index = room => roomOrder.includes(room.room) ? roomOrder.indexOf(room.room) : roomOrder.length;
  return rooms.filter(room => room.lang === lang).sort((left, right) => index(left) - index(right));
}

export function roomList({ rooms, labels, lang, current, preferences, subset, t, onRoom }) {
  const sorted = roomsForLanguage(rooms, lang).filter(room => !room.archived);
  const filtered = sorted.filter(room => {
    const prefs = preferences?.get(room) || {};
    if (subset === 'archive') return prefs.archived;
    if (prefs.archived) return false;
    if (subset === 'favorites') return prefs.favorite;
    if (subset?.startsWith('folder:')) return prefs.folder === subset.slice(7);
    return true;
  });
  const fragment = document.createDocumentFragment();
  for (const room of filtered) {
    const selected = key(room) === key(current);
    const info = preferences?.get(room) || {};
    const label = (info.favorite ? '★ ' : '#') + roomName(room, labels) + (room.unread ? ' · ' + room.unread : '');
    const control = button(label, () => onRoom(room), 'ch' + (selected ? ' on' : ''));
    control.setAttribute('aria-current', String(selected));
    fragment.append(control);
  }
  if (!filtered.length) fragment.append(node('p', 'sub', t('no_records')));
  return fragment;
}

export function toolsCard({ rooms, labels, current, preferences, subset, t, onFilter, onSave, onView }) {
  const card = node('div', 'post');
  const folder = input(t('folder'));
  folder.maxLength = 40;
  const values = preferences.get(current);
  folder.value = values.folder || '';
  const form = node('form', 'row');
  const save = node('button', 'btn', t('save_room_folder'));
  save.type = 'submit';
  form.append(folder, save);
  form.addEventListener('submit', event => {
    event.preventDefault();
    onSave({ folder: folder.value.trim() });
  });
  const select = node('select');
  select.setAttribute('aria-label', t('room_tools'));
  const folders = new Set(roomsForLanguage(rooms, current.lang).map(room => preferences.get(room).folder).filter(Boolean));
  for (const [value, label] of [
    ['all', t('all_chats')], ['favorites', t('room_favorites')], ['archive', t('room_archive')],
    ...[...folders].map(name => ['folder:' + name, name])
  ]) {
    const option = node('option', '', label);
    option.value = value;
    select.append(option);
  }
  select.value = subset;
  select.addEventListener('change', () => onFilter(select.value));
  const controls = node('div', 'acts');
  controls.append(
    button(t(values.favorite ? 'room_favorite_remove' : 'room_favorite_add'), () => onSave({ favorite: !values.favorite })),
    button(t(values.archived ? 'restore' : 'archive'), () => onSave({ archived: !values.archived }))
  );
  const options = node('select');
  options.setAttribute('aria-label', t('select_room'));
  for (const room of roomsForLanguage(rooms, current.lang)) {
    if (room.room === current.room || room.archived) continue;
    const option = node('option', '', roomName(room, labels));
    option.value = room.room;
    options.append(option);
  }
  const preview = node('div', 'acts');
  for (const mode of ['peek', 'split']) {
    const control = button(t(mode), () => onView(mode, options.value));
    control.disabled = !options.options.length;
    preview.append(control);
  }
  card.append(node('h3', '', t('room_tools')), select, controls, form, options, preview);
  return card;
}
