import { DATA } from './comm-demo-text.js';
import { button, find, node } from './comm-dom.js';
import { text } from './comm-text.js';

export function sampleFeed({ onCount }) {
  const posts = find('#posts');
  const field = find('#pIn');
  const file = find('#pFile');
  const preview = find('#prev');
  const notice = node('p', 'sub');
  field.before(notice);
  const store = new Map();
  let lang, attachment;

  function entries() {
    if (!store.has(lang)) {
      const seed = DATA[lang];
      store.set(lang, [{ author: seed.n[0], text: seed.p, likes: 12, comments: [{ name: seed.n[1], value: seed.pc }] }]);
    }
    return store.get(lang);
  }

  function render(animate) {
    const locale = DATA[lang];
    const items = entries();
    posts.replaceChildren();
    for (const post of items) {
      const card = node('article', post === animate ? 'post new' : 'post');
      const line = node('div', 'mt');
      const avatar = node('div', 'av', [...post.author][0]);
      avatar.style.background = post.own ? '#f472b6' : '#7c5cff';
      const heading = node('div');
      heading.append(node('b', '', post.author), node('div', 'sub', locale.ui.rank));
      line.append(avatar, heading);
      card.append(line, node('div', 'tx', post.text));
      if (post.image) {
        const image = node('img');
        image.alt = locale.ui.img;
        image.src = post.image;
        card.append(image);
      }
      const actions = node('div', 'acts');
      const like = button('♥ ' + post.likes + ' ' + locale.ui.like, () => {
        post.liked = !post.liked;
        post.likes += post.liked ? 1 : -1;
        like.textContent = '♥ ' + post.likes + ' ' + locale.ui.like;
        like.classList.toggle('on', Boolean(post.liked));
        like.setAttribute('aria-pressed', String(Boolean(post.liked)));
      }, post.liked ? 'on' : '');
      like.setAttribute('aria-pressed', String(Boolean(post.liked)));
      const comments = node('div', 'cms');
      comments.hidden = !post.open;
      const open = button('💬 ' + post.comments.length + ' ' + locale.ui.comment, () => {
        post.open = !post.open;
        comments.hidden = !post.open;
        open.setAttribute('aria-expanded', String(post.open));
      }, '');
      open.setAttribute('aria-expanded', String(Boolean(post.open)));
      actions.append(like, open);
      const showComment = ({ name, value }) => {
        const row = node('div', 'cm');
        row.append(node('b', '', name), ' ' + value);
        return row;
      };
      for (const comment of post.comments) comments.append(showComment(comment));
      const form = node('form', 'cin');
      const message = node('input');
      message.setAttribute('aria-label', locale.ui.cph);
      message.placeholder = locale.ui.cph;
      message.maxLength = 700;
      const send = node('button', 'btn', locale.ui.send);
      send.type = 'submit';
      form.append(message, send);
      form.addEventListener('submit', event => {
        event.preventDefault();
        if (!message.value.trim()) return;
        const comment = { name: locale.n[2], value: message.value.trim() };
        post.comments.push(comment);
        form.before(showComment(comment));
        message.value = '';
        open.textContent = '💬 ' + post.comments.length + ' ' + locale.ui.comment;
      });
      comments.append(form);
      card.append(actions, comments);
      posts.append(card);
    }
    onCount(items.filter(post => post.own).length);
  }

  function clearPreview() {
    file.value = '';
    preview.removeAttribute('src');
    preview.hidden = true;
  }

  file.addEventListener('change', () => {
    const selected = file.files[0];
    if (attachment) URL.revokeObjectURL(attachment);
    attachment = null;
    if (!selected || !/^image\/(jpeg|png|webp|gif|avif)$/.test(selected.type) || selected.size > 5 * 1024 * 1024) {
      clearPreview();
      return;
    }
    attachment = URL.createObjectURL(selected);
    preview.src = attachment;
    preview.hidden = false;
  });
  find('#pBtn').addEventListener('click', () => {
    if (!lang || (!field.value.trim() && !attachment)) return;
    const postsForLanguage = entries();
    const post = { author: DATA[lang].n[2], text: field.value.trim(), image: attachment, likes: 0, comments: [], own: true };
    if (postsForLanguage.length >= 30) {
      const removed = postsForLanguage.pop();
      if (removed.image) URL.revokeObjectURL(removed.image);
    }
    postsForLanguage.unshift(post);
    field.value = '';
    attachment = null;
    clearPreview();
    render(post);
  });
  field.maxLength = 2400;

  return {
    show(language) {
      if (lang !== language) {
        if (attachment) URL.revokeObjectURL(attachment);
        attachment = null;
        field.value = '';
        clearPreview();
      }
      lang = language;
      notice.textContent = text(lang, 'feed_demo');
      render();
    },
    reset() {
      if (attachment) URL.revokeObjectURL(attachment);
      for (const items of store.values()) for (const post of items) {
        if (post.image) URL.revokeObjectURL(post.image);
      }
      store.clear();
      lang = undefined;
      attachment = null;
      field.value = '';
      clearPreview();
      posts.replaceChildren();
      onCount(0);
    }
  };
}
