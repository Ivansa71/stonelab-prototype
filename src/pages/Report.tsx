import { useState } from 'react';
import { ClipboardList, FileImage, Package, Plus, Sparkles } from 'lucide-react';
import { Button, Modal, Section, SelectBox, Tag } from '../components/primitives';
import { StatusTag, WorkHeader } from '../components/workspace';
import { PhotoImage } from '../components/PhotoGallery';
import type { PageProps } from '../types';
import { go, selected } from '../utils/workspace';

export function Report({ state, act }: PageProps) {
  const { order, item } = selected(state);
  const [zoom, setZoom] = useState('');
  const photo = order.photos.find((p) => p.id === zoom);
  const pending = order.reports.some((r) => !r.analyzed);
  const analyzed = order.reports.filter((r) => r.analyzed).flatMap((r) => r.photoIds);
  const disputes = order.photos.filter((p) => analyzed.includes(p.id) && !p.position);
  const openNew = () => { go(act, 'install', order.id); act({ type: 'input', value: order.id }); };
  return <div className="desk-page">
    <WorkHeader state={state} act={act} screen="report" />
    <Section title="Фотоотчёты" aside={<Tag tone="sage">{order.reports.length} из {order.visits} плановых</Tag>}>
      {order.reports.length ? <div className="report-list">{order.reports.map((r) => <div className="list-item" key={r.id}>
        <span className="tile-icon sage"><ClipboardList size={17} /></span><div><strong>Выезд №{r.id.split('/')[1]} · {r.photoIds.length} фото</strong><small>{r.comment || 'Без комментария'} · {r.time}</small></div><Tag tone={r.analyzed ? 'green' : 'blue'} dot>{r.analyzed ? 'Разобран' : 'Принят'}</Tag>
      </div>)}</div> : <p className="muted-text">По этой сделке ещё нет отчётов.</p>}
      <div className="actions">
        {pending && <Button variant="primary" icon={<Sparkles size={16} />} onClick={() => act({ type: 'analyze' })}>Разобрать отчёт</Button>}
        <Button icon={<Plus size={16} />} onClick={openNew}>{order.reports.length ? 'Добавить выезд' : 'Загрузить фотоотчёт'}</Button>
      </div>
    </Section>
    {!!order.photos.length && <Section title="Фотографии с выездов" aside={<Tag>{order.photos.length} фото</Tag>}>
      <div className="report-gallery">{order.photos.map((p) => <button key={p.id} type="button" onClick={() => setZoom(p.id)}>
        <PhotoImage photo={p} original /><span>{p.name}</span><small>{!analyzed.includes(p.id) ? 'Ожидает разбора' : order.products.find((product) => product.id === p.position)?.type || 'Требует привязки'}</small>
      </button>)}</div>
    </Section>}
    {!!disputes.length && <Section title="Спорные фотографии" aside={<Tag tone="amber" dot>{disputes.length} к проверке</Tag>}>
      {disputes.map((p) => <div className="list-item dispute" key={p.id}>
        <img src={p.src} alt={p.name} /><div><strong>{p.name}</strong><small>Нужно подтвердить позицию</small></div>
        <SelectBox label={`Назначить изделие: ${p.name}`} value="" onChange={(id) => act({ type: 'assign', photo: p.id, product: id })}>
          <option value="" disabled>Назначить изделие</option>
          {order.products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
        </SelectBox>
      </div>)}
    </Section>}
    <Section title="Изделия в заказе">
      <div className="report-list">{order.products.map((p) => <button className={`list-item selectable ${item.id === p.id ? 'is-selected' : ''}`} key={p.id} type="button" onClick={() => act({ type: 'product', id: p.id })} aria-pressed={item.id === p.id}>
        <span className="tile-icon"><Package size={16} /></span><div><strong>{p.name}</strong><small>{p.gallery.length ? `${p.gallery.length} фото в галерее` : 'Фото появятся после выезда'}</small></div><StatusTag status={p.status} />
      </button>)}</div>
    </Section>
    <div className="actions end"><Button variant="primary" disabled={!item.gallery.length || pending || !!disputes.length} icon={<FileImage size={16} />} onClick={() => go(act, 'photos')}>К обработке фото</Button></div>
    {photo && <Modal title={photo.name} onClose={() => setZoom('')}><div className="preview-image"><PhotoImage photo={photo} original /></div></Modal>}
  </div>;
}
