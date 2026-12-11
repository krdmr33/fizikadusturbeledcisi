export const find = selector => document.querySelector(selector);

export function node(tag, className = '', value = '') {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (value !== '') element.textContent = String(value);
  return element;
}

export function button(label, work, className = 'btn') {
  const control = node('button', className, label);
  control.type = 'button';
  control.addEventListener('click', work);
  return control;
}

export function input(label, type = 'text') {
  const field = node('input');
  field.type = type;
  field.placeholder = label;
  field.setAttribute('aria-label', label);
  return field;
}

export function formatDate(time, lang, options) {
  return new Intl.DateTimeFormat(lang, options).format(time);
}

export function slugDate(time) {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Baku', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(time);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return [values.year, values.month, values.day].join('-');
}
