import { button, node } from './comm-dom.js';
import { fromStorage, intoStorage } from './comm-rooms.js';

const labels = {
  az: { tools: 'Yazı alətləri', bold: 'Qalın', italic: 'Kursiv', strike: 'Üstündən xətt', quote: 'Sitat', emoji: 'Emoji', formula: 'Fizika düsturları', line: 'Yeni sətir' },
  en: { tools: 'Writing tools', bold: 'Bold', italic: 'Italic', strike: 'Strikethrough', quote: 'Quote', emoji: 'Emoji', formula: 'Physics formulas', line: 'New line' },
  ru: { tools: 'Оформление сообщения', bold: 'Жирный', italic: 'Курсив', strike: 'Зачёркнутый', quote: 'Цитата', emoji: 'Эмодзи', formula: 'Формулы физики', line: 'Новая строка' },
  tr: { tools: 'Yazım araçları', bold: 'Kalın', italic: 'İtalik', strike: 'Üstü çizili', quote: 'Alıntı', emoji: 'Emoji', formula: 'Fizik formülleri', line: 'Yeni satır' },
  fr: { tools: 'Outils de rédaction', bold: 'Gras', italic: 'Italique', strike: 'Barré', quote: 'Citation', emoji: 'Émojis', formula: 'Formules de physique', line: 'Nouvelle ligne' }
};
const emojis = ['🙂', '👍', '❤️', '👏', '😂', '💡', '🔥', '🤔', '✅', '🧪', '🔬', '⚛️'];
const formulas = ['F = ma', 'E = mc²', 'v = v₀ + at', 'Eₖ = ½mv²', 'p = mv', 'Σ p⃗ᵢ = Σ p⃗_f', 'V = IR', 'c = λf', 'F = Gm₁m₂/r²'];
const fieldLimit = 700;

export function decorateComposer({ ui, app, send }) {
  const original = ui.input;
  const row = original.parentElement;
  const host = ui.send.closest('.composer');
  const field = node('textarea');
  for (const { name, value } of original.attributes) {
    if (name !== 'type' && name !== 'value' && name !== 'maxlength') field.setAttribute(name, value);
  }
  field.value = original.value;
  field.rows = 1;
  field.maxLength = fieldLimit;
  Object.assign(field.style, {
    flex: '1', minWidth: '0', background: 'none', border: '0', color: 'var(--tx)',
    font: 'inherit', outline: 'none', resize: 'none', padding: '8px', overflowY: 'hidden'
  });
  original.replaceWith(field);
  ui.input = field;

  const words = key => (labels[app.lang()] || labels.en)[key];
  const drafts = new Map();
  let draftKey, panel;
  const tools = node('div', 'rx');
  const choices = node('div', 'rx');
  tools.hidden = choices.hidden = true;
  tools.setAttribute('role', 'group');
  choices.setAttribute('role', 'group');
  const toggle = button('＋', () => {
    tools.hidden = !tools.hidden;
    if (tools.hidden) showChoices();
    update();
  }, 'chip');
  toggle.hidden = true;
  row.insertBefore(toggle, ui.send);
  row.before(tools, choices);

  function tool(symbol, label, run) {
    const control = button(symbol, run, 'chip');
    control.dataset.label = label;
    control.style.color = 'var(--tx)';
    return control;
  }
  toggle.style.color = 'var(--tx)';
  const emoji = tool('🙂', 'emoji', () => showChoices(panel === 'emoji' ? undefined : 'emoji'));
  const formula = tool('ƒ', 'formula', () => showChoices(panel === 'formula' ? undefined : 'formula'));
  tools.append(
    tool('B', 'bold', () => wrap('**')),
    tool('I', 'italic', () => wrap('*')),
    tool('S̶', 'strike', () => wrap('~~')),
    tool('❯', 'quote', quote),
    tool('↵', 'line', () => insert('\n')),
    emoji,
    formula
  );

  function showChoices(next) {
    panel = next;
    choices.hidden = !next;
    emoji.setAttribute('aria-expanded', String(next === 'emoji'));
    formula.setAttribute('aria-expanded', String(next === 'formula'));
    choices.replaceChildren();
    if (!next) return;
    choices.setAttribute('aria-label', words(next));
    for (const value of next === 'emoji' ? emojis : formulas) {
      const choice = button(value, () => insert(value), 'chip');
      choice.style.color = 'var(--tx)';
      choices.append(choice);
    }
  }

  function edit(start, end, content, selectStart = content.length, selectEnd = selectStart) {
    if (field.disabled || field.value.length - end + start + content.length > fieldLimit) return;
    field.setRangeText(content, start, end);
    field.focus();
    field.setSelectionRange(start + selectStart, start + selectEnd);
    update();
  }

  function insert(content) {
    edit(field.selectionStart, field.selectionEnd, content);
  }

  function wrap(marker) {
    const { selectionStart, selectionEnd, value } = field;
    const selected = value.slice(selectionStart, selectionEnd);
    if (selected.includes('\n')) {
      const formatted = selected.replace(/^([ \t]*)(\S(?:.*\S)?)([ \t]*)$/gm, '$1' + marker + '$2' + marker + '$3');
      edit(selectionStart, selectionEnd, formatted, 0, formatted.length);
      return;
    }
    const start = selectionStart + (selected.length - selected.trimStart().length);
    const content = selected.trim();
    const end = start + content.length;
    const before = start - marker.length;
    const after = end + marker.length;
    if (before >= 0 && value.slice(before, start) === marker && value.slice(end, after) === marker) {
      edit(before, after, content, 0, content.length);
    } else {
      edit(start, end, marker + content + marker, marker.length, marker.length + content.length);
    }
  }

  function quote() {
    const { selectionStart, selectionEnd, value } = field;
    const start = selectionStart ? value.lastIndexOf('\n', selectionStart - 1) + 1 : 0;
    const lineEnd = value.indexOf('\n', selectionEnd > selectionStart && value[selectionEnd - 1] === '\n' ? selectionEnd - 1 : selectionEnd);
    const end = lineEnd === -1 ? value.length : lineEnd;
    const quoted = value.slice(start, end).split('\n').map(line => '> ' + line).join('\n');
    edit(start, end, quoted);
  }

  function persist() {
    if (!draftKey || drafts.get(draftKey) === field.value) return;
    drafts.set(draftKey, field.value);
    if (field.value) intoStorage(draftKey, field.value);
    else {
      try { localStorage.removeItem(draftKey); } catch {}
    }
  }

  function update() {
    persist();
    field.style.height = '';
    field.style.overflowY = 'hidden';
    if (field.value.includes('\n')) {
      const lineHeight = Number.parseFloat(getComputedStyle(field).lineHeight) || 22;
      const limit = Math.ceil(lineHeight * 6 + 16);
      field.style.height = Math.min(field.scrollHeight, limit) + 'px';
      field.style.overflowY = field.scrollHeight > limit ? 'auto' : 'hidden';
    }
    if (field.disabled && !tools.hidden) {
      tools.hidden = true;
      showChoices();
    }
    toggle.hidden = field.disabled || !host.contains(document.activeElement) && tools.hidden;
    toggle.title = words('tools');
    toggle.setAttribute('aria-label', toggle.title);
    toggle.setAttribute('aria-expanded', String(!tools.hidden));
    tools.setAttribute('aria-label', toggle.title);
    for (const control of tools.children) {
      control.title = words(control.dataset.label);
      control.setAttribute('aria-label', control.title);
    }
  }

  function stop() {
    persist();
    draftKey = undefined;
    field.value = '';
    tools.hidden = true;
    showChoices();
    update();
  }

  function switchRoom(room, userId) {
    const nextKey = room && userId != null ? 'atlas-phase-two-draft:' + JSON.stringify([userId, room.lang, room.room]) : undefined;
    if (nextKey === draftKey) return;
    stop();
    draftKey = nextKey;
    if (draftKey) {
      const stored = drafts.get(draftKey) ?? fromStorage(draftKey, '');
      field.value = typeof stored === 'string' ? stored.slice(0, fieldLimit) : '';
      drafts.set(draftKey, field.value);
    }
    update();
  }

  function clearRoom(expectedValue) {
    if (expectedValue === undefined || field.value === expectedValue) field.value = '';
    update();
  }

  field.addEventListener('input', update);
  host.addEventListener('focusin', update);
  host.addEventListener('focusout', () => queueMicrotask(() => {
    if (!host.contains(document.activeElement)) {
      tools.hidden = true;
      showChoices();
    }
    update();
  }));
  host.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || tools.hidden) return;
    tools.hidden = true;
    showChoices();
    field.focus();
    update();
  });
  field.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (!event.repeat) send();
  });
  ui.send.addEventListener('click', send);
  update();

  return { field, switchRoom, clearRoom, update, stop };
}
