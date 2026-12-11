import { api } from './comm-api.js';
import { button, formatDate, input, node } from './comm-dom.js';
import { errorText } from './comm-text.js';

export function section(title) {
  const card = node('section', 'post');
  card.append(node('h3', 'tx', title));
  return card;
}

export function field(label, type, maxLength, value = '') {
  const control = type === 'textarea' ? node('textarea') : input(label, type);
  control.setAttribute('aria-label', label);
  control.value = value;
  if (maxLength) control.maxLength = maxLength;
  const row = node('label', 'cin');
  row.append(node('span', 'sub', label), control);
  return { row, control };
}

export function selectField(label, options) {
  const control = node('select', 'chip');
  control.setAttribute('aria-label', label);
  for (const [key, name] of options) {
    const option = node('option', '', name);
    option.value = key;
    control.append(option);
  }
  return control;
}

export function action(label, host, { lang, onError, current }, work) {
  const status = node('p', 'sub');
  status.hidden = true;
  status.setAttribute('role', 'alert');
  const control = button(label, async () => {
    if (!current()) return;
    control.disabled = true;
    status.hidden = true;
    try {
      await work();
    } catch (error) {
      if (current() && !onError(error)) {
        status.textContent = errorText(lang, error.code);
        status.hidden = false;
      }
    } finally {
      control.disabled = false;
    }
  }, 'chip');
  host.append(control, status);
  return control;
}

export function dateTime(value, lang) {
  return formatDate(value, lang, { dateStyle: 'medium', timeStyle: 'short' });
}

function dateInput(time) {
  if (!time) return '';
  const date = new Date(time);
  return new Date(time - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function required(...fields) {
  for (const { control } of fields) {
    if (!control.value.trim()) {
      control.required = true;
      control.reportValidity();
      return false;
    }
  }
  return true;
}

export async function notesPanel(context, reload, reminders) {
  const { t, lang, current } = context;
  const { notes } = await api('social/notes');
  const box = node('div');
  const update = async body => {
    await api('social/notes', { body: { ...body, lang } });
    if (!current()) return;
    reminders();
    reload();
  };
  for (const note of [null, ...notes]) {
    const card = section(note ? note.folder || t('personal_notes') : t('new_note'));
    const body = field(t('note_text'), 'textarea', 1500, note?.text);
    const folder = field(t('folder'), 'text', 40, note?.folder);
    const reminder = field(t('reminder'), 'datetime-local', null, dateInput(note?.remind_at));
    card.append(body.row, folder.row, reminder.row);
    action(t('save'), card, context, () => {
      if (!required(body) || !reminder.control.reportValidity()) return;
      return update({
        id: note?.id, text: body.control.value.trim(), folder: folder.control.value.trim(),
        remindAt: reminder.control.value
          ? new Date(reminder.control.value).getTime() : 0
      });
    });
    if (note) action(t('delete'), card, context, () => {
      if (confirm(t('confirm_delete'))) return update({ id: note.id, action: 'delete' });
    });
    box.append(card);
  }
  return box;
}

export async function eventsPanel(context, reload, staff) {
  const { t, lang, current } = context;
  const { events } = await api('social/events', { params: { lang } });
  const box = node('div');
  const mutate = async body => {
    await api('social/events', { body: { ...body, lang } });
    if (current()) reload();
  };
  if (staff) {
    const card = section(t('create_event'));
    const title = field(t('post_title'), 'text', 120);
    const description = field(t('post_body'), 'textarea', 700);
    const starts = field(t('event_start'), 'datetime-local');
    card.append(title.row, description.row, starts.row);
    action(t('publish'), card, context, () => {
      if (!required(title, description, starts)) return;
      return mutate({
        title: title.control.value.trim(), description: description.control.value.trim(),
        startsAt: new Date(starts.control.value).getTime()
      });
    });
    box.append(card);
  }
  const calendar = section(t('calendar'));
  const monthFormat = new Intl.DateTimeFormat(lang, { year: 'numeric', month: 'long' });
  const monthKey = date => date.getFullYear() + '-' + date.getMonth();
  const now = new Date();
  const eventMonths = new Map([[monthKey(now), now]]);
  for (const event of events) {
    const date = new Date(event.starts_at);
    eventMonths.set(monthKey(date), date);
  }
  const month = selectField(t('calendar'), [
    ['all', t('all')], ...[...eventMonths].map(([key, date]) => [key, monthFormat.format(date)])
  ]);
  calendar.append(month);
  const agenda = node('div');
  calendar.append(agenda);
  box.append(calendar);
  function render() {
    const visible = events.filter(event => month.value === 'all' || month.value === monthKey(new Date(event.starts_at)));
    agenda.replaceChildren();
    if (!visible.length) agenda.append(node('p', 'sub', t('no_results')));
    for (const event of visible) {
      const item = section(event.title);
      item.append(node('time', 'sub', dateTime(event.starts_at, lang)), node('p', 'tx', event.description));
      if (event.starts_at > Date.now()) action(t(event.mine ? 'leave_event' : 'join_event'), item, context,
        () => mutate({ action: 'rsvp', id: event.id, active: !event.mine }));
      agenda.append(item);
    }
  }
  month.addEventListener('change', render);
  render();
  return box;
}

export async function feedbackPanel(context, reload) {
  const { t, lang, current } = context;
  const { items } = await api('social/feedback');
  const box = node('div');
  const card = section(t('feedback_appeals'));
  const kind = selectField(t('feedback_appeals'), [['feedback', t('feedback')], ['appeal', t('appeal')]]);
  const message = field(t('message'), 'textarea', 700);
  card.append(kind, message.row);
  action(t('send'), card, context, async () => {
    if (!required(message)) return;
    await api('social/feedback', { body: { kind: kind.value, text: message.control.value.trim(), lang } });
    if (current()) reload();
  });
  box.append(card);
  for (const item of items) {
    const request = section(t(item.kind));
    request.append(node('p', 'sub', t(item.status) + ' · ' + dateTime(item.created_at, lang)), node('p', 'tx', item.text));
    box.append(request);
  }
  return box;
}
