import { api } from './comm-api.js';
import { loginCard, sessionCards } from './comm-auth.js';
import { chatPane, previewMessages } from './comm-chat.js';
import { button, find, formatDate, node } from './comm-dom.js';
import { fromStorage, intoStorage, roomList, roomName, roomPreferences, roomsForLanguage, toolsCard } from './comm-rooms.js';
import { applyLanguage, errorText, languages, text } from './comm-text.js';
import { createFeed } from './comm-feed.js';
import { socialProfileCard } from './comm-social-profile.js';
import { messageToolText, savedMessagesPanel } from './comm-message-tools.js';
import { notificationControls, presenceTracking } from './comm-notifications.js';
import { displayPreferences } from './comm-preferences.js';
import { discoveryPanel } from './comm-discovery.js';
import { translationPanel } from './comm-translate.js';
import { eventsPanel, feedbackPanel, notesPanel } from './comm-study.js';
import { staffPanel } from './comm-staff.js';
import { approvalCard } from './comm-ai.js';

const title = find('#title');
const chat = find('#chat');
const feed = find('#feed');
const rail = find('.rail');
const railNavigation = find('.community-nav');
const main = find('.main');
const application = find('.app');
const sidebar = find('.sidebar');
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
const typingStatus = find('#typ');
const wide = matchMedia('(min-width: 1101px)');
const aux = node('section', 'view');
const auxBody = node('div', 'msgs');
aux.hidden = true;
aux.append(auxBody);
main.append(aux);
const reminder = node('div', 'rbar');
reminder.hidden = true;
reminder.setAttribute('role', 'status');
main.append(reminder);

const remembered = fromStorage('atlas-phase-one-language', 'az');
let lang = languages.includes(remembered) ? remembered : 'az';
let user, ownProfile, preferences, rows = [], labels = {}, room, mode, ai = false, live = false, subset = 'all';
let roomSignature, inboxCount = 0, currentPanel = 0, split = null, bootNumber = 0;
const t = (id, variables) => text(lang, id, variables);
const presence = presenceTracking();
const notifications = notificationControls({
  t, onError: authError,
  remind(due) {
    reminder.replaceChildren(
      node('span', '', t('reminder') + ' · ' + due.length),
      ...[...(due.some(item => item.note) ? [[t('personal_notes'), showNotes]] : []),
        ...(due.some(item => !item.note) ? [[messageToolText(lang, 'saved_messages'), showSaved]] : [])
      ].map(([label, open]) => button(label, () => { reminder.hidden = true; open(); }, '')),
      button(t('close'), () => { reminder.hidden = true; }, '')
    );
    reminder.hidden = false;
  }
});
const display = displayPreferences({
  app: application, sidebar, aside, t,
  updated() {
    if (split && !display.splitAllowed) closeSplit();
    syncPresence();
  }
});
const feedController = createFeed({
  t, onProfile: showProfile, onError: authError,
  onCount(count) {
    ownProfile = { ...ownProfile, postCount: count };
    find('#pc').textContent = count;
  }
});

const app = {
  lang: () => lang,
  live: () => live,
  t,
  user: () => user,
  room: target => rows.find(row => row.lang === target.lang && row.room === target.room),
  authError,
  snapshot(data) {
    if (!user || data.user.id !== user.id) return;
    user = data.user;
    rows = data.rooms;
    inboxCount = data.inboxCount;
    notifications.inbox(data.inboxLatestId);
    renderRoomList();
    renderProfileAside();
    renderNavigation();
    renderPeople(data.activity, data.messages, room && app.room(room));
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
  edits: showEdits,
  translate(message, source) {
    panel('translation', t('translate'), () => translationPanel({ t, source, lang, message }));
  },
  typing: target => presence.typed(target)
};

const pane = chatPane({
  messages: find('#msgs'), send: find('#send'), input: find('#in'),
  reply: find('#rbar'), replyText: find('#rbar span'), cancel: find('#cxl'), toolsTrigger: title
}, app);

const nav = {};
for (const [name, icon, work] of [
  ['chat', '💬', showChat], ['rooms', '▤', showRooms], ['feed', '◫', showFeed],
  ['search', '⌕', showSearch], ['inbox', '🔔', showInbox],
  ['profile', '◉', () => showProfile(user?.id)], ['settings', '⚙', showSettings]
]) {
  nav[name] = button(icon, work, '');
  nav[name].dataset.view = name;
  railNavigation.append(nav[name]);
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
document.addEventListener('keydown', event => {
  if (!user || !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
  event.preventDefault();
  showSearch();
});

function view(next, caption) {
  if (mode === 'feed' && next !== 'feed') feedController.hide();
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
  syncPresence();
  return currentPanel;
}

function renderNavigation() {
  for (const [name, element] of Object.entries(nav)) {
    const count = name === 'inbox' ? inboxCount : 0;
    const label = t(name) + (count ? ' · ' + count : '');
    element.title = label;
    element.setAttribute('aria-label', label);
    if (name === mode) element.setAttribute('aria-current', 'page');
    else element.removeAttribute('aria-current');
    if (name === 'inbox') {
      element.dataset.unread = count > 99 ? '99+' : count || '';
    }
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
  asideTitle.textContent = user ? t('members_title') : '';
  profileName.textContent = user?.name || '';
  profileAvatar.textContent = user ? [...user.name][0] : '';
  asideRole.textContent = user ? t(user.role) : '';
  asideBio.textContent = user ? ownProfile?.bio || t('private_beta') : '';
  profileAvatar.setAttribute('aria-label', t('profile'));
  find('[data-k="online"]').textContent = t('online_count');
  find('#pc').textContent = ownProfile?.postCount ?? 0;
}

function syncPresence() {
  presence.select(user && display.presence && mode === 'chat' && document.visibilityState === 'visible' ? room : null);
  if (mode !== 'chat') typingStatus.hidden = true;
}

function renderPeople(activity, messages, current) {
  if (!current || !user) return;
  const online = activity || [];
  const typing = online.filter(person => person.typing).map(person => person.name);
  typingStatus.hidden = !typing.length || mode !== 'chat';
  if (typing.length) typingStatus.querySelector('span').textContent = t('typing', { names: typing.slice(0, 2).join(', ') });
  if (split) return;
  const recent = new Map(messages.map(message => [message.authorId, message.author]));
  for (const person of online) recent.set(person.id, person.name);
  find('#onl').textContent = online.length;
  const onlineIds = new Set(online.map(person => person.id));
  find('#mem').replaceChildren(...[...recent].map(([id, name]) =>
    button((onlineIds.has(id) ? '● ' : '') + name, () => showProfile(id), 'ch mem')));
}

function consent() {
  if (mode === 'consent') return;
  const previous = mode;
  view('consent', t('server_moderation'));
  const card = approvalCard(t, () => {
    if (!room) enter(user);
    else if (previous === 'feed') showFeed();
    else showChat();
  }, error => {
    if (!authError(error)) auxBody.append(node('p', 'sub', errorText(lang, error.code)));
  });
  auxBody.replaceChildren(card);
}

function authError(error) {
  if (user && error.code === 'ai_consent_required') {
    consent();
    return true;
  }
  if (!user || (error.status !== 401 && error.code !== 'account_banned')) return false;
  lock(t(error.code === 'account_banned' ? 'account_banned' : 'auth_expired'));
  return true;
}

function lock(message = '') {
  pane.stop();
  closeSplit();
  feedController.reset();
  notifications.setUser(null);
  display.setUser(null);
  user = undefined;
  ownProfile = undefined;
  room = undefined;
  rows = [];
  inboxCount = 0;
  reminder.hidden = true;
  roomSignature = undefined;
  renderProfileAside();
  find('#onl').textContent = '0';
  find('#mem').replaceChildren();
  view('login', t('private_beta'));
  auxBody.replaceChildren(loginCard({ t, lang, ai, notice: message, onLogin: enter }));
}

async function enter(account, needsConsent = false) {
  const previousId = user?.id;
  user = account;
  if (previousId !== account.id) {
    notifications.setUser(user.id);
    display.setUser(user.id);
  }
  preferences = roomPreferences(user.id);
  renderProfileAside();
  if (needsConsent) {
    consent();
    return;
  }
  const expected = view('loading', t('rooms'));
  auxBody.replaceChildren(node('p', 'sub', t('waiting')));
  try {
    const [data, social] = await Promise.all([
      api('rooms'), api('social/profile', { params: { lang } }).catch(() => null)
    ]);
    if (expected !== currentPanel) return;
    rows = data.rooms;
    labels = data.labels;
    ownProfile = social?.profile;
    renderProfileAside();
    const next = roomsForLanguage(rows, lang).find(item => item.room === 'general');
    selectRoom(next);
    notifications.loadReminders();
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
    ai = health.aiRequired || health.aiConfigured;
    live = health.live === true;
    const account = await api('me');
    if (turn === bootNumber) enter(account.user, account.aiConsentRequired);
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
  refreshOwnProfile();
  closeSplit();
  subset = 'all';
  const target = roomsForLanguage(rows, lang).find(item => item.room === 'general');
  if (target) selectRoom(target);
  else enter(user);
}

async function refreshOwnProfile() {
  const account = user?.id;
  const locale = lang;
  if (!account) return;
  try {
    const { profile } = await api('social/profile', { params: { lang: locale } });
    if (account !== user?.id || locale !== lang) return;
    ownProfile = profile;
    renderProfileAside();
  } catch (error) {
    if (account === user?.id) authError(error);
  }
}

function selectRoom(target) {
  if (!target || !user) return;
  if (lang !== target.lang) {
    lang = target.lang;
    applyLanguage(lang);
    intoStorage('atlas-phase-one-language', lang);
    renderProfileAside();
    refreshOwnProfile();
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
  feedController.show(lang);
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
    const card = await fill(() => token === currentPanel);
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
  if (!display.splitAllowed) {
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
    typing() {},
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
  panel('profile', t('profile'), async isCurrent => {
    const { card: result, profile } = await socialProfileCard({
      id, viewer: user, t, lang, isCurrent, onError: authError, onProfile: showProfile,
      onMention: name => {
        showChat();
        pane.mention(name);
      },
      onChanged(event) {
        if (id === user?.id && event.profile) {
          refreshOwnProfile();
        }
        if (event.kind === 'block' || event.kind === 'unblock') pane.refresh();
      }
    });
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
    card.append(mark, button(t('settings'), showSettings, 'chip'));
    for (const item of items) {
      const label = t('notice_' + item.kind) + ' · ' + item.author;
      const control = button((item.seen ? '' : '● ') + label + (notifications.muted(item) ? ' · 🔕' : ''),
        () => openMessage({ ...item, id: item.messageId }), 'ch');
      card.append(control, node('p', 'sub', item.text));
    }
    if (!items.length) card.append(node('p', 'sub', t('inbox_empty')));
    return card;
  });
}

function openMessage(item) {
  const destination = app.room(item);
  if (!destination) return;
  selectRoom(destination);
  pane.reveal(item.id, item.threadRoot);
}

function showSaved() {
  if (!user) return;
  notifications.loadReminders();
  panel('saved-messages', messageToolText(lang, 'saved_messages'), () => savedMessagesPanel({
    t, lang, openMessage, onError: authError
  }));
}

function showSearch() {
  if (!user) return;
  panel('search', t('search') + ' · Ctrl+K', current => discoveryPanel({
    t, lang, rooms: rows, labels, current,
    commands: [['rooms', showRooms], ['feed', showFeed], ['saved', showSaved], ['inbox', showInbox], ['settings', showSettings]],
    onRoom: selectRoom, onMessage: openMessage, onProfile: showProfile, onError: authError
  }));
}

function studyPanel(name, render, ...options) {
  if (!user) return;
  const open = () => panel(name, t(name), current => render({ t, lang, current, onError: authError }, open, ...options));
  return open();
}

function showNotes() {
  return studyPanel('personal_notes', notesPanel, notifications.loadReminders);
}

function showEvents() {
  return studyPanel('calendar', eventsPanel, ['founder', 'moderator'].includes(user?.role));
}

function showFeedback() {
  return studyPanel('feedback_appeals', feedbackPanel);
}

function showSettings() {
  if (!user) return;
  panel('settings', t('settings'), () => {
    const container = node('div');
    container.append(display.panel(), notifications.panel(room),
      button(messageToolText(lang, 'saved_messages'), showSaved, 'chip'),
      button(t('personal_notes'), showNotes, 'chip'),
      button(t('calendar'), showEvents, 'chip'),
      button(t('feedback_appeals'), showFeedback, 'chip'));
    if (['founder', 'moderator'].includes(user.role)) {
      container.append(button(t('atlas_staff'), () => studyPanel('atlas_staff', staffPanel, user), 'chip'));
    }
    return container;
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
  syncPresence();
  if (document.visibilityState === 'visible' && user) {
    pane.refresh();
    split?.pane.refresh();
  }
});
window.addEventListener('pagehide', () => presence.select(null));
applyLanguage(lang);
renderProfileAside();
boot();
