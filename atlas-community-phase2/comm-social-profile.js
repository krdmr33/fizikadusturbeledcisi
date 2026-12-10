import { api } from './comm-api.js';
import { button, formatDate, input, node } from './comm-dom.js';

const avatars = new Map([
  ['atom', '⚛'], ['orbit', '🪐'], ['book', '📖'], ['flask', '⚗'], ['star', '★'], ['mountain', '⛰']
]);

const profileLabels = {
  az: { open: 'Açıq profil', saved: 'Profil saxlanıldı.' },
  en: { open: 'Open profile', saved: 'Profile saved.' },
  ru: { open: 'Открытый профиль', saved: 'Профиль сохранён.' },
  tr: { open: 'Açık profil', saved: 'Profil kaydedildi.' },
  fr: { open: 'Profil public', saved: 'Profil enregistré.' }
};

function disclosure(title) {
  const details = node('details', 'cms');
  details.append(node('summary', '', title));
  return details;
}

function setting(label, field, className) {
  const row = node('label', className);
  row.append(field, ' ' + label);
  return row;
}

function profileEditor(profile, t, save) {
  const details = disclosure(t('edit_profile'));
  const form = node('form', 'compose');
  const bio = node('textarea');
  bio.value = profile.bio;
  bio.maxLength = 160;
  bio.rows = 3;
  bio.setAttribute('aria-label', t('bio'));

  const avatar = node('select', 'chip');
  avatar.setAttribute('aria-label', t('avatar'));
  for (const [value, icon] of avatars) {
    const option = node('option', '', `${icon} ${t('avatar_' + value)}`);
    option.value = value;
    avatar.append(option);
  }
  avatar.value = avatars.has(profile.avatar) ? profile.avatar : 'atom';

  const privacy = input(t('private_profile'), 'checkbox');
  const hideCounts = input(t('hide_counts'), 'checkbox');
  const followsEnabled = input(t('allow_follows'), 'checkbox');
  privacy.checked = !!profile.private;
  hideCounts.checked = !!profile.hide_counts;
  followsEnabled.checked = !!profile.follows_enabled;

  const saveButton = node('button', 'btn', t('save'));
  saveButton.type = 'submit';
  const avatarSetting = node('label', 'row');
  avatarSetting.append(node('span', '', t('avatar')), avatar);
  const bioSetting = node('label');
  bioSetting.append(node('span', '', t('bio')), bio);
  form.append(
    node('p', 'sub', t('profile_privacy')), avatarSetting, bioSetting,
    setting(t('private_profile'), privacy, 'mem'),
    setting(t('hide_counts'), hideCounts, 'mem'),
    setting(t('allow_follows'), followsEnabled, 'mem'), saveButton
  );
  form.addEventListener('submit', event => {
    event.preventDefault();
    return save(saveButton, {
      bio: bio.value, avatar: avatar.value, private: privacy.checked,
      hideCounts: hideCounts.checked, followsEnabled: followsEnabled.checked
    });
  });
  details.append(form);
  return details;
}

export async function socialProfileCard({ viewer, id = viewer?.id, t, lang, onMention, onChanged, onError, onProfile, isCurrent = () => true }) {
  const loadProfile = () => api('social/profile', { params: { id } });
  let { profile } = await loadProfile();
  const card = node('div', 'post');
  const summary = node('div', 'card');
  const actions = node('div', 'rx');
  const status = node('div', 'sub');
  status.setAttribute('role', 'status');
  const labels = profileLabels[lang] || profileLabels.en;
  const number = new Intl.NumberFormat(lang);
  const active = () => card.isConnected && isCurrent();
  let busy = false;

  function report(error, destination = status) {
    if (!active()) return;
    destination.textContent = t(error.code || 'generic_error');
    onError?.(error);
  }

  async function run(control, change) {
    if (!active() || busy) return;
    busy = true;
    control.disabled = true;
    status.textContent = '';
    try {
      await change();
    } catch (error) {
      report(error);
    } finally {
      control.disabled = false;
      busy = false;
    }
  }

  function announce(kind, changedId) {
    if (active()) onChanged?.({ kind, id: changedId, profile });
  }

  async function refreshProfile() {
    const next = await loadProfile();
    if (!active()) return;
    profile = next.profile;
    return renderProfile();
  }

  function renderProfile() {
    const icon = avatars.has(profile.avatar) ? profile.avatar : 'atom';
    const avatar = node('div', 'av', avatars.get(icon));
    avatar.setAttribute('role', 'img');
    avatar.setAttribute('aria-label', t('avatar_' + icon));
    const joined = node('time', '', formatDate(profile.createdAt, lang, { dateStyle: 'medium' }));
    joined.dateTime = new Date(profile.createdAt).toISOString();
    const joinedLine = node('p', 'sub');
    joinedLine.append(t('joined') + ' · ', joined);
    summary.replaceChildren(avatar, node('h3', '', profile.name), node('div', 'sub', '@' + profile.handle),
      node('p', 'sub', t(profile.role)), joinedLine,
      node('p', 'sub', profile.private ? t('private_profile') : labels.open));
    if (profile.visible && profile.bio) summary.append(node('p', 'tx', profile.bio));

    if (profile.visible) {
      const totals = node('div', 'stats');
      const counts = profile.own || !profile.hide_counts ? profile.counts : null;
      for (const [label, value] of [
        ['my_posts', profile.postCount ?? profile.counts?.posts],
        ['followers', counts?.followers], ['following', counts?.following]
      ]) {
        if (!Number.isSafeInteger(value) || value < 0) continue;
        const stat = node('div');
        stat.append(node('b', '', number.format(value)), node('span', '', t(label)));
        totals.append(stat);
      }
      if (totals.children.length) summary.append(totals);
    }

    if (profile.own) return;
    actions.replaceChildren();
    if (onMention) actions.append(button('@ ' + t('mention'), () => onMention(profile.name), 'chip'));
    if (profile.relation === 'pending') actions.append(node('span', 'sub', t('pending')));
    let follow;
    if (profile.follows_enabled || profile.relation !== 'none') {
      const requesting = profile.relation === 'none';
      const label = requesting ? 'follow' : profile.relation === 'pending' ? 'cancel_request' : 'unfollow';
      follow = button(t(label), () => run(follow, async () => {
        await api('social/follow', { body: { id, action: requesting ? 'request' : 'remove' } });
        if (!active()) return;
        const nextFollow = await refreshProfile();
        announce('follow', id);
        if (active()) nextFollow?.focus();
      }), 'chip');
      actions.append(follow);
    }
    const block = button(t('block_user'), () => {
      if (!active() || busy || !window.confirm(t('block_confirm'))) return;
      return run(block, async () => {
        await api('social/block', { body: { id, active: true } });
        if (!active()) return;
        profile = null;
        status.textContent = t('not_found');
        status.tabIndex = -1;
        card.replaceChildren(status);
        status.focus();
        announce('block', id);
      });
    }, 'chip');
    actions.append(block);
    return follow;
  }

  function profileList({ title, route, key, row }) {
    const details = disclosure(t(title));
    const content = node('div');
    content.setAttribute('aria-live', 'polite');
    let version = 0;
    async function refresh() {
      if (!details.open || !active()) return;
      const request = ++version;
      content.setAttribute('aria-busy', 'true');
      try {
        const { [key]: people } = await api(route);
        if (request !== version || !active()) return;
        content.replaceChildren(...people.map(row));
        if (!people.length) content.append(node('p', 'sub', t('no_results')));
      } catch (error) {
        if (request === version) report(error, content);
      } finally {
        if (request === version) content.setAttribute('aria-busy', 'false');
      }
    }
    details.append(content);
    details.addEventListener('toggle', refresh);
    return { details, refresh };
  }

  renderProfile();
  card.append(summary, actions, status);

  if (profile.own) {
    const requests = profileList({
      title: 'follow_requests', route: 'social/requests', key: 'requests',
      row(person) {
        const item = node('div', 'rx');
        item.append(onProfile ? button(person.name, () => onProfile(person.id), 'chip') : node('strong', '', person.name));
        item.append(node('span', 'sub', t(person.accepted ? 'followers' : 'pending')));
        function addAction(action) {
          const control = button(t(action), () => run(control, async () => {
            await api('social/follow', { body: { id: person.id, action } });
            if (active()) await Promise.all([refreshProfile(), requests.refresh()]);
            announce('follow', person.id);
          }), 'chip');
          item.append(control);
        }
        if (!person.accepted) addAction('accept');
        addAction(person.accepted ? 'remove_follower' : 'reject');
        return item;
      }
    });
    const blocks = profileList({
      title: 'blocked_users', route: 'social/blocks', key: 'items',
      row(person) {
        const item = node('div', 'rx');
        const unblock = button(t('unblock'), () => run(unblock, async () => {
          await api('social/block', { body: { id: person.id, active: false } });
          await blocks.refresh();
          announce('unblock', person.id);
        }), 'chip');
        item.append(node('strong', '', person.name), unblock);
        return item;
      }
    });
    const editor = profileEditor(profile, t, (control, values) => run(control, async () => {
      await api('social/profile', { body: { ...values, lang } });
      if (!active()) return;
      await Promise.all([refreshProfile(), requests.refresh()]);
      if (!active()) return;
      status.textContent = labels.saved;
      announce('profile', id);
    }));
    card.append(editor, requests.details, blocks.details);
  }

  return { card, profile };
}
