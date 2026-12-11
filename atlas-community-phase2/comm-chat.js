import { api, realtime } from './comm-api.js';
import { button, formatDate, input, node, slugDate } from './comm-dom.js';
import { errorText } from './comm-text.js';
import { decorateComposer } from './comm-composer.js';
import { createMessageTools, renderRichText } from './comm-message-tools.js';

const reactions = ['👍', '❤️', '👏', '💡', '🔥', '😂', '✅'];
const palette = ['#7c5cff', '#22d3ee', '#f472b6', '#fbbf24', '#34d399'];
const badge = { founder: '♛', moderator: '⬟', member: '' };
const first = value => [...value][0] || '?';
const chatKey = ({ lang, room }) => lang + '/' + room;

export function chatPane(ui, app) {
  let room, thread = null, stack = [], day = '', focusMessageId = null, reply, latest, attempt, link, stopSocket;
  let running = false, queued = false, active = false, busy = false, version = 0;
  let signature, visibleMessages = [], readMarker = null, lastMarked = 0, lastSeen = 0, afterScroll;
  let swipe;
  const status = node('div', 'sub');
  status.setAttribute('role', 'status');
  const nav = node('div', 'post');
  nav.hidden = true;
  const navActions = node('div', 'rx');
  const pin = node('div', 'quote');
  pin.hidden = true;
  const date = input('', 'date');
  const more = button('', () => {
    stack.push(visibleMessages[0].id);
    change();
  }, 'btn');
  const back = button('', () => {
    stack.pop();
    change();
  }, 'btn');
  const recent = button('', () => {
    day = '';
    focusMessageId = null;
    date.value = '';
    stack = [];
    change();
  }, 'btn');
  const threadBack = button('', () => {
    thread = null;
    stack = [];
    day = '';
    focusMessageId = null;
    date.value = '';
    change();
  }, 'btn');
  const mark = button('', () => markRead(true), 'btn');
  navActions.append(threadBack, more, back, recent, mark);
  const dateRow = node('div', 'row');
  const go = button('', () => {
    day = date.value;
    focusMessageId = null;
    stack = [];
    change();
  }, 'btn');
  dateRow.append(date, go);
  nav.append(navActions, dateRow, status);
  ui.messages.before(nav, pin);
  function toggleTools() {
    if (!active || !ui.messages.getClientRects().length) return;
    nav.hidden = !nav.hidden;
    ui.toolsTrigger.setAttribute('aria-expanded', String(!nav.hidden));
  }
  ui.toolsTrigger.addEventListener('click', toggleTools);
  ui.toolsTrigger.addEventListener('keydown', event => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      toggleTools();
    }
  });
  const composer = ui.send.closest('.composer');
  const messageStatus = node('div', 'sub');
  messageStatus.hidden = true;
  messageStatus.setAttribute('role', 'status');
  composer.append(messageStatus);
  const writing = decorateComposer({ ui, app, send });
  const messageTools = createMessageTools({
    app, ui, getRoom: () => room, getMessages: () => visibleMessages,
    refresh, onError: showError, reply: chooseReply
  });
  ui.input.addEventListener('input', () => {
    if (room && ui.input.value) app.typing?.(room);
  });
  ui.cancel.addEventListener('click', clearReply);
  ui.messages.addEventListener('scroll', () => {
    clearTimeout(afterScroll);
    afterScroll = setTimeout(() => markRead(false), 180);
  });
  ui.messages.addEventListener('pointerdown', event => {
    const target = event.target.closest('.msg');
    if (!target || event.target.closest('button,summary,input,textarea,select,a,[role="button"]') || event.pointerType === 'mouse') return;
    swipe = { id: event.pointerId, target, origin: event.clientX, distance: 0 };
    target.setPointerCapture(event.pointerId);
  });
  ui.messages.addEventListener('pointermove', event => {
    if (!swipe || event.pointerId !== swipe.id) return;
    swipe.distance = Math.max(0, event.clientX - swipe.origin);
    swipe.target.style.transform = 'translateX(' + Math.min(90, swipe.distance) + 'px)';
  });
  const endSwipe = (event, allowReply) => {
    if (!swipe || event.pointerId !== swipe.id) return;
    const { distance, target } = swipe;
    swipe = null;
    target.style.transform = '';
    if (allowReply && distance > 60) {
      const message = visibleMessages.find(item => String(item.id) === target.dataset.id);
      if (message) chooseReply(message);
    }
  };
  ui.messages.addEventListener('pointerup', event => endSwipe(event, true));
  ui.messages.addEventListener('pointercancel', event => endSwipe(event, false));

  function clearReply() {
    reply = null;
    ui.reply.hidden = true;
    ui.replyText.textContent = '';
  }

  function chooseReply(message) {
    if (!writable()) return;
    reply = message;
    ui.replyText.textContent = '↩ ' + message.author + ' · ' + message.text.slice(0, 60);
    ui.reply.hidden = false;
    ui.input.focus();
  }

  function writable() {
    const options = room && (app.room(room) || room);
    const user = app.user();
    return options && user && !options.locked && !options.archived && !user.banned &&
      user.restrictedUntil <= Date.now() && (room.room !== 'ann' || user.role === 'founder');
  }

  function renderControls(pinned = latest?.pin) {
    if (!room) return;
    const t = app.t;
    const isLatest = !day && !stack.length && !focusMessageId;
    threadBack.hidden = !thread;
    threadBack.textContent = t('back');
    more.hidden = visibleMessages.length < 60;
    more.textContent = t('prev_page');
    back.hidden = !stack.length;
    back.textContent = t('next_page');
    recent.hidden = isLatest;
    recent.textContent = t('latest');
    mark.hidden = Boolean(thread) || !isLatest || !visibleMessages.length;
    mark.textContent = t('mark_read');
    go.textContent = t('date_jump');
    date.setAttribute('aria-label', t('date_jump'));
    pin.hidden = !pinned || Boolean(thread);
    if (pinned) pin.textContent = t('pinned') + ' · ' + pinned.author + ' · ' + pinned.text;
    ui.input.disabled = !writable();
    ui.send.disabled = busy || !writable();
    ui.input.placeholder = t(writable() ? 'message' : 'read_only');
    ui.input.setAttribute('aria-label', ui.input.placeholder);
    ui.send.textContent = t('send');
    ui.cancel.textContent = t('cancel');
    writing.update();
    if (ui.messages.getClientRects().length) {
      ui.toolsTrigger.title = t('room_tools');
      ui.toolsTrigger.setAttribute('aria-label', ui.toolsTrigger.textContent + ' · ' + t('room_tools'));
    }
    status.textContent = (link ? t(link) : t('waiting')) + (thread ? ' · ' + t('thread') : '');
  }

  function renderMessage(message, animate) {
    const t = app.t;
    const element = node('div', animate ? 'msg new' : 'msg');
    element.dataset.id = message.id;
    const avatar = node('div', 'av', first(message.author));
    const colorKey = [...message.author].reduce((value, char) => value + char.codePointAt(0), 0);
    avatar.style.background = palette[colorKey % palette.length];
    avatar.tabIndex = 0;
    avatar.setAttribute('role', 'button');
    avatar.setAttribute('aria-label', t('profile') + ' · ' + message.author);
    const openProfile = () => app.profile(message.authorId);
    avatar.addEventListener('click', openProfile);
    avatar.addEventListener('keydown', event => {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        openProfile();
      }
    });
    const body = node('div', 'bd');
    const meta = node('div', 'mt');
    const author = node('b', '', message.author + (badge[message.role] ? ' ' + badge[message.role] : ''));
    author.title = t(message.role);
    const time = formatDate(message.createdAt, app.lang(), { timeStyle: 'short', timeZone: 'Asia/Baku' });
    meta.append(author, node('span', '', time), ...(message.editedAt ? [node('span', '', t('edited'))] : []));
    body.append(meta);
    if (message.reply) body.append(node('div', 'quote', message.reply.author
      ? '↩ ' + message.reply.author + ' · ' + message.reply.text : t('unavailable_msg')));
    const content = node('div', 'tx');
    content.append(renderRichText(message.text));
    body.append(content);

    const reactionRow = node('div', 'rx');
    const react = (emoji, mine) => mutate('reactions', { id: message.id, emoji, active: !mine });
    const currentReactions = message.reactions || [];
    for (const { emoji, count, mine } of currentReactions) {
      const chip = button(emoji + ' ' + count, () => react(emoji, mine), 'chip');
      chip.setAttribute('aria-pressed', String(mine));
      reactionRow.append(chip);
    }
    const picker = node('span', 'pick');
    for (const emoji of reactions) {
      const mine = currentReactions.some(reaction => emoji === reaction.emoji && reaction.mine);
      const control = button(emoji, () => react(emoji, mine), '');
      control.setAttribute('aria-label', t('reaction') + ' ' + emoji);
      control.setAttribute('aria-pressed', String(mine));
      picker.append(control);
    }
    reactionRow.append(picker);
    body.append(reactionRow);
    const tools = node('details');
    const trigger = node('summary', 'sub', '⋯');
    trigger.setAttribute('aria-label', t('message'));
    tools.append(trigger);
    const actions = node('div', 'rx');
    if (!thread && message.threadRoot == null && room.room !== 'ann') {
      actions.append(button(t('thread') + (message.threadCount ? ' · ' + message.threadCount : ''),
        () => openThread(message.id), 'chip'));
    }
    if (message.mine && writable() && Date.now() - message.createdAt <= 86_400_000) {
      actions.append(button(t('edit_message'), () => editForm(tools, message), 'chip'));
    }
    if (message.mine && message.editedAt) {
      actions.append(button(t('edit_history'), () => app.edits(message.id), 'chip'));
    }
    if (message.canDelete) {
      actions.append(button(t('delete'), () => {
        if (window.confirm(t('confirm_delete'))) mutate('delete', { id: message.id });
      }, 'chip'));
    }
    if (!message.mine) {
      const report = button(t('report_content'), async () => {
        if (!confirm(t('report_content'))) return;
        report.disabled = true;
        if (!await mutate('report', { id: message.id })) report.disabled = false;
      }, 'chip');
      actions.append(report);
    }
    const role = app.user().role;
    if (!thread && (role === 'founder' || role === 'moderator' && room.room !== 'ann')) {
      const already = latest?.pin?.id === message.id;
      actions.append(button(t(already ? 'unpin' : 'pin'),
        () => mutate('pin', { lang: room.lang, room: room.room, id: already ? null : message.id }), 'chip'));
    }
    actions.append(button(t('translate'), () => app.translate(message.text, room.lang), 'chip'));
    if (actions.childNodes.length) {
      tools.append(actions);
      body.append(tools);
    }
    element.append(avatar, body);
    if (writable()) {
      const control = button('↩', () => chooseReply(message), 'rb');
      control.setAttribute('aria-label', t('reply'));
      element.append(control);
    }
    messageTools.decorate(element, message, { details: tools, actions, canReply: writable(), canForward: writable() && !thread });
    return element;
  }

  function editForm(tools, message) {
    if (tools.querySelector('form')) return;
    const form = node('form', 'compose');
    const field = node('textarea');
    field.maxLength = 700;
    field.value = message.text;
    field.setAttribute('aria-label', app.t('edit_message'));
    const save = node('button', 'btn', app.t('save'));
    save.type = 'submit';
    form.append(field, save, button(app.t('cancel'), () => form.remove(), 'chip'));
    tools.append(form);
    field.focus();
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (save.disabled || !field.value.trim()) return;
      save.disabled = true;
      if (await mutate('edit', { id: message.id, text: field.value.trim() })) form.remove();
      save.disabled = false;
    });
  }

  function atBottom() {
    return ui.messages.scrollHeight - ui.messages.clientHeight - ui.messages.scrollTop < 36;
  }

  function renderList(data, reset) {
    const items = data.messages || [];
    const previous = visibleMessages.length;
    const nearBottom = atBottom();
    if (readMarker === null && data.rooms) readMarker = (app.room(room) || {}).lastReadId || 0;
    const nextSignature = JSON.stringify([items, data.pin, writable(), app.user()?.role, app.lang()]);
    latest = data;
    if (nextSignature === signature) {
      renderControls();
      return;
    }
    signature = nextSignature;
    visibleMessages = items;
    const list = document.createDocumentFragment();
    const scrollTop = ui.messages.scrollTop;
    const marker = readMarker === null ? -1 : items.findIndex(message => message.id > readMarker && !message.mine);
    let lastDate = '';
    if (!items.length) list.append(node('p', 'sub', app.t('empty_chat')));
    for (const [index, message] of items.entries()) {
      const key = slugDate(message.createdAt);
      if (key !== lastDate) {
        list.append(node('div', 'sub', formatDate(message.createdAt, app.lang(), { dateStyle: 'medium', timeZone: 'Asia/Baku' })));
        lastDate = key;
      }
      if (!thread && !day && !stack.length && index === marker) list.append(node('div', 'rbar', app.t('unread_here')));
      list.append(renderMessage(message, previous > 0 && message.id > lastSeen && !reset));
    }
    ui.messages.replaceChildren(list);
    ui.messages.scrollTop = !stack.length && !day && (reset || nearBottom) ? ui.messages.scrollHeight : reset ? 0 : scrollTop;
    if (focusMessageId && reset) {
      const anchor = ui.messages.querySelector('[data-id="' + focusMessageId + '"]');
      anchor?.scrollIntoView({ block: 'nearest' });
    }
    lastSeen = items.at(-1)?.id || 0;
    renderControls();
    markRead(false);
  }

  async function markRead(force) {
    if (!active || thread || day || focusMessageId || stack.length || document.visibilityState !== 'visible' ||
        !ui.messages.getClientRects().length || (!force && !atBottom())) return;
    const id = visibleMessages.at(-1)?.id;
    const current = app.room(room);
    if (!id || id <= lastMarked || id <= (current?.lastReadId || 0)) return;
    const previous = lastMarked;
    lastMarked = id;
    const selected = room;
    try {
      await api('read', { body: { lang: room.lang, room: room.room, id } });
      app.marked(selected, id);
    } catch (error) {
      if (active && room === selected && lastMarked === id) lastMarked = previous;
      if (force) showError(error);
    }
  }

  function showError(error) {
    if (app.authError(error)) return;
    messageStatus.textContent = errorText(app.lang(), error.code);
    messageStatus.hidden = false;
  }

  async function refresh() {
    if (!active) return;
    if (running) {
      queued = true;
      return;
    }
    running = true;
    const expected = version;
    const params = { lang: room.lang, room: room.room, thread, day, before: stack.at(-1) ?? (focusMessageId ? focusMessageId + 1 : undefined) };
    const normal = !thread && !day && !stack.length && !focusMessageId;
    try {
      const data = await api(normal ? 'snapshot' : 'history', { params });
      if (!active || expected !== version) return;
      if (data.rooms) app.snapshot(data);
      renderList(data, signature === undefined);
    } catch (error) {
      if (active && expected === version) {
        if (thread && error.status === 404) {
          thread = null;
          change();
        } else showError(error);
      }
    } finally {
      running = false;
      if (queued) {
        queued = false;
        refresh();
      }
    }
  }

  function change() {
    ++version;
    messageTools.reset();
    signature = undefined;
    lastSeen = 0;
    clearReply();
    refresh();
  }

  async function mutate(route, body) {
    const oldVersion = version;
    messageStatus.textContent = '';
    messageStatus.hidden = true;
    try {
      await api(route, { body });
      if (oldVersion === version) refresh();
      return true;
    } catch (error) {
      if (oldVersion === version) showError(error);
      return false;
    }
  }

  async function send() {
    const value = ui.input.value.trim();
    if (busy || !active || !writable() || !value) return;
    const content = { lang: room.lang, room: room.room, threadRoot: thread, replyTo: reply?.id || null, text: value };
    const key = JSON.stringify(content);
    if (attempt?.key !== key) attempt = { key, id: crypto.randomUUID() };
    const sending = attempt;
    const oldVersion = version;
    const source = ui.input.value;
    busy = true;
    renderControls();
    const ok = await mutate('messages', { ...content, clientId: sending.id });
    if (ok && oldVersion === version) {
      writing.clearRoom(source);
      if ((reply?.id || null) === content.replyTo) clearReply();
      attempt = null;
    }
    busy = false;
    renderControls();
  }

  function select(next) {
    const isSame = active && room && chatKey(room) === chatKey(next);
    if (isSame) return;
    stop();
    active = true;
    room = next;
    readMarker = null;
    lastMarked = 0;
    writing.switchRoom(next, app.user()?.id);
    date.value = '';
    link = 'fallback';
    if (app.live()) stopSocket = realtime(room, refresh, state => {
      link = state;
      renderControls();
    });
    change();
    renderControls();
  }

  function stop() {
    active = false;
    ++version;
    stopSocket?.();
    stopSocket = undefined;
    visibleMessages = [];
    thread = null;
    focusMessageId = null;
    day = '';
    stack = [];
    latest = undefined;
    link = '';
    attempt = null;
    writing.stop();
    messageTools.reset();
    ui.messages.replaceChildren();
    messageStatus.textContent = '';
    messageStatus.hidden = true;
    nav.hidden = true;
    pin.hidden = true;
    ui.toolsTrigger.setAttribute('aria-expanded', 'false');
    clearReply();
  }

  function openThread(id) {
    thread = id;
    day = '';
    focusMessageId = null;
    date.value = '';
    stack = [];
    change();
  }

  function mention(name) {
    if (!active || !writable()) return;
    ui.input.value += (ui.input.value && !/\s$/.test(ui.input.value) ? ' ' : '') + '@' + name + ' ';
    writing.update();
    ui.input.focus();
  }

  function reveal(id, threadRoot) {
    if (!Number.isSafeInteger(id) || id < 1 || !active) return;
    day = '';
    date.value = '';
    thread = threadRoot || null;
    focusMessageId = id;
    stack = [];
    change();
  }

  return { select, stop, refresh, openThread, mention, reveal };
}

export function previewMessages(messages, lang) {
  const list = node('div', 'post');
  for (const message of messages) {
    const entry = node('div', 'msg');
    const body = node('div', 'bd');
    const meta = node('div', 'mt');
    meta.append(node('b', '', message.author), node('span', '', formatDate(message.createdAt, lang, { timeStyle: 'short' })));
    body.append(meta, node('div', 'tx', message.text));
    entry.append(body);
    list.append(entry);
  }
  return list;
}
