import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { updateProduct } from '../api/products.js';
import { useAuth } from '../context/useAuth.js';
import { useFetch } from '../hooks/useFetch.js';
import { formatPrice } from '../utils/formatPrice.js';
import Button from './Button.jsx';
import { EditListingDialog, PromoDialog } from './ListingDialogs.jsx';
import ListingItem from './ListingItem.jsx';
import Status from './Status.jsx';
import Tabs from './Tabs.jsx';
import styles from './MyListings.module.css';

const MODERATION_MS = 15000; // імітація модерації: через 15 с оголошення стає активним
const TABS = [
  { key: 'active', label: 'Активні' },
  { key: 'moderation', label: 'На модерації' },
  { key: 'inactive', label: 'Неактивні' },
];
const STATUS = {
  active: { label: 'Активно', className: 'active' },
  moderation: { label: 'На модерації', className: 'moderation' },
  inactive: { label: 'Неактивне', className: 'inactive' },
};
const EMPTY_TEXT = {
  active: 'Активних оголошень поки немає.',
  moderation: 'Оголошень на модерації немає.',
  inactive: 'Неактивних оголошень немає.',
};

export default function MyListings() {
  const { user } = useAuth();
  const location = useLocation();
  const selectMine = useCallback(
    (all) => all.filter((p) => String(p.ownerId) === String(user.id)).sort((a, b) => Number(b.id) - Number(a.id)),
    [user.id]
  );
  const { data, loading, error, refetch } = useFetch('/items?type=product', {
    list: true,
    select: selectMine,
    interval: 8000,
  });
  const [tab, setTab] = useState('active');
  const [dialog, setDialog] = useState(null); // { type: 'promo' | 'edit', id }
  const [notice, setNotice] = useState(location.state?.notice ?? '');
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);
  const activating = useRef(new Set());

  const listings = data ?? [];
  const tabs = TABS.map((t) => ({ ...t, count: listings.filter((l) => l.status === t.key).length }));
  const visible = listings.filter((l) => l.status === tab);
  const target = dialog ? listings.find((l) => l.id === dialog.id) : null;

  // «модерація»: нові оголошення стають активними через 15 секунд
  useEffect(() => {
    const stale = listings.filter(
      (l) =>
        l.status === 'moderation' &&
        Date.now() - Number(l.createdAt) > MODERATION_MS &&
        !activating.current.has(l.id)
    );
    if (stale.length === 0) return;
    stale.forEach((l) => activating.current.add(l.id));
    Promise.all(stale.map((l) => updateProduct(l.id, { status: 'active' })))
      .then(refetch)
      .catch(() => {});
  }, [listings, refetch]);

  // PUT у MockAPI, потім оновлення списку
  const update = async (id, patch, message) => {
    setFailure('');
    setBusy(true);
    try {
      await updateProduct(id, patch);
      setNotice(message);
      setDialog(null);
      refetch();
    } catch (err) {
      setFailure(err.message);
    } finally {
      setBusy(false);
    }
  };

  const changeTab = (key) => {
    setTab(key);
    setNotice('');
    setFailure('');
  };

  const renderActions = (l) => (
    <>
      {l.status === 'active' && (
        <Button variant="green" disabled={busy} onClick={() => setDialog({ type: 'promo', id: l.id })}>
          Рекламувати
        </Button>
      )}
      <Button disabled={busy} onClick={() => setDialog({ type: 'edit', id: l.id })}>
        Редагувати
      </Button>
      {l.status === 'active' && (
        <Button variant="outline" disabled={busy} onClick={() => update(l.id, { status: 'inactive' }, `«${l.title}» перенесено до неактивних.`)}>
          Деактивувати
        </Button>
      )}
      {l.status === 'inactive' && (
        <Button variant="outline" disabled={busy} onClick={() => update(l.id, { status: 'active' }, `«${l.title}» знову активне.`)}>
          Активувати
        </Button>
      )}
    </>
  );

  return (
    <>
      <h1>Мої оголошення</h1>
      <Tabs tabs={tabs} active={tab} onChange={changeTab} label="Статус оголошень" />
      {notice && (
        <p role="status" className={styles.notice}>
          {notice}
        </p>
      )}
      {failure && (
        <p role="alert" className={styles.failure}>
          {failure}
        </p>
      )}

      <div role="tabpanel" className={styles.list}>
        <Status loading={loading && !data} error={error} onRetry={refetch}>
          {visible.length === 0 ? (
            <div className={styles.empty}>
              <p>{EMPTY_TEXT[tab]}</p>
              {tab === 'active' && (
                <Button variant="green" to="/create">
                  Створити оголошення
                </Button>
              )}
            </div>
          ) : (
            visible.map((l) => (
              <ListingItem key={l.id} image={l.image} title={l.title} price={formatPrice(l.price)} actions={renderActions(l)}>
                <strong className={styles[STATUS[l.status].className]}>{STATUS[l.status].label}</strong>
                <small>
                  Переглядів: {l.views} · В обраному: {l.favorites}
                </small>
                {l.promo?.label && (
                  <span className={styles.promo}>
                    {l.promo.label} до {new Date(l.promo.until).toLocaleDateString('uk-UA')}
                  </span>
                )}
                <Link to={`/product/${l.id}`}>Переглянути на сайті</Link>
              </ListingItem>
            ))
          )}
        </Status>
      </div>

      {target && dialog.type === 'promo' && (
        <PromoDialog
          listing={target}
          onClose={() => setDialog(null)}
          onConfirm={(plan) =>
            update(target.id, { promo: { label: plan.label, days: plan.days } }, `Оголошення «${target.title}» рекламується: ${plan.label}.`)
          }
        />
      )}
      {target && dialog.type === 'edit' && (
        <EditListingDialog
          listing={target}
          onClose={() => setDialog(null)}
          onSave={(body) => update(target.id, body, `Зміни до «${body.title}» збережено.`)}
        />
      )}
    </>
  );
}
