import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { markRead, sendMessage } from '../api/chats.js';
import Status from '../components/Status.jsx';
import { useAuth } from '../context/useAuth.js';
import { useAction } from '../hooks/useAction.js';
import { useFetch } from '../hooks/useFetch.js';
import { formatPrice } from '../utils/formatPrice.js';
import styles from './Chats.module.css';

const time = (iso) =>
  new Date(iso).toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
const shortDate = (iso) => {
  const d = new Date(iso);
  return d.toDateString() === new Date().toDateString() ? time(iso) : d.toLocaleDateString('uk-UA');
};
const tone = (id) => styles[`c${(Number(id) % 3) + 1}`];

// усе, що потрібно для відображення чату, рахуємо на клієнті
function describe(chat, user) {
  const messages = chat.messages ?? [];
  const last = messages[messages.length - 1] ?? null;
  const iAmBuyer = String(chat.buyerId) === String(user.id);
  const readUpTo = (chat.reads ?? {})[user.id] ?? 0;
  return {
    messages,
    last,
    partner: (iAmBuyer ? chat.sellerName : chat.buyerName) || 'Співрозмовник',
    partnerRole: iAmBuyer ? 'Продавець' : 'Покупець',
    updatedAt: last?.createdAt ?? chat.createdAt,
    unread: messages.filter((m) => String(m.fromUserId) !== String(user.id) && m.id > readUpTo).length,
  };
}

function Dialog({ chat, user, onChanged }) {
  const info = describe(chat, user);
  const { messages } = info;
  const lastId = messages.length ? messages[messages.length - 1].id : null;
  const send = useAction((text) => sendMessage(chat.id, user, text));
  const [text, setText] = useState('');
  const endRef = useRef(null);
  const readKey = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length]);

  // позначаємо повідомлення прочитаними
  useEffect(() => {
    if (info.unread === 0 || readKey.current === lastId) return;
    readKey.current = lastId;
    markRead(chat.id, user).then(onChanged).catch(() => {});
  }, [info.unread, lastId, chat.id, user, onChanged]);

  const submit = async (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    try {
      await send.run(value);
      setText('');
      onChanged();
    } catch {
      // текст помилки показуємо нижче (send.error)
    }
  };

  return (
    <section className={styles.dialog} aria-label={`Чат з ${info.partner}`}>
      <header className={styles.head}>
        <span className={`${styles.avatar} ${tone(chat.id)}`}>{info.partner.charAt(0).toUpperCase()}</span>
        <div>
          <strong>{info.partner}</strong>
          <small>{info.partnerRole}</small>
        </div>
      </header>

      <Link to={`/product/${chat.productId}`} className={styles.product}>
        <img src={chat.productImage} alt="" />
        <span>
          <strong>{chat.productTitle}</strong>
          <small>{formatPrice(chat.productPrice)}</small>
        </span>
      </Link>

      <div className={styles.messages}>
        {messages.length === 0 && <p className={styles.hint}>Повідомлень поки немає. Напишіть перше!</p>}
        <ol className={styles.thread}>
          {messages.map((m) => {
            const mine = String(m.fromUserId) === String(user.id);
            return (
              <li key={m.id} className={`${styles.msg} ${mine ? styles.me : styles.them}`}>
                <p>{m.text}</p>
                <time>{time(m.createdAt)}</time>
              </li>
            );
          })}
          <li ref={endRef} aria-hidden />
        </ol>
      </div>

      {send.error && (
        <p role="alert" className={styles.alert}>
          {send.error.message}
        </p>
      )}
      <form className={styles.compose} onSubmit={submit}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Напишіть повідомлення" aria-label="Повідомлення" maxLength={1000} />
        <button type="submit" disabled={!text.trim() || send.loading}>
          Надіслати
        </button>
      </form>
    </section>
  );
}

export default function Chats() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const selectMine = useCallback(
    (all) =>
      all
        .filter(
          (c) => String(c.buyerId) === String(user.id) || String(c.sellerId) === String(user.id)
        )
        .sort((a, b) => String(describe(b, user).updatedAt).localeCompare(String(describe(a, user).updatedAt))),
    [user]
  );
  const list = useFetch('/items?type=chat', { list: true, interval: 5000, select: selectMine });
  const chats = list.data ?? [];
  const activeId = params.get('chat') || chats[0]?.id || null;
  const active = chats.find((c) => String(c.id) === String(activeId)) ?? null;

  return (
    <main className={styles.page}>
      <aside className={styles.list} aria-label="Список чатів">
        <h1 className={styles.title}>Чати</h1>
        <Status loading={list.loading && !list.data} error={list.error} onRetry={list.refetch}>
          {chats.length === 0 && (
            <p className={styles.hint}>
              Чатів поки немає. Натисніть «Написати» на сторінці товару, щоб почати розмову з продавцем.
            </p>
          )}
          <ul>
            {chats.map((c) => {
              const info = describe(c, user);
              const current = String(c.id) === String(activeId);
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    className={`${styles.item} ${current ? styles.current : ''}`}
                    onClick={() => setParams({ chat: c.id })}
                  >
                    <span className={`${styles.avatar} ${tone(c.id)}`}>{info.partner.charAt(0).toUpperCase()}</span>
                    <span className={styles.meta}>
                      <span className={styles.row}>
                        <strong>{info.partner}</strong>
                        <time>{shortDate(info.updatedAt)}</time>
                      </span>
                      <span className={styles.about}>{c.productTitle}</span>
                      <span className={styles.row}>
                        <span className={styles.preview}>
                          {info.last
                            ? `${String(info.last.fromUserId) === String(user.id) ? 'Ви: ' : ''}${info.last.text}`
                            : 'Немає повідомлень'}
                        </span>
                        {!current && info.unread > 0 && <span className={styles.badge}>{info.unread}</span>}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Status>
      </aside>

      {active ? (
        <Dialog key={active.id} chat={active} user={user} onChanged={list.refetch} />
      ) : (
        <section className={styles.dialog}>
          <p className={styles.hint}>Оберіть чат зі списку.</p>
        </section>
      )}
    </main>
  );
}
