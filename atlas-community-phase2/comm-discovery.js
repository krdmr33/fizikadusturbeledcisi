import { api } from './comm-api.js';
import { button, formatDate, input, node } from './comm-dom.js';
import { roomName } from './comm-rooms.js';
import { errorText } from './comm-text.js';

function normal(text, locale) {
  return text.toLocaleLowerCase(locale).normalize('NFC');
}

export function discoveryPanel({ t, lang, rooms, labels, commands, onRoom, onMessage, onProfile, onError, current }) {
  const card = node('section', 'post');
  const form = node('form', 'row');
  const query = input(t('search_placeholder'), 'search');
  query.maxLength = 80;
  const submit = node('button', 'btn', t('search'));
  submit.type = 'submit';
  const tools = node('div', 'rx');
  for (const [key, work] of commands) tools.append(button(t(key), work, 'chip'));
  const results = node('div');
  results.setAttribute('aria-live', 'polite');
  form.append(query, submit);
  card.append(form, tools, results);
  let turn = 0;

  async function search() {
    const expected = ++turn;
    const value = query.value.trim();
    if (!value) {
      results.replaceChildren();
      return;
    }
    results.replaceChildren(node('p', 'sub', t('waiting')));
    try {
      const { users, messages } = await api('search', { params: { q: value } });
      if (expected !== turn || !current()) return;
      const matches = rooms.filter(room => !room.archived && normal(roomName(room, labels), room.lang).includes(normal(value, room.lang)));
      const roomLinks = matches.map(room => button('#' + roomName(room, labels) + ' · ' + room.lang.toUpperCase(), () => onRoom(room), 'ch'));
      const profileLinks = users.map(profile => button(profile.name + ' · ' + t(profile.role), () => onProfile(profile.id), 'ch'));
      const messageLinks = messages.map(message => {
        const room = rooms.find(room => room.lang === message.lang && room.room === message.room);
        const label = (room ? roomName(room, labels) : message.room) + ' · ' + message.author + ' · '
          + formatDate(message.created_at, lang, { dateStyle: 'short' });
        const row = node('div', 'quote');
        row.append(button(label, () => onMessage(message), 'ch'), node('p', 'tx', message.text));
        return row;
      });
      results.replaceChildren(...roomLinks, ...profileLinks, ...messageLinks);
      if (!results.childNodes.length) results.append(node('p', 'sub', t('no_results')));
    } catch (error) {
      if (expected !== turn || !current() || onError(error)) return;
      results.replaceChildren(node('p', 'sub', errorText(lang, error.code)));
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    search();
  });
  query.addEventListener('search', () => { if (!query.value) search(); });
  requestAnimationFrame(() => { if (current()) query.focus(); });
  return card;
}
