import { api } from './comm-api.js';
import { button, find, formatDate, input, node } from './comm-dom.js';
import { errorText } from './comm-text.js';

import { pollBallot, pollComposer } from './comm-polls.js';

const categories = ['physics', 'math', 'chemistry', 'biology', 'history', 'language', 'technology', 'study'];
const categoryOptions = categories.map(category => [category, 'cat_' + category]);
const views = [
  ['all', 'discover'], ['following', 'following'], ['mine', 'my_posts'],
  ['saved', 'collections'], ['digest', 'feed_digest']
];
const copy = {
  az: {
    feed_digest: '24 saatlıq xülasə', loading_feed: 'Paylaşımlar yüklənir…', like_post: 'Bəyən',
    mark_answer: 'Ən yaxşı cavab kimi seç', post_published: 'Paylaşım yayımlandı.', post_category: 'Paylaşım kateqoriyası'
  },
  en: {
    feed_digest: '24h Digest', loading_feed: 'Loading posts…', like_post: 'Like',
    mark_answer: 'Mark as best answer', post_published: 'Post published.', post_category: 'Post category'
  },
  ru: {
    feed_digest: 'Итоги за 24 часа', loading_feed: 'Загружаем публикации…', like_post: 'Нравится',
    mark_answer: 'Отметить как лучший ответ', post_published: 'Запись опубликована.', post_category: 'Категория публикации'
  },
  tr: {
    feed_digest: '24 saatlik özet', loading_feed: 'Gönderiler yükleniyor…', like_post: 'Beğen',
    mark_answer: 'En iyi yanıt olarak seç', post_published: 'Gönderi yayımlandı.', post_category: 'Gönderi kategorisi'
  },
  fr: {
    feed_digest: 'Résumé des dernières 24 h', loading_feed: 'Chargement des publications…', like_post: 'J’aime',
    mark_answer: 'Choisir comme meilleure réponse', post_published: 'Publication envoyée.', post_category: 'Catégorie de publication'
  }
};

function setOptions(control, options, value, label) {
  control.replaceChildren(...options.map(([id, title]) => {
    const option = node('option', '', label(title));
    option.value = id;
    return option;
  }));
  control.value = value;
}

function liveText(role) {
  const status = node('p', 'sub');
  status.setAttribute('role', role);
  status.hidden = true;
  return status;
}

function feedback(status, value = '') {
  status.textContent = value;
  status.hidden = !value;
}

export function createFeed({ t, onProfile, onError, onCount }) {
  const field = find('#pIn');
  const file = find('#pFile');
  const preview = find('#prev');
  const publish = find('#pBtn');
  const posts = find('#posts');
  const title = input('');
  const postCategory = node('select', 'chip');
  const postKind = node('select', 'chip');
  const education = node('p', 'sub');
  const visibility = node('p', 'sub');
  const publishError = liveText('alert');
  const publishStatus = liveText('status');
  const titleRow = node('div', 'cin');
  const postOptions = node('div', 'rx');
  titleRow.append(title);
  const poll = pollComposer(t);
  postOptions.append(postKind, postCategory);
  field.before(education, visibility, titleRow);
  publish.parentElement.before(postOptions, poll.card, publishError, publishStatus);
  field.maxLength = 2400;
  title.maxLength = 140;
  title.required = true;
  file.disabled = true;
  file.parentElement.hidden = true;
  preview.hidden = true;
  preview.removeAttribute('src');

  const toolbar = node('div', 'compose');
  const viewList = node('nav', 'acts rx');
  const selectFilters = node('div', 'rx');
  const searchForm = node('form', 'cin');
  const categoryFilter = node('select', 'chip');
  const sortFilter = node('select', 'chip');
  const search = input('', 'search');
  const folder = input('', 'search');
  const folderRow = node('div', 'cin');
  const refresh = button('', () => load(), '');
  const loadStatus = liveText('status');
  const loadError = liveText('alert');
  search.maxLength = 80;
  folder.maxLength = 40;
  folderRow.append(folder);
  searchForm.append(search);
  selectFilters.append(categoryFilter, sortFilter);
  toolbar.append(viewList, searchForm, selectFilters, folderRow, loadStatus, loadError);
  posts.before(toolbar);

  let lang, shown = false, view = 'all', profile;
  let session = 0, listRequest = 0, profileRequest = 0, searchTimer;
  const postRetries = new Map();
  let publishing;
  const label = key => copy[lang]?.[key] ?? t(key);

  function showError(error, status, stillCurrent) {
    if (error.status !== 401 && !stillCurrent()) return;
    if (stillCurrent()) feedback(status, errorText(lang, error.code));
    onError?.(error);
  }

  function updateView() {
    for (const [key, control] of viewButtons) {
      control.classList.toggle('on', view === key);
      control.setAttribute('aria-pressed', String(view === key));
    }
    folderRow.hidden = view !== 'saved';
  }

  const viewButtons = views.map(([key, name]) => {
    const control = button('', () => {
      view = key;
      updateView();
      return load();
    }, '');
    return [key, control, name];
  });
  viewList.append(...viewButtons.map(([, control]) => control), refresh);

  function localize() {
    for (const [, control, name] of viewButtons) control.textContent = label(name);
    refresh.textContent = t('refresh');
    viewList.setAttribute('aria-label', t('feed'));
    education.textContent = t('education_rule');
    visibility.textContent = t('private_feed_note');
    setOptions(postKind, [['post', 'post'], ['question', 'question'], ['poll', 'anonymous_poll']], postKind.value || 'post', t);
    setOptions(postCategory, categoryOptions, postCategory.value || categories[0], t);
    setOptions(categoryFilter, [['all', 'all'], ...categoryOptions], categoryFilter.value || 'all', t);
    setOptions(sortFilter, [['new', 'newest'], ['helpful', 'helpful']], sortFilter.value || 'new', t);
    for (const [control, key] of [
      [title, 'post_title'], [field, 'post_body'], [postKind, 'post_type'],
      [postCategory, 'post_category'], [categoryFilter, 'category'], [sortFilter, 'feed_sort'],
      [search, 'search'], [folder, 'folder']
    ]) {
      const value = label(key);
      control.setAttribute('aria-label', value);
      if (control.tagName !== 'SELECT') control.placeholder = value;
    }
    poll.localize();
    poll.card.hidden = postKind.value !== 'poll';
    publish.textContent = t('publish');
    updateView();
  }

  async function refreshProfile() {
    const request = ++profileRequest;
    const account = session;
    const current = () => account === session && request === profileRequest;
    try {
      const result = await api('social/profile', { params: { lang } });
      if (!current()) return;
      profile = result.profile;
      visibility.hidden = !profile.private;
      onCount?.(profile.postCount ?? profile.counts?.posts ?? 0);
    } catch (error) {
      if (account === session) showError(error, loadError, () => current() && shown);
    }
  }

  async function load() {
    if (!shown) return;
    clearTimeout(searchTimer);
    const request = ++listRequest;
    const account = session;
    const current = () => shown && request === listRequest && account === session;
    const params = {
      lang, view, category: categoryFilter.value, sort: sortFilter.value,
      q: search.value.trim(), folder: view === 'saved' ? folder.value.trim() : ''
    };
    feedback(loadStatus, label('loading_feed'));
    feedback(loadError);
    posts.setAttribute('aria-busy', 'true');
    posts.replaceChildren();
    try {
      const { posts: entries } = await api('social/feed', { params });
      if (!current()) return;
      posts.replaceChildren(...entries.map(post => postCard(post, current)));
      feedback(loadStatus, entries.length ? '' : t('no_results'));
    } catch (error) {
      if (account === session) showError(error, loadError, current);
      if (current()) feedback(loadStatus);
    } finally {
      if (current()) posts.removeAttribute('aria-busy');
    }
  }

  function scheduleSearch() {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(load, 250);
  }

  for (const control of [categoryFilter, sortFilter]) control.addEventListener('change', load);
  for (const control of [search, folder]) control.addEventListener('input', scheduleSearch);
  searchForm.addEventListener('submit', event => {
    event.preventDefault();
    return load();
  });

  function clearPost() {
    title.value = '';
    field.value = '';
    poll.clear();
  }

  function clearFormNotices() {
    feedback(publishStatus);
    feedback(publishError);
  }

  for (const control of [title, field, postCategory, postKind]) control.addEventListener('input', clearFormNotices);
  postKind.addEventListener('change', () => { poll.card.hidden = postKind.value !== 'poll'; });
  publish.addEventListener('click', async () => {
    if (!shown || publishing || !title.reportValidity()) return;
    clearFormNotices();
    const body = {
      title: title.value.trim(), text: field.value.trim(), kind: postKind.value,
      category: postCategory.value, lang
    };
    if (!body.title) {
      feedback(publishError, errorText(lang, 'invalid_message'));
      return;
    }
    if (body.kind === 'poll') {
      const choices = poll.read();
      if (!choices) {
        feedback(publishError, t('poll_options'));
        return;
      }
      Object.assign(body, choices);
    }
    const key = JSON.stringify(body);
    const clientId = postRetries.get(key) ?? crypto.randomUUID();
    postRetries.set(key, clientId);
    const attempt = { key, clientId };
    publishing = attempt;
    const account = session;
    const current = () => shown && account === session && lang === body.lang;
    const controls = [title, field, postKind, postCategory, publish, ...poll.fields];
    for (const control of controls) control.disabled = true;
    try {
      await api('social/post', { body: { ...body, clientId: attempt.clientId } });
      if (account !== session) return;
      postRetries.delete(attempt.key);
      if (publishing !== attempt || lang !== body.lang) return;
      clearPost();
      if (current()) {
        feedback(publishStatus, label('post_published'));
        await Promise.all([refreshProfile(), load()]);
      }
    } catch (error) {
      if (account === session) showError(error, publishError, current);
    } finally {
      if (publishing === attempt) {
        publishing = undefined;
        for (const control of controls) control.disabled = false;
      }
    }
  });

  function postCard(post, current) {
    const card = node('article', 'post');
    const heading = node('div', 'mt');
    const avatar = node('div', 'av', [...post.name][0] || '');
    avatar.setAttribute('aria-hidden', 'true');
    const identity = node('div');
    const author = node('div', 'acts');
    author.append(button(post.name, () => onProfile?.(post.user_id), ''));
    const tags = [t('cat_' + post.category)];
    if (post.kind !== 'post') tags.push(t(post.kind));
    tags.push(formatDate(post.created_at, lang, { dateStyle: 'short', timeStyle: 'short' }));
    identity.append(author, node('div', 'sub', tags.join(' · ')));
    heading.append(avatar, identity);
    card.append(heading, node('h3', 'tx', post.title));
    if (post.text) card.append(node('div', 'tx', post.text));

    const actions = node('div', 'acts rx');
    const notice = liveText('alert');
    const like = button('', () => change(like, async () => {
      const active = !post.liked;
      await api('social/like', { body: { id: post.id, active } });
      if (!current()) return;
      post.liked = active;
      post.likes = Math.max(0, post.likes + (active ? 1 : -1));
      updateLike();
    }), '');
    const commentBox = node('div', 'cms');
    const openComments = button('', async () => {
      commentBox.hidden = !commentBox.hidden;
      openComments.setAttribute('aria-expanded', String(!commentBox.hidden));
      if (!commentBox.hidden) await readComments().catch(error => report(error));
    }, '');
    const folderEditor = node('form', 'cin');
    const folderName = input(t('folder'));
    const bookmark = button('', () => {
      folderEditor.hidden = !folderEditor.hidden;
      bookmark.setAttribute('aria-expanded', String(!folderEditor.hidden));
    }, '');
    const save = node('button', 'btn', t('save'));
    save.type = 'submit';
    folderName.maxLength = 40;
    folderName.value = post.savedFolder ?? '';
    const remove = button(t('unsave'), () => saveBookmark(false, remove), '');
    folderEditor.append(folderName, save, remove);
    folderEditor.hidden = true;
    bookmark.setAttribute('aria-expanded', 'false');
    folderEditor.addEventListener('submit', event => {
      event.preventDefault();
      return saveBookmark(true, save);
    });

    const replies = node('div');
    const commentForm = node('form', 'cin');
    const commentText = input(t('message'));
    commentText.maxLength = 700;
    const send = node('button', 'btn', t('send'));
    send.type = 'submit';
    const closed = node('p', 'sub', t('closed'));
    commentBox.hidden = true;
    openComments.setAttribute('aria-expanded', 'false');
    commentForm.append(commentText, send);
    commentBox.append(replies, closed, commentForm);
    commentForm.addEventListener('submit', event => {
      event.preventDefault();
      const text = commentText.value.trim();
      if (!text) return;
      return change(send, async () => {
        await api('social/comment', { body: { id: post.id, text } });
        if (commentText.value.trim() === text) commentText.value = '';
        await readComments();
      });
    });
    let busy = false, commentsRequest = 0;
    const account = session;

    function report(error) {
      if (account === session) showError(error, notice, current);
    }

    async function change(control, work) {
      if (busy || !current()) return;
      busy = true;
      control.disabled = true;
      feedback(notice);
      try {
        await work();
      } catch (error) {
        report(error);
      } finally {
        busy = false;
        control.disabled = false;
      }
    }

    function updateLike() {
      like.textContent = (post.liked ? '♥ ' : '♡ ') + post.likes + ' ' + label('like_post');
      like.classList.toggle('on', Boolean(post.liked));
      like.setAttribute('aria-pressed', String(Boolean(post.liked)));
    }

    function updateBookmark() {
      bookmark.textContent = post.saved ? '★ ' + t('saved') : '☆ ' + t('save');
      bookmark.classList.toggle('on', Boolean(post.saved));
      remove.hidden = !post.saved;
    }

    function saveBookmark(active, control) {
      const value = folderName.value.trim();
      return change(control, async () => {
        await api('social/bookmark', { body: { id: post.id, active, folder: active ? value : '' } });
        if (!current()) return;
        post.saved = active;
        folderName.value = active ? value : '';
        folderEditor.hidden = true;
        bookmark.setAttribute('aria-expanded', 'false');
        updateBookmark();
        if (view === 'saved') await load();
      });
    }

    function updateComments() {
      openComments.textContent = '💬 ' + post.comments + ' ' + t('comments');
      commentForm.hidden = Boolean(post.closed);
      closed.hidden = !post.closed;
    }

    async function readComments() {
      if (!current()) return;
      const request = ++commentsRequest;
      const params = { id: post.id };
      const [{ post: latest }, { comments }] = await Promise.all([
        api('social/post', { params }), api('social/comments', { params })
      ]);
      if (!current() || request !== commentsRequest) return;
      post.comments = latest.comments;
      post.closed = latest.closed;
      updateComments();
      replies.replaceChildren(...comments.map(comment => commentRow(comment, latest)));
    }

    function commentRow(comment, latest) {
      const row = node('div', 'cm');
      row.append(node('b', '', comment.name), node('div', 'tx', comment.text));
      const tools = node('div', 'acts rx');
      const mine = comment.mine ?? comment.user_id === profile?.id;
      const chosen = comment.id === latest.best_comment;
      function replyAction(title, action, confirmed = () => true) {
        const control = button(title, () => {
          if (!confirmed()) return;
          return change(control, async () => {
            await api('social/post-action', { body: { id: post.id, action, commentId: comment.id } });
            await readComments();
          });
        }, '');
        tools.append(control);
      }
      if (chosen) row.append(node('span', 'chip', t('best_answer')));
      if (!mine) {
        const control = button(t('report_content'), () => {
          if (!confirm(t('report_content'))) return;
          return change(control, async () => {
            await api('social/report', { body: { id: post.id, commentId: comment.id } });
            await readComments();
          });
        }, 'chip');
        tools.append(control);
      }
      if (mine) replyAction(t('delete'), 'delete_comment', () => confirm(t('confirm_delete')));
      if (!chosen && latest.mine && latest.kind === 'question' && !mine) {
        replyAction(label('mark_answer'), 'answer');
      }
      row.append(tools);
      return row;
    }

    updateLike();
    updateComments();
    updateBookmark();
    actions.append(like, openComments, bookmark);
    if (post.kind === 'poll') card.append(pollBallot(post, t, lang, change, load));
    if (!post.mine && post.user_id !== profile?.id) {
      const report = button(t('report_content'), () => {
        if (!confirm(t('report_content'))) return;
        return change(report, async () => {
          await api('social/report', { body: { id: post.id } });
          await load();
        });
      }, 'chip');
      actions.append(report);
    }
    if (post.mine || post.canManage) {
      for (const [verb, title] of [['close', t('close_post')], ['delete', t('delete')]]) {
        if (verb === 'close' && post.closed) continue;
        const control = button(title, () => {
          if (!confirm(verb === 'delete' ? t('confirm_delete') : t('close_post'))) return;
          return change(control, async () => {
            await api('social/post-action', { body: { id: post.id, action: verb } });
            await Promise.all([refreshProfile(), load()]);
          });
        }, 'chip');
        actions.append(control);
      }
    }
    card.append(actions, notice, folderEditor, commentBox);
    return card;
  }

  function hide() {
    shown = false;
    ++listRequest;
    ++profileRequest;
    clearTimeout(searchTimer);
    posts.removeAttribute('aria-busy');
  }

  function resetScreen() {
    clearPost();
    clearFormNotices();
    postKind.value = 'post';
    postCategory.value = categories[0];
    categoryFilter.value = 'all';
    sortFilter.value = 'new';
    search.value = '';
    folder.value = '';
    view = 'all';
    publishing = undefined;
    for (const control of [title, field, postKind, postCategory, publish, ...poll.fields]) control.disabled = false;
    feedback(loadStatus);
    feedback(loadError);
    posts.replaceChildren();
  }

  return {
    show(language) {
      if (lang !== language) {
        hide();
        resetScreen();
      }
      lang = language;
      shown = true;
      localize();
      visibility.hidden = profile?.private === 0 || profile?.private === false;
      return Promise.all([refreshProfile(), load()]);
    },
    hide,
    reset() {
      hide();
      ++session;
      lang = undefined;
      profile = undefined;
      postRetries.clear();
      resetScreen();
      onCount?.(0);
    }
  };
}
