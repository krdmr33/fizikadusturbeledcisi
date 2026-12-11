import { button, node } from './comm-dom.js';

const glossary = [
  { az: 'salam', en: 'hello', ru: 'привет', tr: 'merhaba', fr: 'bonjour' },
  { az: 'təşəkkür edirəm', en: 'thank you', ru: 'спасибо', tr: 'teşekkür ederim', fr: 'merci' },
  { az: 'fizika', en: 'physics', ru: 'физика', tr: 'fizik', fr: 'physique' },
  { az: 'kütlə', en: 'mass', ru: 'масса', tr: 'kütle', fr: 'masse' },
  { az: 'qüvvə', en: 'force', ru: 'сила', tr: 'kuvvet', fr: 'force' },
  { az: 'təcil', en: 'acceleration', ru: 'ускорение', tr: 'ivme', fr: 'accélération' },
  { az: 'impuls', en: 'momentum', ru: 'импульс', tr: 'momentum', fr: 'quantité de mouvement' }
];
const locales = { az: 'Azərbaycanca', en: 'English', ru: 'Русский', tr: 'Türkçe', fr: 'Français' };
const normalized = (value, lang) => value.toLocaleLowerCase(lang).normalize('NFC').trim().replace(/[.!?]+$/, '');

function choose(t, selected) {
  const choice = node('select');
  choice.setAttribute('aria-label', t('language'));
  for (const [key, label] of Object.entries(locales)) {
    const option = node('option', '', label);
    option.value = key;
    choice.append(option);
  }
  choice.value = selected;
  return choice;
}

export function translationPanel({ t, source, lang, message }) {
  const card = node('section', 'post');
  const output = node('p', 'tx');
  output.setAttribute('role', 'status');
  const from = choose(t, source);
  const to = choose(t, lang === source ? (source === 'en' ? 'az' : 'en') : lang);
  const translate = button(t('translate'), async () => {
    const sourceLanguage = from.value;
    const targetLanguage = to.value;
    output.lang = targetLanguage;
    output.textContent = '';
    if (sourceLanguage === targetLanguage) {
      output.textContent = message;
      return;
    }
    const known = glossary.find(pair => pair[sourceLanguage] === normalized(message, sourceLanguage));
    if (known) {
      output.textContent = known[targetLanguage];
      return;
    }
    const translatorApi = globalThis.Translator;
    if (!translatorApi) {
      output.textContent = t('translate_unavailable');
      return;
    }
    const options = { sourceLanguage, targetLanguage };
    translate.disabled = true;
    from.disabled = to.disabled = true;
    output.textContent = t('waiting');
    let translator;
    try {
      if (await translatorApi.availability(options) === 'unavailable') {
        output.textContent = t('translate_unavailable');
        return;
      }
      translator = await translatorApi.create({
        ...options,
        monitor(monitor) {
          monitor.addEventListener('downloadprogress', event => {
            output.textContent = t('waiting') + ' ' + Math.round(event.loaded * 100) + '%';
          });
        }
      });
      output.textContent = await translator.translate(message);
    } catch {
      output.textContent = t('translate_unavailable');
    } finally {
      translator?.destroy();
      translate.disabled = false;
      from.disabled = to.disabled = false;
    }
  });
  const controls = node('div', 'rx');
  controls.append(from, node('span', 'sub', '→'), to, translate);
  card.append(node('p', 'sub', t('translate_desc')), node('p', 'quote', message), controls, output);
  return card;
}
