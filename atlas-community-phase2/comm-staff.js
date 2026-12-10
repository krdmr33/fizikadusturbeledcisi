import { api } from './comm-api.js';
import { node } from './comm-dom.js';
import { action, dateTime, field, section, selectField } from './comm-study.js';

export async function staffPanel(context, reload, actor) {
  const { t, lang } = context;
  const [staff, admin] = await Promise.all([api('staff'), api('social/admin')]);
  const { audit = [], events = [], users = [], ai } = staff;
  const founder = actor.role === 'founder';
  const panel = node('div');
  if (ai) {
    const service = section(t('server_moderation'));
    service.append(node('p', 'sub', t(ai.configured ? 'ai_configured' : 'ai_unavailable')));
    panel.append(service);
  }
  const log = section(t('moderation_log'));
  for (const entry of audit) {
    const row = node('div', 'cm');
    row.append(node('b', '', entry.display_name), node('span', 'tx', entry.action + ' · ' + entry.target),
      node('time', 'sub', dateTime(entry.created_at, lang)));
    log.append(row);
  }
  for (const event of events) {
    const row = node('div', 'cm');
    row.append(node('b', '', event.display_name), node('span', 'tx', [event.lang, event.room, event.category,
      event.level, event.rule, event.status].join(' · ')), node('time', 'sub', dateTime(event.created_at, lang)));
    log.append(row);
  }
  if (!audit.length && !events.length) log.append(node('p', 'sub', t('no_results')));
  panel.append(log);
  const commit = async (route, body) => {
    await api(route, { body });
    if (context.current()) reload();
  };
  const command = (host, label, route, body, verify = false) =>
    action(t(label), host, context, () => {
      const data = body();
      if (data && (!verify || confirm(t(label)))) return commit(route, data);
    });

  const queue = section(t('reports_queue'));
  for (const event of events.filter(item => item.status === 'pending')) {
    const row = node('div', 'cm');
    row.append(node('p', 'tx', [event.display_name, event.lang, event.room, event.rule].join(' · ')));
    command(row, 'dismiss', 'staff', () => ({ action: 'resolve', eventId: event.id, status: 'dismissed' }));
    command(row, 'staff_confirm', 'staff', () => ({ action: 'resolve', eventId: event.id, status: 'confirmed' }));
    if (event.message_id) command(row, 'remove_content', 'delete', () => ({ id: event.message_id }), true);
    queue.append(row);
  }
  for (const report of admin.reports || []) {
    const row = node('div', 'cm');
    row.append(node('p', 'tx', report.author + ' · #' + report.post_id +
      (report.comment_id ? ' / #' + report.comment_id : '')));
    for (const [decision, label] of [['dismiss', 'dismiss'], ['remove', 'remove_content']]) {
      command(row, label, 'social/admin', () => ({ action: 'report_resolve', id: report.id, decision }), decision === 'remove');
    }
    queue.append(row);
  }
  for (const request of admin.feedback || []) {
    const row = node('div', 'cm');
    row.append(node('p', 'sub', request.name + ' · ' + t(request.kind)), node('p', 'tx', request.text));
    command(row, 'close', 'social/admin', () => ({ action: 'feedback_resolve', id: request.id }));
    queue.append(row);
  }
  if (queue.children.length === 1) queue.append(node('p', 'sub', t('no_results')));
  panel.prepend(queue);

  const accounts = section(t('staff_accounts'));
  for (const user of users.filter(item => item.id !== actor.id)) {
    const row = node('div', 'cm');
    const duration = selectField(t('restrict_minutes'), [0, 10, 60, 1440].map(n => [n, String(n)]));
    row.append(node('p', 'tx', user.name + ' · ' + t(user.role) +
      (user.restrictedUntil > Date.now() ? ' · ' + dateTime(user.restrictedUntil, lang) : '')), duration);
    command(row, 'restrict_minutes', 'staff', () => ({ action: 'restrict', userId: user.id, minutes: Number(duration.value) }), true);
    command(row, user.banned ? 'unban' : 'ban', 'staff',
      () => ({ action: 'ban', userId: user.id, banned: !user.banned }), true);
    if (founder) {
      command(row, user.role === 'moderator' ? 'member' : 'moderator', 'staff',
        () => ({ action: 'role', userId: user.id, role: user.role === 'moderator' ? 'member' : 'moderator' }), true);
    }
    accounts.append(row);
  }
  panel.append(accounts);

  const rooms = section(t('staff_rooms'));
  for (const room of (admin.rooms || []).filter(item => item.lang === lang)) {
    const row = node('div', 'cm');
    const target = { lang, room: room.room };
    const slow = selectField(t('slow_mode_seconds'), [0, 5, 15, 30, 60, 120].map(n => [n, String(n)]));
    slow.value = String(room.slow_seconds);
    row.append(node('p', 'tx', '#' + (room.label || room.room)), slow);
    command(row, 'slow_mode_seconds', 'social/admin', () => ({ ...target, action: 'slow', seconds: Number(slow.value) }));
    if (founder) {
      command(row, room.locked ? 'room_unlock' : 'room_lock', 'staff',
        () => ({ ...target, action: 'room_lock', locked: !room.locked }), true);
      if (room.room !== 'ann' && room.room !== 'general') {
        command(row, room.archived ? 'restore' : 'archive', 'social/admin',
          () => ({ ...target, action: 'archive', active: !room.archived }), true);
      }
    }
    rooms.append(row);
  }
  if (founder) {
    const name = field(t('room_label'), 'text', 50);
    name.control.required = true;
    rooms.append(name.row);
    command(rooms, 'staff_create_room', 'social/admin', () => {
      if (name.control.value.trim()) return { action: 'room_create', lang, label: name.control.value.trim() };
      name.control.reportValidity();
    });
  }
  panel.append(rooms);
  if (!founder) return panel;

  const permissions = section(t('staff_permissions'));
  const grants = admin.permissions || [];
  for (const moderator of users.filter(item => item.role === 'moderator')) {
    const row = node('div', 'cm');
    row.append(node('p', 'tx', moderator.name));
    for (const permission of ['social', 'rooms', 'messages', 'accounts']) {
      const grant = grants.find(entry => entry.id === moderator.id && entry.permission === permission);
      const select = selectField(t('permission_' + permission), [['1', t('staff_allow')], ['0', t('staff_revoke')]]);
      select.value = grant?.allowed === 0 ? '0' : '1';
      const line = node('label', 'cin');
      line.append(node('span', 'sub', t('permission_' + permission)), select);
      row.append(line);
      command(row, 'save', 'social/admin', () => ({
        action: 'permission', id: moderator.id, permission, allowed: select.value === '1'
      }));
    }
    permissions.append(row);
  }
  panel.append(permissions);

  const schedule = section(t('scheduled_announcements'));
  const text = field(t('message'), 'textarea', 700);
  const when = field(t('publish_at'), 'datetime-local');
  text.control.required = when.control.required = true;
  schedule.append(text.row, when.row);
  command(schedule, 'save', 'social/admin', () => {
    if (!text.control.reportValidity() || !when.control.reportValidity()) return;
    return { action: 'schedule', lang, text: text.control.value.trim(), publishAt: new Date(when.control.value).getTime() };
  });
  for (const item of (admin.scheduled || []).filter(entry => entry.lang === lang)) {
    const row = node('div', 'cm');
    row.append(node('p', 'sub', dateTime(item.publish_at, lang) + ' · ' + t(item.state)), node('p', 'tx', item.text));
    if (item.state === 'pending') {
      command(row, 'cancel_schedule', 'social/admin', () => ({ action: 'cancel_schedule', id: item.id }), true);
    }
    schedule.append(row);
  }
  panel.append(schedule);
  command(panel, admin.maintenance ? 'maintenance_disable' : 'maintenance_enable', 'social/admin',
    () => ({ action: 'maintenance', active: !admin.maintenance }), true);
  return panel;
}
