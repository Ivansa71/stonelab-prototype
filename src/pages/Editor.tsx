import { useState } from 'react';
import { ClipboardCheck, Eye, Send, Sparkles } from 'lucide-react';
import { CardPreview } from '../components/CardPreview';
import { Button, Empty, Hint, Modal, Section, Tag } from '../components/primitives';
import { WorkHeader } from '../components/workspace';
import { SortPhotos } from '../components/PhotoGallery';
import type { Fields, PageProps } from '../types';
import { fieldLabels, isEditable, missingFields, readyForReview } from '../utils/cards';
import { go, selected } from '../utils/workspace';

export function Editor({ state, act }: PageProps) {
  const { order, item, gallery } = selected(state);
  const [preview, setPreview] = useState(false);
  const editable = isEditable(item);
  const missing = missingFields(item);
  const disputes = order.photos.some((p) => !p.position);
  return <div className="desk-page">
    <WorkHeader state={state} act={act} screen="card" />
    {item.status === 'returned' && <Hint warning><strong>Комментарий согласующего.</strong> {item.comment}</Hint>}
    {!!missing.length && <Hint warning><strong>Нужно заполнить:</strong> {missing.map((field) => fieldLabels[field].toLowerCase()).join(', ')}.</Hint>}
    {disputes && editable && <Hint warning>Есть снимки без привязки. Уточните их в разделе «Разбор отчёта».</Hint>}
    <Section title="Характеристики" aside={<Tag tone="sage">Данные сделки</Tag>}>
      <div className="form-grid">
        {(Object.entries(fieldLabels) as [keyof Fields, string][]).map(([field, label]) => <label className={`field ${field === 'name' ? 'span-two' : ''}`} key={field}>
          {label}<input readOnly={!editable} aria-invalid={missing.includes(field)} value={item[field]}
            placeholder={field === 'size' ? 'Например, 1 200 × 500 × 20 мм' : 'Введите значение'}
            onChange={(e) => act({ type: 'field', key: field, value: e.target.value })} />
        </label>)}
        <label className="field">Номер сделки<input readOnly value={order.id} /></label>
      </div>
      <p className="field-help">На сайте отображается населённый пункт или согласованное публичное название объекта.</p>
    </Section>
    <Section title="Описание" aside={<Button icon={<Sparkles size={15} />} disabled={!editable} onClick={() => act({ type: 'describe' })}>Сгенерировать описание</Button>}>
      <textarea className="wide-input" aria-label="Описание изделия" rows={4} readOnly={!editable} value={item.description}
        placeholder="Добавьте описание из характеристик изделия" onChange={(e) => act({ type: 'field', key: 'description', value: e.target.value })} />
    </Section>
    <Section title="Галерея" aside={<Button variant="text" onClick={() => go(act, 'photos')}>Обработка фото</Button>}>
      {gallery.length ? <SortPhotos photos={gallery} /> : <Empty title="Галерея пока пуста"><Button onClick={() => go(act, 'report')}>К отчётам</Button></Empty>}
    </Section>
    <div className="actions end">
      <Button icon={<Eye size={17} />} onClick={() => setPreview(true)}>Предпросмотр сайта</Button>
      {editable ? <Button variant="primary" icon={<Send size={16} />} disabled={!readyForReview(order, item)} onClick={() => act({ type: 'submitReview' })}>На согласование</Button>
        : item.status !== 'waiting' && <Button variant="primary" icon={<ClipboardCheck size={16} />} onClick={() => go(act, 'review')}>К согласованию</Button>}
    </div>
    {editable && !item.description.trim() && <p className="field-help align-end">Для согласования добавьте описание изделия.</p>}
    {state.screen === 'card' && item.status === 'review' && <Hint>Карточка передана согласующему.</Hint>}
    {preview && <Modal title="Предпросмотр карточки сайта" onClose={() => setPreview(false)}><CardPreview key={item.id} item={item} gallery={gallery} /></Modal>}
  </div>;
}
