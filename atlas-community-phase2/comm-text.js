import { DATA } from './comm-demo-text.js';
import { translate, translations } from './comm-i18n.js';

export const languages = ['az', 'en', 'ru', 'tr', 'fr'];
const extras = {
  az: {
    invite_hint: 'Hesabına təyin edilmiş birdəfəlik kodu yaz.',
    feed_demo: 'Nümunə lent. Buradakı paylaşımlar yalnız bu tabda görünür.',
    in_room: 'Bu otaqda yazanlar', empty_chat: 'Bu otaqda hələ mesaj yoxdur.',
    unread_here: 'Oxunmamış mesajlar', all_chats: 'Bütün otaqlar',
    prev_page: 'Daha köhnə', next_page: 'Daha yeni', session_saved: 'Sessiya yeniləndi.',
    auth_expired: 'Sessiyanın müddəti bitib. Yenidən daxil ol.',
    disconnect_confirm: 'Community hesabından çıxırsan?', read_only: 'Yalnız oxuma',
    split_wide: 'İkinci otağı açmaq üçün daha geniş ekran istifadə et.',
    total_posts: 'Post sayı demo lentinə aiddir.',
    unavailable_msg: 'Mesaj əlçatan deyil.', inbox_empty: 'Bildiriş yoxdur.',
    notice_reply: 'Cavab', notice_thread: 'Müzakirə', notice_mention: 'Ad çəkmə', notice_reaction: 'Reaksiya'
  },
  en: {
    invite_hint: 'Enter the one-time code assigned to your account.',
    feed_demo: 'Sample feed. Posts are visible only in this tab.',
    in_room: 'People who posted here', empty_chat: 'There are no messages in this room yet.',
    unread_here: 'Unread messages', all_chats: 'All rooms',
    prev_page: 'Older', next_page: 'Newer', session_saved: 'Session updated.',
    auth_expired: 'Your session expired. Sign in again.',
    disconnect_confirm: 'Sign out of Community?', read_only: 'Read only',
    split_wide: 'Use a wider screen to open a second room.',
    total_posts: 'The post count is for the sample feed.',
    unavailable_msg: 'This message is unavailable.', inbox_empty: 'No notifications.',
    notice_reply: 'Reply', notice_thread: 'Thread', notice_mention: 'Mention', notice_reaction: 'Reaction'
  },
  ru: {
    invite_hint: 'Введи одноразовый код, выданный для твоего аккаунта.',
    feed_demo: 'Демонстрационная лента. Записи видны только в этой вкладке.',
    in_room: 'Авторы в этой комнате', empty_chat: 'В этой комнате пока нет сообщений.',
    unread_here: 'Непрочитанные сообщения', all_chats: 'Все комнаты',
    prev_page: 'Старше', next_page: 'Новее', session_saved: 'Сеанс обновлён.',
    auth_expired: 'Сеанс истёк. Войди снова.',
    disconnect_confirm: 'Выйти из сообщества?', read_only: 'Только чтение',
    split_wide: 'Для второй комнаты нужен более широкий экран.',
    total_posts: 'Счётчик записей относится к демоленте.',
    unavailable_msg: 'Сообщение недоступно.', inbox_empty: 'Уведомлений нет.',
    notice_reply: 'Ответ', notice_thread: 'Обсуждение', notice_mention: 'Упоминание', notice_reaction: 'Реакция'
  },
  tr: {
    invite_hint: 'Hesabına atanmış tek kullanımlık kodu gir.',
    feed_demo: 'Örnek akış. Paylaşımlar yalnızca bu sekmede görünür.',
    in_room: 'Bu odada yazanlar', empty_chat: 'Bu odada henüz mesaj yok.',
    unread_here: 'Okunmamış mesajlar', all_chats: 'Tüm odalar',
    prev_page: 'Daha eski', next_page: 'Daha yeni', session_saved: 'Oturum güncellendi.',
    auth_expired: 'Oturumun sona erdi. Tekrar giriş yap.',
    disconnect_confirm: 'Topluluk hesabından çıkılsın mı?', read_only: 'Salt okunur',
    split_wide: 'İkinci odayı açmak için daha geniş bir ekran kullan.',
    total_posts: 'Paylaşım sayısı örnek akışa aittir.',
    unavailable_msg: 'Mesaj kullanılamıyor.', inbox_empty: 'Bildirim yok.',
    notice_reply: 'Yanıt', notice_thread: 'Konu', notice_mention: 'Bahsetme', notice_reaction: 'Tepki'
  },
  fr: {
    invite_hint: 'Saisis le code à usage unique attribué à ton compte.',
    feed_demo: 'Fil de démonstration. Les publications restent dans cet onglet.',
    in_room: 'Auteurs dans ce salon', empty_chat: 'Aucun message dans ce salon.',
    unread_here: 'Messages non lus', all_chats: 'Tous les salons',
    prev_page: 'Plus anciens', next_page: 'Plus récents', session_saved: 'Session mise à jour.',
    auth_expired: 'Ta session a pris fin. Reconnecte-toi.',
    disconnect_confirm: 'Se déconnecter de la communauté ?', read_only: 'Lecture seule',
    split_wide: 'Utilise un écran plus large pour ouvrir un deuxième salon.',
    total_posts: 'Le compteur concerne le fil de démonstration.',
    unavailable_msg: 'Ce message est indisponible.', inbox_empty: 'Aucune notification.',
    notice_reply: 'Réponse', notice_thread: 'Discussion', notice_mention: 'Mention', notice_reaction: 'Réaction'
  }
};

export const text = (lang, key, values) => extras[lang]?.[key] ?? translate(lang, key, values);
export const errorText = (lang, key) => text(lang, Object.hasOwn(translations[lang], key) ? key : 'generic_error');

export function applyLanguage(lang) {
  const labels = DATA[lang].ui;
  document.documentElement.lang = lang;
  for (const item of document.querySelectorAll('[data-k]')) item.textContent = labels[item.dataset.k];
  for (const item of document.querySelectorAll('[data-l]')) {
    const selected = item.dataset.l === lang;
    item.classList.toggle('on', selected);
    item.setAttribute('aria-pressed', String(selected));
  }
  document.getElementById('in').placeholder = labels.ph;
  document.getElementById('in').setAttribute('aria-label', labels.ph);
  document.getElementById('pIn').placeholder = labels.pph;
}
