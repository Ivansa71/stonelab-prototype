import { Check, ChevronRight, Package } from 'lucide-react';
import type { ActivityEvent, PageProps, Status } from '../types';
import { statuses } from '../utils/cards';
import { go, selected } from '../utils/workspace';
import { SelectBox, Tag } from './primitives';

export function StatusTag({ status }: { status: Status }) {
  const [label, tone] = statuses[status];
  return <Tag tone={tone} dot>{label}</Tag>;
}

export function Activity({ events }: { events: ActivityEvent[] }) {
  return events.length ? <div className="activity">{events.map((event, i) => <div className="activity-row" key={`${event.text}-${i}`}>
    <span className="activity-symbol"><Check size={13} /></span><div><p>{event.text}</p><small>{event.time}</small></div>
  </div>)}</div> : <p className="muted-text">Изменения появятся здесь.</p>;
}

const screenTitles = {
  report: ['Разбор монтажного отчёта', 'Распределите фотографии по установленным изделиям.'],
  photos: ['Обработка фотографий', 'Сравните версии и соберите галерею карточки.'],
  card: ['Карточка изделия', 'Проверьте характеристики и текст перед согласованием.'],
  review: ['Согласование карточки', 'Проверьте карточку перед выгрузкой на сайт.'],
  export: ['Публикация на сайте', 'Черновик WordPress, рабочая таблица и ссылка в Битрикс24.'],
};

export function WorkHeader({ state, act, screen }: PageProps & { screen: keyof typeof screenTitles }) {
  const { order, item } = selected(state);
  const [title, subtitle] = screenTitles[screen];
  return <>
    <div className="work-heading"><div><p className="eyebrow">Сделка №{order.id} <ChevronRight size={13} /> {order.city}</p><h1>{title}</h1><p>{subtitle}</p></div>
      <SelectBox label="Выбрать сделку" value={order.id} onChange={(id) => go(act, screen, id)}>
        {state.orders.map((o) => <option key={o.id} value={o.id}>№{o.id} · {o.name}</option>)}
      </SelectBox>
    </div>
    {screen !== 'report' && <div className="work-item">
      <div><Package size={17} />{order.products.length > 1
        ? <SelectBox label="Выбрать изделие" value={item.id} onChange={(id) => act({ type: 'product', id })}>
            {order.products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </SelectBox> : <strong>{item.name}</strong>}</div>
      <StatusTag status={item.status} />
    </div>}
  </>;
}
