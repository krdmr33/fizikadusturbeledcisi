import { api } from './comm-api.js';
import { button, formatDate, input, node } from './comm-dom.js';
import { errorText } from './comm-text.js';

export function loginCard({ t, lang, ai, notice, onLogin }) {
  const form = node('form', 'compose');
  const title = node('h3', '', t('welcome'));
  const description = node('p', 'sub', t('invite_hint'));
  const row = node('div', 'row');
  const access = input(t('access_code'), 'password');
  access.required = true;
  access.minLength = 64;
  access.maxLength = 64;
  access.autocomplete = 'one-time-code';
  access.spellcheck = false;
  const submit = node('button', 'btn', t('sign_in'));
  submit.type = 'submit';
  row.append(access, submit);
  const remember = input(t('remember_device'), 'checkbox');
  const rememberLabel = node('label');
  rememberLabel.append(remember, ' ' + t('remember_device'));
  rememberLabel.title = t('remember_desc');
  const consent = input(t('ai_consent'), 'checkbox');
  const consentLabel = node('label', 'sub');
  consentLabel.append(consent, ' ' + t('ai_consent'));
  const status = node('p', 'sub', notice);
  status.setAttribute('role', 'status');
  form.append(title, description, row, rememberLabel);
  if (ai) form.append(node('br'), consentLabel);
  form.append(status);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const code = access.value.trim().toLowerCase();
    if (!/^[a-f0-9]{64}$/.test(code)) {
      status.textContent = t('invalid_invite');
      return;
    }
    if (ai && !consent.checked) {
      status.textContent = t('ai_consent_required');
      return;
    }
    submit.disabled = true;
    try {
      const { user } = await api('login', { body: { code, remember: remember.checked, aiConsent: consent.checked } });
      access.value = '';
      onLogin(user);
    } catch (error) {
      status.textContent = errorText(lang, error.code);
    } finally {
      submit.disabled = false;
    }
  });
  return form;
}

export async function profileCard({ id, viewer, t, lang, onMention }) {
  const { profile } = await api('profile', { params: { id } });
  const card = node('div', 'post');
  card.append(node('h3', '', profile.name), node('p', 'sub', t(profile.role)));
  card.append(node('p', 'sub', t('joined') + ' · ' + formatDate(profile.createdAt, lang, { dateStyle: 'medium' })));
  if (profile.id !== viewer.id) card.append(button('@ ' + t('mention'), () => onMention(profile.name), 'chip'));
  return { card, profile };
}

export async function sessionCards({ t, lang, onLogout, onError }) {
  const card = node('div', 'post');
  const status = node('p', 'sub');
  status.setAttribute('role', 'status');
  const controls = node('div', 'acts');
  const items = node('div');
  async function run(control, task) {
    if (control.disabled) return;
    control.disabled = true;
    try {
      await task();
      status.textContent = t('session_saved');
      await load();
    } catch (error) {
      onError(error);
      status.textContent = errorText(lang, error.code);
    } finally {
      control.disabled = false;
    }
  }
  async function load() {
    const { items: sessions } = await api('social/sessions');
    items.replaceChildren();
    for (const session of sessions) {
      const row = node('div', 'mem');
      const label = t(session.current ? 'current_session' : 'other_session');
      row.append(node('span', 'sub', label + ' · ' + formatDate(session.expiresAt, lang, { dateStyle: 'medium', timeStyle: 'short' })));
      if (!session.current) {
        const revoke = button(t('revoke'), () => run(revoke, () => api('social/sessions', { body: { id: session.id } })), 'chip');
        row.append(revoke);
      }
      items.append(row);
    }
  }
  for (const remember of [true, false]) {
    const keep = button(t(remember ? 'remember_30' : 'session_short'), () =>
      run(keep, () => api('session/remember', { body: { remember } })));
    controls.append(keep);
  }
  controls.append(button(t('logout'), () => {
    if (window.confirm(t('disconnect_confirm'))) onLogout();
  }));
  card.append(node('h3', '', t('sessions')), controls, status, items);
  await load();
  return card;
}
