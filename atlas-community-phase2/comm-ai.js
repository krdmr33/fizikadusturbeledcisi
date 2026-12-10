import { api } from './comm-api.js';
import { button, node } from './comm-dom.js';

export function approvalCard(t, onAccepted, onError) {
  const card = node('section', 'post');
  const status = node('p', 'sub', t('ai_consent'));
  status.setAttribute('role', 'status');
  const accept = button(t('accept'), async () => {
    accept.disabled = true;
    try {
      await api('consent', { body: { approved: true } });
      onAccepted();
    } catch (error) {
      onError(error);
    } finally {
      accept.disabled = false;
    }
  });
  card.append(node('h3', '', t('server_moderation')), status, accept);
  return card;
}
