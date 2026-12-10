import { api } from './comm-api.js';
import { button, node } from './comm-dom.js';
import { dateTime, field } from './comm-study.js';

export function pollComposer(t) {
  const card = node('div', 'post');
  const options = field(t('poll_options'), 'textarea', 1010);
  const multiple = field(t('poll_multiple'), 'checkbox');
  const end = field(t('poll_end'), 'datetime-local');
  card.append(options.row, multiple.row, end.row);
  card.hidden = true;
  return {
    card,
    fields: [options.control, multiple.control, end.control],
    localize() {
      for (const [item, key] of [[options, 'poll_options'], [multiple, 'poll_multiple'], [end, 'poll_end']]) {
        item.row.firstChild.textContent = t(key);
        item.control.setAttribute('aria-label', t(key));
      }
    },
    read() {
      const values = options.control.value.split('\n').map(value => value.trim()).filter(Boolean);
      const endsAt = end.control.value ? new Date(end.control.value).getTime() : 0;
      if (values.length < 2 || values.length > 10 || values.some(value => value.length > 100)
          || new Set(values.map(value => value.toLowerCase())).size !== values.length
          || (endsAt && endsAt <= Date.now())) return null;
      return { options: values, multiple: multiple.control.checked, endsAt };
    },
    clear() {
      options.control.value = end.control.value = '';
      multiple.control.checked = false;
    }
  };
}

export function pollBallot(post, t, lang, submit, reload) {
  const box = node('div', 'cms');
  const closed = post.closed || (post.ends_at > 0 && post.ends_at <= Date.now());
  box.append(node('p', 'sub', t(closed ? 'closed' : 'anonymous_poll')));
  if (post.ends_at) box.append(node('time', 'sub', dateTime(post.ends_at, lang)));
  const choices = (post.votes || []).map(option => {
    const label = node('label', 'cin');
    const check = node('input');
    check.type = post.multiple ? 'checkbox' : 'radio';
    check.name = 'poll-' + post.id;
    check.disabled = Boolean(closed);
    check.checked = Boolean(option.mine);
    label.append(check, node('span', 'tx', option.text + ' · ' + option.votes));
    box.append(label);
    return { id: option.id, check };
  });
  if (!closed && choices.length) {
    const save = button(t('vote'), () => submit(save, async () => {
      await api('social/vote', { body: { id: post.id, options: choices.filter(choice => choice.check.checked).map(choice => choice.id) } });
      await reload();
    }), 'chip');
    box.append(save);
  }
  return box;
}
