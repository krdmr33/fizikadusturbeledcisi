import { api } from './comm-api.js';
import { button, formatDate, input, node } from './comm-dom.js';
import { roomName } from './comm-rooms.js';
import { errorText } from './comm-text.js';

const locales = ['az', 'en', 'ru', 'tr', 'fr'];
const labels = {
  copy: ['Kopyala', 'Copy', 'Копировать', 'Kopyala', 'Copier'],
  copied: ['Kopyalandı.', 'Copied.', 'Скопировано.', 'Kopyalandı.', 'Copié.'],
  copy_failed: ['Kopyalama alınmadı.', 'Could not copy.', 'Не удалось скопировать.', 'Kopyalanamadı.', 'Impossible de copier.'],
  select: ['Mesajları seç', 'Select messages', 'Выбрать сообщения', 'Mesajları seç', 'Sélectionner les messages'],
  selected: ['Seçilənlər', 'Selected', 'Выбрано', 'Seçilenler', 'Sélection'],
  save_message: ['Mesajı saxla', 'Save message', 'Сохранить сообщение', 'Mesajı kaydet', 'Enregistrer le message'],
  save_selected: ['Seçilənləri saxla', 'Save selected', 'Сохранить выбранное', 'Seçilenleri kaydet', 'Enregistrer la sélection'],
  saved: ['Saxlanıldı.', 'Saved.', 'Сохранено.', 'Kaydedildi.', 'Enregistré.'],
  saved_messages: ['Saxlanılmış mesajlar', 'Saved messages', 'Сохранённые сообщения', 'Kaydedilen mesajlar', 'Messages enregistrés'],
  saved_empty: ['Burada saxlanılmış mesaj yoxdur.', 'No saved messages here.', 'Здесь нет сохранённых сообщений.', 'Burada kayıtlı mesaj yok.', 'Aucun message enregistré ici.'],
  remove_saved: ['Saxlanılanlardan çıxar', 'Remove from saved', 'Убрать из сохранённых', 'Kaydedilenlerden kaldır', 'Retirer des messages enregistrés'],
  all_folders: ['Bütün qovluqlar', 'All folders', 'Все папки', 'Tüm klasörler', 'Tous les dossiers'],
  no_folder: ['Qovluqsuz', 'No folder', 'Без папки', 'Klasörsüz', 'Sans dossier'],
  reminder: ['Xatırlatma', 'Reminder', 'Напоминание', 'Hatırlatma', 'Rappel'],
  reminder_due: ['Xatırlatma vaxtıdır', 'Reminder due', 'Время напоминания', 'Hatırlatma zamanı', 'Rappel arrivé à échéance'],
  open_message: ['Mesajı aç', 'Open message', 'Открыть сообщение', 'Mesajı aç', 'Ouvrir le message'],
  message_actions: ['Mesaj əməliyyatları', 'Message actions', 'Действия с сообщением', 'Mesaj işlemleri', 'Actions du message'],
  forward: ['Yönləndir', 'Forward', 'Переслать', 'İlet', 'Transférer'],
  forward_to: ['Otağa yönləndir', 'Forward to room', 'Переслать в комнату', 'Odaya ilet', 'Transférer vers un salon'],
  forward_limit: ['Yalnız öz mesajlarınızı yönləndirə bilərsiniz, ən çox 5 mesaj.', 'You can forward up to five of your own messages.', 'Можно переслать до пяти своих сообщений.', 'Kendi mesajlarınızdan en fazla beşini iletebilirsiniz.', 'Vous pouvez transférer jusqu’à cinq de vos propres messages.'],
  forwarded: ['Yönləndirildi.', 'Forwarded.', 'Переслано.', 'İletildi.', 'Transféré.'],
  no_forward_rooms: ['Yönləndirmə üçün açıq otaq yoxdur.', 'No rooms are available for forwarding.', 'Нет комнат для пересылки.', 'Mesaj iletilebilecek oda yok.', 'Aucun salon disponible pour le transfert.']
};

export function messageToolText(lang, key) {
  return labels[key]?.[locales.indexOf(lang)] || labels[key]?.[1];
}

const inlineTags = { '***': 'strong', '**': 'strong', '*': 'em', _: 'em', '~~': 's' };

function isEscaped(text, index) {
  let escapes = 0;
  while (index > 0 && text[--index] === '\\') escapes++;
  return escapes % 2 === 1;
}

function endMarker(text, marker, from) {
  let end = text.indexOf(marker, from);
  while (end !== -1) {
    const touchesDouble = marker === '*' && (text[end - 1] === '*' || text[end + 1] === '*');
    const withinWord = marker === '_' && /[\p{L}\p{N}_]/u.test(text[end + 1] || '');
    if (end > from && /\S/.test(text[end - 1]) && !touchesDouble && !withinWord && !isEscaped(text, end)) return end;
    end = text.indexOf(marker, end + marker.length);
  }
  return -1;
}

function appendInline(parent, text, depth = 0) {
  if (depth === 5) {
    parent.append(text);
    return;
  }
  const tokens = /\\([\\*_~>])|(\*\*\*|\*\*|~~|\*|_)/g;
  let kept = '', start = 0, match;
  while ((match = tokens.exec(text))) {
    kept += text.slice(start, match.index);
    const [, literal, marker] = match;
    start = tokens.lastIndex;
    if (literal) {
      kept += literal;
      continue;
    }
    const withinWord = marker === '_' && /[\p{L}\p{N}_]/u.test(text[match.index - 1] || '');
    const end = !withinWord && /\S/.test(text[start] || '') ? endMarker(text, marker, start) : -1;
    if (end === -1) {
      kept += marker;
      continue;
    }
    if (kept) parent.append(kept);
    kept = '';
    const formatted = node(inlineTags[marker]);
    const content = marker === '***' ? node('em') : formatted;
    appendInline(content, text.slice(start, end), depth + 1);
    if (content !== formatted) formatted.append(content);
    parent.append(formatted);
    start = tokens.lastIndex = end + marker.length;
  }
  kept += text.slice(start);
  if (kept) parent.append(kept);
}

export function renderRichText(text) {
  const fragment = document.createDocumentFragment();
  let quote;
  for (const [index, line] of String(text ?? '').split(/\r?\n/).entries()) {
    const prefix = line.match(/^>(?:[ \t]|$)/);
    if (index) (prefix && quote ? quote : fragment).append('\n');
    if (prefix) {
      if (!quote) {
        quote = node('blockquote', 'quote');
        fragment.append(quote);
      }
      appendInline(quote, line.slice(prefix[0].length));
    } else {
      quote = undefined;
      appendInline(fragment, line);
    }
  }
  return fragment;
}

function chip(label, work) {
  const control = button(label, work, 'chip');
  control.style.color = 'var(--tx)';
  return control;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const previous = document.activeElement;
    const field = node('textarea');
    field.readOnly = true;
    field.value = text;
    Object.assign(field.style, { position: 'fixed', top: '0', left: '0', opacity: '0' });
    document.body.append(field);
    field.select();
    try { return document.execCommand('copy'); }
    catch { return false; }
    finally {
      field.remove();
      previous?.focus({ preventScroll: true });
    }
  }
}

function option(select, value, label) {
  const item = node('option', '', label);
  item.value = value;
  select.append(item);
}

export function createMessageTools({ app, ui, getRoom, getMessages, refresh, onError, reply }) {
  const words = key => messageToolText(app.lang(), key);
  const bar = node('div', 'rbar');
  const controls = node('div', 'rx');
  const count = node('span');
  count.setAttribute('aria-live', 'polite');
  const picker = node('div', 'rx');
  const status = node('div', 'sub');
  status.setAttribute('role', 'status');
  bar.hidden = picker.hidden = status.hidden = true;
  bar.style.flexWrap = 'wrap';
  picker.style.flexBasis = '100%';
  bar.append(count, controls, picker);
  ui.messages.before(bar, status);

  const selected = new Set();
  const records = new WeakMap();
  let selecting = false, busy = false, version = 0, pickerVersion = 0, forwardAttempt, noticeTimer, updatePending;
  let press, suppressed;
  const copy = chip('', () => copyMessages(current()));
  const save = chip('', () => saveMessages(current()));
  const forward = chip('', () => showForward(current()));
  const cancel = chip('', clearSelection);
  controls.append(copy, save, forward, cancel);

  function notice(text) {
    clearTimeout(noticeTimer);
    status.hidden = false;
    status.textContent = text;
    noticeTimer = setTimeout(() => {
      status.hidden = true;
      status.textContent = '';
    }, 4000);
  }

  function current() {
    const messages = (getMessages() || []).filter(message => selected.has(message.id));
    const visible = new Set(messages.map(message => message.id));
    for (const id of selected) {
      if (!visible.has(id)) selected.delete(id);
    }
    return messages;
  }

  function canForward(message) {
    const entry = [...ui.messages.querySelectorAll('.msg')].find(element => records.get(element)?.message.id === message.id);
    return message.mine && !!records.get(entry)?.canForward;
  }

  function update() {
    const messages = current();
    bar.hidden = !selecting;
    count.textContent = words('selected') + ' · ' + messages.length;
    copy.textContent = words('copy');
    save.textContent = words('save_selected');
    forward.textContent = words('forward');
    cancel.textContent = app.t('cancel');
    copy.disabled = save.disabled = busy || !messages.length;
    forward.disabled = busy || !messages.length || messages.length > 5 || !messages.every(canForward);
    forward.title = forward.disabled && messages.length ? words('forward_limit') : '';
    for (const element of ui.messages.querySelectorAll('.msg')) {
      const record = records.get(element);
      if (!record) continue;
      record.checkbox.hidden = !selecting;
      record.checkbox.disabled = busy;
      record.checkbox.checked = selected.has(record.message.id);
    }
  }

  function hidePicker() {
    ++pickerVersion;
    picker.hidden = true;
    picker.replaceChildren();
  }

  function clearSelection() {
    selected.clear();
    selecting = false;
    hidePicker();
    update();
  }

  function select(message) {
    if (busy) return;
    selecting = true;
    selected.add(message.id);
    hidePicker();
    update();
  }

  async function copyMessages(messages) {
    if (!messages.length) return;
    const expected = version;
    const text = messages.map(message => renderRichText(message.text).textContent).join('\n');
    const copied = await copyText(text);
    if (expected === version) notice(words(copied ? 'copied' : 'copy_failed'));
  }

  async function saveMessages(messages) {
    if (busy || !messages.length) return;
    const expected = version;
    busy = true;
    update();
    try {
      for (const { id } of messages) {
        if (expected !== version) return;
        await api('saved', { body: { id, active: true } });
      }
      if (expected === version) notice(words('saved'));
    } catch (error) {
      if (expected === version) onError(error);
    } finally {
      if (expected === version) {
        busy = false;
        update();
      }
    }
  }

  async function showForward(messages) {
    if (busy || !messages.length || messages.length > 5 || !messages.every(canForward)) return;
    const expected = version;
    const request = ++pickerVersion;
    const ids = messages.map(message => message.id);
    picker.hidden = false;
    picker.replaceChildren(node('span', 'sub', app.t('waiting')));
    try {
      const { rooms, labels: roomLabels = {} } = await api('rooms');
      if (expected !== version || request !== pickerVersion) return;
      const founder = app.user()?.role === 'founder';
      const targets = rooms.filter(room => !room.locked && !room.archived && (founder || room.room !== 'ann' && !room.slow_seconds));
      if (!targets.length) {
        picker.replaceChildren(node('span', 'sub', words('no_forward_rooms')));
        return;
      }
      const field = node('select');
      field.setAttribute('aria-label', words('forward_to'));
      option(field, '', words('forward_to'));
      const source = getRoom();
      targets.sort((a, b) => Number(b.lang === source?.lang) - Number(a.lang === source?.lang));
      for (const [index, room] of targets.entries()) {
        option(field, String(index), room.lang.toUpperCase() + ' · #' + roomName(room, roomLabels));
      }
      const submit = chip(words('forward'), async () => {
        if (busy || !field.value || expected !== version || request !== pickerVersion) return;
        const target = targets[Number(field.value)];
        const key = JSON.stringify([target.lang, target.room, ids]);
        if (forwardAttempt?.key !== key) forwardAttempt = { key, id: crypto.randomUUID() };
        busy = field.disabled = submit.disabled = true;
        update();
        try {
          await api('forward', { body: { lang: target.lang, room: target.room, ids, clientId: forwardAttempt.id } });
          if (expected === version) {
            forwardAttempt = undefined;
            notice(words('forwarded'));
            clearSelection();
            refresh();
          }
        } catch (error) {
          if (expected === version) onError(error);
        } finally {
          if (expected === version) {
            busy = field.disabled = false;
            submit.disabled = !field.value;
            update();
          }
        }
      });
      submit.disabled = true;
      field.addEventListener('change', () => { submit.disabled = !field.value; });
      picker.replaceChildren(field, submit);
      field.focus({ preventScroll: true });
    } catch (error) {
      if (expected === version && request === pickerVersion) {
        hidePicker();
        onError(error);
      }
    }
  }

  function decorate(element, message, { details, actions, canReply = false, canForward: mayForward = false } = {}) {
    const body = element.querySelector('.bd') || element;
    const menu = details || node('details');
    const summary = menu.querySelector('summary') || node('summary', 'sub', '⋯');
    const entries = actions || node('div', 'rx');
    summary.setAttribute('aria-label', words('message_actions'));
    if (!summary.parentNode) menu.append(summary);
    if (!entries.parentNode) menu.append(entries);
    if (!menu.parentNode) body.append(menu);
    if (canReply) entries.append(chip(app.t('reply'), () => {
      menu.open = false;
      reply(message);
    }));
    entries.append(
      chip(words('copy'), () => copyMessages([message])),
      chip(words('save_message'), () => saveMessages([message])),
      chip(words('select'), () => {
        menu.open = false;
        select(message);
      })
    );
    if (mayForward && message.mine) {
      entries.append(chip(words('forward'), () => {
        if (busy) return;
        menu.open = false;
        clearSelection();
        select(message);
        showForward([message]);
      }));
    }

    const checkbox = input(words('select') + ' · ' + message.author, 'checkbox');
    checkbox.hidden = !selecting;
    checkbox.checked = selected.has(message.id);
    checkbox.style.alignSelf = 'center';
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) selected.add(message.id);
      else selected.delete(message.id);
      hidePicker();
      update();
    });
    element.prepend(checkbox);
    records.set(element, { message, menu, summary, checkbox, canForward: mayForward });
    if (!updatePending) {
      updatePending = true;
      queueMicrotask(() => {
        updatePending = false;
        update();
      });
    }
  }

  function recordAt(target) {
    if (target.closest('button,summary,input,textarea,select,a,[role="button"]')) return;
    const element = target.closest('.msg');
    return element && records.has(element) ? element : undefined;
  }

  function openMenu(element, focus) {
    const record = records.get(element);
    if (!record || !ui.messages.contains(element)) return;
    record.menu.open = true;
    if (focus) record.summary.focus({ preventScroll: true });
  }

  function stopPress() {
    clearTimeout(press?.timer);
    press = undefined;
  }

  ui.messages.addEventListener('contextmenu', event => {
    const target = recordAt(event.target);
    if (!target) return;
    event.preventDefault();
    stopPress();
    openMenu(target, event.pointerType !== 'touch');
  });
  ui.messages.addEventListener('pointerdown', event => {
    stopPress();
    suppressed = undefined;
    const target = recordAt(event.target);
    if (!target || event.pointerType !== 'touch' && event.pointerType !== 'pen' || !event.isPrimary) return;
    press = { id: event.pointerId, x: event.clientX, y: event.clientY, timer: setTimeout(() => {
      openMenu(target, false);
      suppressed = { target, until: performance.now() + 700 };
      stopPress();
    }, 520) };
  });
  ui.messages.addEventListener('pointermove', event => {
    if (press?.id === event.pointerId && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 10) stopPress();
  });
  for (const event of ['pointerup', 'pointercancel', 'scroll']) ui.messages.addEventListener(event, stopPress);
  ui.messages.addEventListener('click', event => {
    if (!suppressed || performance.now() > suppressed.until || !suppressed.target.contains(event.target)) return;
    suppressed = undefined;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  ui.messages.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const element = event.target.closest('.msg');
    const record = records.get(element);
    if (record?.menu.open) {
      record.menu.open = false;
      record.summary.focus({ preventScroll: true });
    }
  });

  function reset() {
    ++version;
    busy = false;
    forwardAttempt = undefined;
    stopPress();
    suppressed = undefined;
    clearTimeout(noticeTimer);
    status.hidden = true;
    status.textContent = '';
    clearSelection();
  }

  return { decorate, reset, notice, update };
}

function dateFieldValue(time) {
  if (!time) return '';
  const local = new Date(time);
  return new Date(time - local.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export async function savedMessagesPanel({ t, lang, openMessage, onError }) {
  const words = key => messageToolText(lang, key);
  const response = await api('saved');
  let items = response.items || [];
  let filter = undefined;
  const card = node('section', 'post');
  const folders = node('select');
  folders.setAttribute('aria-label', t('folder'));
  const list = node('div');
  const status = node('p', 'sub');
  status.setAttribute('role', 'status');
  status.hidden = true;
  card.append(folders, status, list);

  function filters() {
    const names = [...new Set(items.map(item => item.folder || ''))].sort((a, b) => a.localeCompare(b, lang));
    if (!names.includes(filter)) filter = undefined;
    folders.replaceChildren();
    option(folders, 'all', words('all_folders'));
    for (const name of names) option(folders, 'folder:' + name, name || words('no_folder'));
    folders.value = filter === undefined ? 'all' : 'folder:' + filter;
    folders.hidden = !names.length;
  }

  function render() {
    list.replaceChildren();
    const visible = filter === undefined ? items : items.filter(item => (item.folder || '') === filter);
    if (!visible.length) list.append(node('p', 'sub', words('saved_empty')));
    for (const item of visible) list.append(entry(item));
  }

  function entry(item) {
    const section = node('article', 'post');
    const stamp = formatDate(item.createdAt, lang, { dateStyle: 'medium', timeStyle: 'short' });
    const heading = node('div', 'mt');
    heading.append(node('b', '', item.author), node('span', '', item.lang.toUpperCase() + ' · #' + item.room + ' · ' + stamp));
    const text = node('div', 'tx');
    text.append(renderRichText(item.text));
    const actions = node('div', 'rx');
    const open = chip(words('open_message'), () => openMessage(item));
    const remove = chip(words('remove_saved'), () => save({ active: false }));
    actions.append(open, remove);
    const settings = node('details');
    const summary = node('summary', 'sub', t('folder') + ' · ' + words('reminder'));
    const form = node('form');
    const fields = node('div', 'rx');
    const folder = input(t('folder'));
    folder.value = item.folder || '';
    folder.maxLength = 40;
    const when = input(words('reminder'), 'datetime-local');
    when.value = dateFieldValue(item.remindAt);
    when.max = dateFieldValue(Date.now() + 365 * 86_400_000);
    const submit = node('button', 'btn', t('save'));
    submit.type = 'submit';
    fields.append(folder, when, submit);
    form.append(fields);
    settings.append(summary, form);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const remindAt = when.value
        ? (when.value === dateFieldValue(item.remindAt) ? item.remindAt : Date.parse(when.value))
        : 0;
      save({ active: true, folder: folder.value.trim(), remindAt });
    });
    section.append(heading, text);
    if (item.folder) section.append(node('div', 'sub', t('folder') + ' · ' + item.folder));
    if (item.remindAt) {
      const label = words(item.remindAt <= Date.now() ? 'reminder_due' : 'reminder');
      section.append(node('div', 'sub', label + ' · ' + formatDate(item.remindAt, lang, { dateStyle: 'medium', timeStyle: 'short' })));
    }
    section.append(actions, settings);
    return section;

    async function save(values) {
      if (submit.disabled) return;
      remove.disabled = submit.disabled = true;
      status.hidden = true;
      try {
        await api('saved', { body: { id: item.id, ...values } });
        if (values.active) {
          item.folder = values.folder;
          item.remindAt = values.remindAt;
          status.textContent = words('saved');
          status.hidden = false;
        } else {
          items = items.filter(saved => saved.id !== item.id);
        }
        filters();
        if (!values.active || (filter !== undefined && (item.folder || '') !== filter)) render();
        else section.replaceWith(entry(item));
      } catch (error) {
        if (!onError?.(error)) {
          status.textContent = errorText(lang, error.code);
          status.hidden = false;
        }
      } finally {
        remove.disabled = submit.disabled = false;
      }
    }
  }

  folders.addEventListener('change', () => {
    filter = folders.value === 'all' ? undefined : folders.value.slice(7);
    render();
  });
  filters();
  render();
  return card;
}
