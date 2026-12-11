import { api } from './comm-api.js';
import { button, node } from './comm-dom.js';
import { fromStorage, intoStorage } from './comm-rooms.js';

const defaults = { sound: false, quiet: false, from: '22:00', to: '08:00', muted: [] };
const tag = room => room.lang + '/' + room.room;
const minutes = text => Number(text.slice(0,2)) * 60 + Number(text.slice(3));

export function quietNow(values, now = new Date()) {
  if (!values.quiet || values.from === values.to) return false;
  const here = now.getHours() * 60 + now.getMinutes();
  const start = minutes(values.from);
  const end = minutes(values.to);
  return start < end ? here >= start && here < end : here >= start || here < end;
}

export function notificationControls({ t, remind, onError }) {
  let state = { ...defaults }, key, lastInbox = null, seenReminders = {};
  let reminders = [], noteReminders = [], audio, busyInbox = false, queuedInbox = null, cycle = 0;
  const muted = room => state.muted.includes(tag(room));

  function record(changes) {
    state = { ...state, ...changes };
    if (key) intoStorage(key, state);
  }

  function chime() {
    if (!state.sound || quietNow(state) || audio?.state !== 'running') return;
    const now = audio.currentTime;
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    tone.frequency.setValueAtTime(660, now);
    tone.frequency.setValueAtTime(820, now + 0.08);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    tone.connect(gain).connect(audio.destination);
    tone.start(now);
    tone.stop(now + 0.23);
  }

  async function prepareSound(test = false) {
    if (!state.sound || !globalThis.AudioContext) return;
    try {
      audio ||= new AudioContext();
      if (audio.state !== 'running') await audio.resume();
      if (test) chime();
    } catch {}
  }

  async function inbox(latest) {
    if (!key || !Number.isInteger(latest)) return;
    if (lastInbox === null) {
      lastInbox = latest;
      return;
    }
    if (latest <= lastInbox) return;
    if (busyInbox) {
      queuedInbox = Math.max(queuedInbox || 0, latest);
      return;
    }
    if (!state.sound || quietNow(state)) {
      lastInbox = latest;
      return;
    }
    busyInbox = true;
    const scope = cycle;
    try {
      const { items } = await api('inbox');
      if (scope !== cycle) return;
      if (items.some(item => !item.seen && item.id > lastInbox && !muted(item))) chime();
      lastInbox = Math.max(latest, ...items.map(item => item.id));
    } catch (error) {
      if (scope === cycle) onError(error);
    } finally {
      if (scope === cycle) {
        busyInbox = false;
        const pending = queuedInbox;
        queuedInbox = null;
        if (pending) inbox(pending);
      }
    }
  }

  async function loadReminders() {
    if (!key) return;
    const scope = cycle;
    const sources = await Promise.allSettled([api('saved'), api('social/notes')]);
    if (scope !== cycle) return;
    const [saved, notes] = sources;
    if (saved.status === 'fulfilled') reminders = saved.value.items.filter(item => item.remindAt > 0);
    if (notes.status === 'fulfilled') {
      noteReminders = notes.value.notes.filter(note => note.remind_at > 0)
        .map(note => ({ id: 'note:' + note.id, remindAt: note.remind_at, note: true }));
    }
    for (const result of sources) if (result.status === 'rejected') onError(result.reason);
    if (scope === cycle) checkReminders();
  }

  function checkReminders() {
    if (!key || quietNow(state) || document.visibilityState !== 'visible') return;
    const due = [...reminders, ...noteReminders]
      .filter(item => item.remindAt <= Date.now() && !seenReminders[item.id + ':' + item.remindAt]);
    if (!due.length) return;
    for (const item of due) seenReminders[item.id + ':' + item.remindAt] = 1;
    intoStorage(key + ':delivered', seenReminders);
    remind(due);
    chime();
  }

  function panel(room) {
    const card = node('section', 'post');
    const row = (label, field) => {
      const item = node('label', 'mem');
      field.setAttribute('aria-label', label);
      item.append(label, field);
      return item;
    };
    const check = (name, field, update) => {
      const element = node('input');
      element.type = 'checkbox';
      element.checked = state[field];
      element.addEventListener('change', () => {
        record({ [field]: element.checked });
        update?.(element.checked);
      });
      return row(name, element);
    };
    const sound = check(t('sound'), 'sound', enabled => { if (enabled) prepareSound(true); });
    card.append(node('h3', '', t('inbox')), sound, check(t('quiet_hours'), 'quiet', checkReminders));
    for (const field of ['from', 'to']) {
      const element = node('input');
      element.type = 'time';
      element.value = state[field];
      element.addEventListener('change', () => { if (element.value) record({ [field]: element.value }); });
      card.append(row(t(field), element));
    }
    if (room) {
      card.append(button(t(muted(room) ? 'unmute_room' : 'mute_room'), event => {
        const rooms = new Set(state.muted);
        if (rooms.has(tag(room))) rooms.delete(tag(room));
        else rooms.add(tag(room));
        record({ muted: [...rooms] });
        event.currentTarget.textContent = t(muted(room) ? 'unmute_room' : 'mute_room');
      }, 'chip'));
    }
    return card;
  }

  setInterval(loadReminders, 45_000);
  setInterval(checkReminders, 8000);
  document.addEventListener('pointerdown', () => { if (audio?.state !== 'running') prepareSound(); }, { passive: true });
  return {
    setUser(id) {
      ++cycle;
      lastInbox = queuedInbox = null;
      busyInbox = false;
      reminders = [];
      noteReminders = [];
      key = id ? 'atlas-phase2-notify:' + id : null;
      state = { ...defaults, ...(key ? fromStorage(key, {}) : {}) };
      seenReminders = key ? fromStorage(key + ':delivered', {}) : {};
      if (key) loadReminders();
    },
    muted, inbox, panel, loadReminders
  };
}

export function presenceTracking() {
  let active, typing = false, typingEnd;
  let queue = Promise.resolve();
  function send(room, online, typing) {
    queue = queue.then(() => api('activity', {
      body: { lang: room.lang, room: room.room, online, typing }
    })).catch(() => {});
  }
  setInterval(() => { if (active) send(active, true, typing); }, 20_000);
  return {
    select(room) {
      if (active && room && tag(active) === tag(room)) return;
      clearTimeout(typingEnd);
      if (active) send(active, false, false);
      active = room;
      typing = false;
      if (active) send(active, true, false);
    },
    typed(room) {
      if (!active || tag(active) !== tag(room)) return;
      if (!typing) send(active, true, true);
      typing = true;
      clearTimeout(typingEnd);
      typingEnd = setTimeout(() => {
        typing = false;
        if (active) send(active, true, false);
      }, 4500);
    }
  };
}
