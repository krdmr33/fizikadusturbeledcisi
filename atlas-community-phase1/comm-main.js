import { api } from './comm-api.js';
import { loginCard, profileCard, sessionCards } from './comm-auth.js';
import { chatPane, previewMessages } from './comm-chat.js';
import { button, find, formatDate, node } from './comm-dom.js';
import { fromStorage, intoStorage, roomList, roomName, roomPreferences, roomsForLanguage, toolsCard } from './comm-rooms.js';
import { applyLanguage, errorText, languages, text } from './comm-text.js';
import { sampleFeed } from './comm-feed-preview.js';

const title = find('#title');
const chat = find('#chat');
const feed = find('#feed');
const rail = find('.rail');
const main = find('.main');
const roomMenu = find('#roomSel');
const roomSidebar = find('#rooms');
const aside = find('.aside');
const asideProfile = [...aside.children];
const feedButton = find('#feedBtn');
const profileAvatar = find('#me');
const profileName = find('#meName');
const asideRole = find('.aside [data-k="rank"]');
const asideBio = find('.aside [data-k="bio"]');
const asideTitle = find('.aside h3');
const wide = matchMedia('(min-width: 1101px)');
const aux = node('section', 'view');
const auxBody = node('div', 'msgs');
aux.hidden = true;
aux.append(auxBody);
main.append(aux);

const remembered = fromStorage('atlas-phase-one-language', 'az');
let lang = languages.includes(remembered) ? remembered : 'az';
let user, preferences, rows = [], labels = {}, room, mode, ai = false, subset = 'all';
let roomSignature, inboxCount = 0, currentPanel = 0, split = null, bootNumber = 0;
const t = id => text(lang, id);
const demo = sampleFeed({ onCount: count => find('#pc').textContent = count });

const app = {
  lang: () => lang,
  t,
  user: () => user,
  room: target => rows.find(row => row.lang === target.lang && row.room === target.room),
  authError,
  snapshot(data) {
    if (!user || data.user.id !== user.id) return;
    user = data.user;
    rows = data.rooms;
    inboxCount = data.inboxCount;
    renderRoomList();
    renderProfileAside();
    renderNavigation();
    renderPeople(data.messages, data.rooms && room?.lang, room && app.room(room));
  },
  marked(target, id) {
    const row = app.room(target);
    if (row && row.lastReadId <= id) {
      row.lastReadId = id;
      // The next snapshot supplies the exact count if more arrived during the write.
      row.unread = 0;
      renderRoomList();
      renderNavigation();
    }
  },
  profile: showProfile,
  edits: showEdits
};

const pane = chatPane({
  messages: find('#msgs'), send: find('#send'), input: find('#in'),
  reply: find('#rbar'), replyText: find('#rbar span'), cancel: find('#cxl'), toolsTrigger: title
}, app);

const nav = {};
for (const [name, icon, work] of [
  ['rooms', '▤', showRooms], ['chat', '💬', showChat], ['feed', '◫', showFeed],
  ['inbox', '🔔', showInbox], ['profile', '◉', () => showProfile(user?.id)]
]) {
  nav[name] = button(icon, work, '');
  rail.append(nav[name]);
}
for (const item of rail.querySelectorAll('[data-l]')) {
  item.addEventListener('click', () => selectLanguage(item.dataset.l));
}
feedButton.addEventListener('click', showFeed);
roomMenu.addEventListener('change', () => {
  if (roomMenu.value === '__feed') showFeed();
  else if (roomMenu.value === '__tools') showRooms();
  else selectRoom(rows.find(row => row.lang === lang && row.room === roomMenu.value));
});
profileAvatar.tabIndex = 0;
profileAvatar.setAttribute('role', 'button');
profileAvatar.addEventListener('click', () => showProfile(user?.id));
profileAvatar.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    showProfile(user?.id);
  }
});
wide.addEventListener('change', () => {
  if (!wide.matches) closeSplit();
});

function view(next, caption) {
  mode = next;
  ++currentPanel;
  chat.hidden = next !== 'chat';
  feed.hidden = next !== 'feed';
  aux.hidden = next === 'chat' || next === 'feed';
  roomMenu.hidden = !user;
  title.textContent = caption;
  if (next === 'chat') {
    title.setAttribute('role', 'button');
    title.tabIndex = 0;
  } else {
    title.removeAttribute('role');
    title.removeAttribute('tabindex');
    title.removeAttribute('aria-label');
    title.removeAttribute('aria-expanded');
    title.removeAttribute('title');
  }
  feedButton.classList.toggle('on', next === 'feed');
  feedButton.disabled = !user;
  rail.querySelector('.logo').title = t('private_beta');
  renderNavigation();
  renderRoomList();
  return currentPanel;
}

function renderNavigation() {
  for (const [name, element] of Object.entries(nav)) {
    const count = name === 'inbox' ? inboxCount : 0;
    const label = t(name) + (count ? ' · ' + count : '');
    element.title = label;
    element.setAttribute('aria-label', label);
    element.classList.toggle('on', mode === name);
    element.hidden = !user;
  }
  for (const element of rail.querySelectorAll('[data-l]')) {
    const unread = rows.filter(row => row.lang === element.dataset.l).reduce((sum, row) => sum + row.unread, 0);
    const label = element.dataset.l.toUpperCase() + (unread ? ' · ' + unread : '');
    element.setAttribute('aria-label', label);
    element.title = label;
  }
}

function renderRoomList() {
  if (!room || !user) {
    roomSidebar.replaceChildren();
    roomMenu.replaceChildren();
    return;
  }
  const current = app.room(room) || room;
  const options = roomsForLanguage(rows, lang).filter(row => !row.archived);
  const signature = JSON.stringify([options, options.map(row => preferences.get(row)), subset, current.room, mode]);
  if (roomSignature === signature) return;
  roomSignature = signature;
  roomSidebar.replaceChildren(roomList({ rooms: rows, labels, lang, current, preferences, subset, t, onRoom: selectRoom }));
  roomMenu.replaceChildren();
  for (const row of options) {
    const option = node('option', '', '#' + roomName(row, labels) + (row.unread ? ' · ' + row.unread : ''));
    option.value = row.room;
    roomMenu.append(option);
  }
  for (const [value, label] of [['__feed', t('feed')], ['__tools', t('room_tools')]]) {
    const option = node('option', '', label);
    option.value = value;
    roomMenu.append(option);
  }
  roomMenu.setAttribute('aria-label', t('select_room'));
  roomMenu.value = mode === 'feed' ? '__feed' : mode === 'rooms' ? '__tools' : room.room;
}

function renderProfileAside() {
  asideTitle.textContent = user ? t('in_room') : '';
  profileName.textContent = user?.name || '';
  profileAvatar.textContent = user ? [...user.name][0] : '';
  asideRole.textContent = user ? t(user.role) : '';
  asideBio.textContent = user ? t('private_beta') : '';
  profileAvatar.setAttribute('aria-label', t('profile'));
  find('[data-k="online"]').textContent = t('in_room');
  find('#pc').title = t('total_posts');
}

function renderPeople(messages, langOfRoom, current) {
  if (!current || current.lang !== langOfRoom || split || !user) return;
  const people = new Map(messages.map(message => [message.authorId, message.author]));
  find('#onl').textContent = people.size;
  find('#mem').replaceChildren(...[...people].map(([id, name]) => button(name, () => showProfile(id), 'ch mem')));
}

function authError(error) {
  if (!user || (error.status !== 401 && error.code !== 'account_banned')) return false;
  lock(t(error.code === 'account_banned' ? 'account_banned' : 'auth_expired'));
  return true;
}

function lock(message = '') {
  pane.stop();
  closeSplit();
  demo.reset();
  user = undefined;
  room = undefined;
  rows = [];
  inboxCount = 0;
  roomSignature = undefined;
  renderProfileAside();
  find('#onl').textContent = '0';
  find('#mem').replaceChildren();
  view('login', t('private_beta'));
  auxBody.replaceChildren(loginCard({ t, lang, ai, notice: message, onLogin: enter }));
}

async function enter(account) {
  user = account;
  preferences = roomPreferences(user.id);
  renderProfileAside();
  const expected = view('loading', t('rooms'));
  auxBody.replaceChildren(node('p', 'sub', t('waiting')));
  try {
    const data = await api('rooms');
    if (expected !== currentPanel) return;
    rows = data.rooms;
    labels = data.labels;
    const next = roomsForLanguage(rows, lang).find(item => item.room === 'general');
    selectRoom(next);
  } catch (error) {
    if (authError(error) || expected !== currentPanel) return;
    auxBody.replaceChildren(node('p', 'sub', errorText(lang, error.code)), button(t('retry'), () => enter(account)));
  }
}

async function boot() {
  const turn = ++bootNumber;
  view('loading', t('private_beta'));
  auxBody.replaceChildren(node('p', 'sub', t('checking_session')));
  try {
    const health = await api('health');
    if (turn !== bootNumber) return;
    ai = health.aiConfigured;
    const account = await api('me');
    if (turn === bootNumber) enter(account.user);
  } catch (error) {
    if (turn !== bootNumber) return;
    if (error.status === 401) lock();
    else if (error.code === 'account_banned') lock(t('account_banned'));
    else auxBody.replaceChildren(node('p', 'sub', t('session_connection_error')), button(t('retry'), boot));
  }
}

function selectLanguage(next) {
  if (lang === next || !languages.includes(next)) return;
  lang = next;
  applyLanguage(lang);
  intoStorage('atlas-phase-one-language', lang);
  if (!user) {
    if (mode === 'login') lock();
    else boot();
    return;
  }
  renderProfileAside();
  closeSplit();
  subset = 'all';
  const target = roomsForLanguage(rows, lang).find(item => item.room === 'general');
  if (target) selectRoom(target);
  else enter(user);
}

function selectRoom(target) {
  if (!target || !user) return;
  if (lang !== target.lang) {
    lang = target.lang;
    applyLanguage(lang);
    intoStorage('atlas-phase-one-language', lang);
    renderProfileAside();
    subset = 'all';
    closeSplit();
  }
  room = target;
  if (split?.room.room === target.room) closeSplit();
  view('chat', '#' + roomName(target, labels));
  pane.select(target);
}

function showChat() {
  if (room) selectRoom(app.room(room) || room);
}

function showFeed() {
  if (!user) return;
  view('feed', t('feed'));
  demo.show(lang);
}

function showRooms() {
  if (!user || !room) return;
  view('rooms', t('room_tools'));
  function render() {
    const items = toolsCard({
      rooms: rows, labels, current: room, preferences, subset, t,
      onFilter(value) {
        subset = value;
        renderRoomList();
        render();
      },
      onSave(values) {
        preferences.update(room, values);
        renderRoomList();
        render();
      },
      onView(kind, name) {
        const selected = app.room({ lang, room: name });
        if (!selected) return;
        if (kind === 'split') openSplit(selected);
        else showPeek(selected);
      }
    });
    const languageCounts = languages.map(locale => {
      const count = rows.filter(row => row.lang === locale).reduce((total, row) => total + row.unread, 0);
      return locale.toUpperCase() + ' ' + count;
    });
    const counts = node('p', 'sub', t('unread_here') + ' · ' + languageCounts.join(' · '));
    auxBody.replaceChildren(items, counts, roomList({ rooms: rows, labels, lang, current: room, preferences, subset, t, onRoom: selectRoom }));
  }
  render();
}

async function panel(name, caption, fill) {
  const token = view(name, caption);
  auxBody.replaceChildren(node('p', 'sub', t('waiting')));
  try {
    const card = await fill();
    if (token === currentPanel) auxBody.replaceChildren(card);
  } catch (error) {
    if (!authError(error) && token === currentPanel) auxBody.replaceChildren(node('p', 'sub', errorText(lang, error.code)));
  }
}

function showPeek(target) {
  panel('rooms', t('peek') + ' · ' + roomName(target, labels), async () => {
    const { messages } = await api('messages', { params: { lang: target.lang, room: target.room } });
    const list = previewMessages(messages, lang);
    list.prepend(button(t('back'), showRooms, 'btn'), button(t('chat'), () => selectRoom(target), 'btn'));
    if (!messages.length) list.append(node('p', 'sub', t('empty_chat')));
    return list;
  });
}

function openSplit(target) {
  if (!wide.matches) {
    const note = node('p', 'sub', t('split_wide'));
    note.setAttribute('role', 'status');
    auxBody.prepend(note);
    return;
  }
  closeSplit();
  showChat();
  for (const child of asideProfile) child.hidden = true;
  const host = node('section', 'view');
  const messages = node('div', 'msgs');
  const composer = node('div', 'composer');
  const row = node('div', 'row');
  const field = node('input');
  const submit = node('button', 'btn', t('send'));
  submit.type = 'button';
  row.append(field, submit);
  const reply = node('div', 'rbar');
  const replyText = node('span');
  const cancel = node('button', '', t('cancel'));
  cancel.type = 'button';
  reply.append(replyText, cancel);
  composer.append(reply, row);
  const toolsTrigger = node('h3', '', '#' + roomName(target, labels));
  toolsTrigger.tabIndex = 0;
  toolsTrigger.setAttribute('role', 'button');
  host.append(button(t('close_split'), closeSplit), toolsTrigger, messages, composer);
  aside.append(host);
  const secondary = chatPane({ messages, send: submit, input: field, reply, replyText, cancel, toolsTrigger }, {
    ...app,
    snapshot() {},
    profile: showProfile
  });
  split = { room: target, pane: secondary, host };
  secondary.select(target);
}

function closeSplit() {
  if (!split) return;
  split.pane.stop();
  split.host.remove();
  split = null;
  for (const child of asideProfile) child.hidden = false;
  pane.refresh();
}

function showProfile(id) {
  if (!user || !id) return;
  panel('profile', t('profile'), async () => {
    const { card: result, profile } = await profileCard({ id, viewer: user, t, lang, onMention: name => {
      showChat();
      pane.mention(name);
    } });
    if (id === user?.id) {
      const wrap = node('div');
      wrap.append(result, await sessionCards({ t, lang, onLogout: logout, onError: authError }));
      return wrap;
    }
    if (user?.role === 'founder') {
      if (profile.role !== 'founder') {
        const role = profile.role === 'moderator' ? 'member' : 'moderator';
        result.append(button(t(role === 'member' ? 'make_member' : 'appoint_mod'), async () => {
          if (!window.confirm(t('confirm_role'))) return;
          try {
            await api('staff', { body: { action: 'role', userId: id, role } });
            showProfile(id);
          } catch (error) {
            if (!authError(error)) result.append(node('p', 'sub', errorText(lang, error.code)));
          }
        }));
      }
    }
    return result;
  });
}

function showEdits(id) {
  panel('chat-history', t('edit_history'), async () => {
    const { edits } = await api('edit', { params: { id } });
    const card = node('div', 'post');
    for (const edit of edits) {
      card.append(node('p', 'sub', formatDate(edit.edited_at, lang, { dateStyle: 'short', timeStyle: 'short' })));
      card.append(node('p', 'tx', edit.old_text));
    }
    card.append(button(t('back'), showChat));
    return card;
  });
}

function showInbox() {
  if (!user) return;
  panel('inbox', t('inbox'), async () => {
    const { items } = await api('inbox');
    const card = node('div', 'post');
    const mark = button(t('mark_read'), async () => {
      try {
        await api('inbox', { body: {} });
        inboxCount = 0;
        showInbox();
      } catch (error) {
        if (!authError(error)) card.append(node('p', 'sub', errorText(lang, error.code)));
      }
    });
    card.append(mark);
    for (const item of items) {
      const label = t('notice_' + item.kind) + ' · ' + item.author;
      const control = button((item.seen ? '' : '● ') + label, () => {
        selectRoom(app.room(item));
        if (item.threadRoot) pane.openThread(item.threadRoot);
      }, 'ch');
      card.append(control, node('p', 'sub', item.text));
    }
    if (!items.length) card.append(node('p', 'sub', t('inbox_empty')));
    return card;
  });
}

async function logout() {
  try {
    await api('logout', { body: {} });
    lock();
  } catch (error) {
    if (!authError(error)) auxBody.prepend(node('p', 'sub', errorText(lang, error.code)));
  }
}

setInterval(() => {
  if (!user || document.visibilityState !== 'visible') return;
  pane.refresh();
  split?.pane.refresh();
}, 5000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && user) {
    pane.refresh();
    split?.pane.refresh();
  }
});
applyLanguage(lang);
renderProfileAside();
boot();
