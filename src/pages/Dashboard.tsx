import { ArrowUpRight, ChevronRight, ClipboardCheck, ClipboardList, Clock3, Globe2, LayoutGrid, Plus } from 'lucide-react';
import { heroPhoto } from '../mocks/fixtures';
import { Button, Section, Tag } from '../components/primitives';
import { Activity, StatusTag } from '../components/workspace';
import type { Order, PageProps, Product, Screen } from '../types';
import { isEditable, missingFields } from '../utils/cards';
import { go } from '../utils/workspace';

export function Dashboard({ state, act }: PageProps) {
  const products = state.orders.flatMap((o) => o.products);
  const editing = products.filter(isEditable);
  const review = products.filter((p) => p.status === 'review');
  const published = products.filter((p) => p.status === 'published');
  const attention = state.orders.filter((o) => o.products.some((p) => p.status !== 'published')).length;
  const orderFor = (p?: Product) => p ? state.orders.find((o) => o.products.includes(p))?.id : undefined;
  const enter = (screen: Screen, p?: Product) => {
    go(act, screen, orderFor(p));
    if (p) act({ type: 'product', id: p.id });
  };
  const kpis = [
    { label: 'Монтажные отчёты', value: state.orders.reduce((n, o) => n + o.reports.length, 0), icon: ClipboardList, tone: 'sage', run: () => go(act, 'report', state.orders.find((o) => o.reports.some((r) => !r.analyzed))?.id ?? '10484') },
    { label: 'В обработке', value: editing.length, icon: LayoutGrid, tone: 'sand', run: () => enter('card', editing[0]) },
    { label: 'На согласовании', value: review.length, icon: ClipboardCheck, tone: 'blue', run: () => enter('review', review[0]) },
    { label: 'Опубликовано', value: published.length, icon: Globe2, tone: 'green', run: () => enter('export', published[0]) },
  ];
  return <div className="dashboard">
    <section className="dashboard-hero">
      <img src={heroPhoto} alt="Кухонный остров из светлого камня" />
      <div className="hero-copy">
        <h1>От монтажа<br />до публикации</h1>
        <p>Фотоотчёты, карточки изделий и контент<br className="desktop-break" /> для соцсети в одном пространстве.</p>
        <Button className="hero-button" icon={<Plus size={17} />} onClick={() => go(act, 'install')}>Новый фотоотчёт</Button>
      </div>
    </section>
    <section className="overview">
      <div className="overview-head"><h2>Обзор работы</h2><span>Заказы StoneLab</span></div>
      <div className="metric-grid">{kpis.map(({ label, value, icon: Icon, tone, run }) => <button type="button" className="metric" key={label} onClick={run}>
        <div className="metric-top"><span className={`tile-icon ${tone}`}><Icon size={17} /></span><ArrowUpRight size={15} className="metric-link" /></div>
        <strong>{String(value).padStart(2, '0')}</strong><span className="metric-label">{label}</span>
      </button>)}</div>
    </section>
    <div className="dashboard-details">
      <Section title="Заказы" aside={<span className="muted-text">{attention} требуют внимания</span>}>
        <div className="orders-table">
          <div className="order-head"><span>Сделка</span><span>Статус</span><span /></div>
          {[state.orders[1], state.orders[2], state.orders[0]].map((o) => <OrderRow key={o.id} order={o} act={act} />)}
        </div>
      </Section>
      <Section title="Последние действия" aside={<Clock3 size={17} className="muted-text" />}>
        <Activity events={state.activity.slice(0, 3)} />
      </Section>
    </div>
  </div>;
}

function OrderRow({ order, act }: { order: Order; act: PageProps['act'] }) {
  const incomplete = order.products.find((p) => isEditable(p) && missingFields(p).length);
  const pending = order.reports.some((r) => !r.analyzed);
  const waiting = order.products.some((p) => p.status === 'waiting');
  const disputed = order.photos.some((p) => !p.position);
  const p = order.products.find((item) => item.status !== 'waiting') ?? order.products[0];
  const screen = incomplete ? 'card' : pending || disputed || waiting ? 'report'
    : p.status === 'review' ? 'review' : ['published', 'draft', 'approved'].includes(p.status) ? 'export' : 'card';
  return <button className="order-row" type="button" onClick={() => { go(act, screen, order.id); act({ type: 'product', id: incomplete?.id ?? p.id }); }}>
    <span className="order-name"><img src={order.cover} alt="" /><span><strong>№{order.id}</strong><small>{order.name}</small></span></span>
    <span>{incomplete ? <Tag tone="amber" dot>{missingFields(incomplete).includes('size') ? 'Нет размеров' : 'Неполные данные'}</Tag> : pending ? <Tag tone="sage" dot>Новый отчёт</Tag>
      : disputed ? <Tag tone="amber" dot>Спорные фото</Tag> : waiting ? <Tag tone="muted" dot>{order.reports.length ? 'Ждёт выезда' : 'Ждёт отчёта'}</Tag>
        : <StatusTag status={p.status} />}</span>
    <ChevronRight size={17} />
  </button>;
}
