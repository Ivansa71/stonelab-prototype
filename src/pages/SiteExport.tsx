import { useState } from 'react';
import { ArrowDownToLine, ArrowUpRight, Globe2, Link2, MessageCircle, RefreshCw, Table2 } from 'lucide-react';
import { CardPreview } from '../components/CardPreview';
import { Button, Hint, Modal, Tag } from '../components/primitives';
import { WorkHeader } from '../components/workspace';
import type { PageProps } from '../types';
import { go, selected } from '../utils/workspace';

export function Export({ state, act }: PageProps) {
  const { order, item, gallery } = selected(state);
  const [preview, setPreview] = useState<'draft' | 'sheet' | 'live' | null>(null);
  const record = item.export;
  const ready = ['approved', 'draft', 'published'].includes(item.status);
  const published = item.status === 'published';
  const systems = [
    { name: 'WordPress', icon: Globe2, text: record ? `Запись ${record.draftId} · версия ${record.revision}` : 'Карточка будет создана как черновик.', label: published ? 'Опубликовано' : record ? 'Черновик создан' : 'Ожидает выгрузки', key: 'draft' as const },
    { name: 'Google Sheets', icon: Table2, text: record ? `Строка ${record.sheetKey} · ${record.photoNames.length} фото` : 'Характеристики и ссылки на фотографии.', label: record ? 'Строка записана' : 'Ожидает выгрузки', key: 'sheet' as const },
    { name: 'Битрикс24', icon: Link2, text: record?.liveUrl ?? 'Ссылка вернётся в CRM после публикации.', label: record?.liveUrl ? 'Ссылка передана' : 'Ожидает публикации', key: 'live' as const },
  ];
  return <div className="desk-page">
    <WorkHeader state={state} act={act} screen="export" />
    {!ready && <Hint warning>Сначала получите одобрение карточки.</Hint>}
    <div className="export-list">{systems.map(({ name, icon: Icon, text, label, key }) => <div className="integration-card" key={name}>
      <span className="tile-icon sage"><Icon size={21} /></span><div><strong>{name}</strong><p>{text}</p></div>
      <Tag tone={record && (key !== 'live' || !!record.liveUrl) ? 'green' : 'muted'} dot>{label}</Tag>
      {record && (key !== 'live' || record.liveUrl) && <Button variant="text" aria-label={`Открыть ${name}`} icon={<ArrowUpRight size={18} />} onClick={() => setPreview(key)} />}
    </div>)}</div>
    {record && <div className="section-card export-draft">
      <span className="eyebrow">{published ? 'Адрес опубликованной карточки' : 'Адрес черновика'}</span>
      <Button variant="text" icon={<Link2 size={15} />} onClick={() => setPreview(published ? 'live' : 'draft')}>
        {published && record.liveUrl ? record.liveUrl.replace('https://', '') : `wp.stonelab.example/drafts/${record.draftId}`}
      </Button>
      <p>При повторной выгрузке обновляются запись {record.draftId} и строка {record.sheetKey}.</p>
    </div>}
    <div className="actions end">
      {!ready && <Button variant="primary" onClick={() => go(act, 'review')}>К согласованию</Button>}
      {ready && <Button variant={record ? 'secondary' : 'primary'} icon={record ? <RefreshCw size={16} /> : <ArrowDownToLine size={17} />} onClick={() => act({ type: 'export' })}>{record ? 'Повторить выгрузку' : 'Создать черновик WordPress'}</Button>}
      {item.status === 'draft' && <Button variant="primary" icon={<Globe2 size={17} />} onClick={() => act({ type: 'publish' })}>Опубликовать вручную</Button>}
      {item.status === 'published' && <Button variant="primary" icon={<MessageCircle size={17} />} onClick={() => {
        go(act, 'social');
        if (state.post.status === 'draft' && !state.post.products.includes(item.id)) act({ type: 'postProduct', id: item.id });
      }}>Подготовить пост</Button>}
    </div>
    {preview && record && <Modal title={preview === 'sheet' ? 'Запись в рабочей таблице' : preview === 'live' ? 'Опубликованная карточка' : 'Черновик WordPress'} onClose={() => setPreview(null)}>
      {preview === 'sheet' ? <dl className="sheet-preview">
        {[
          ['Ключ строки', record.sheetKey], ['Номер сделки', order.id], ['Изделие', item.name],
          ['Материал', item.material], ['Размеры', item.size], ['Сайт', record.liveUrl ?? 'Ожидает публикации'],
        ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        <div><dt>Фотографии</dt><dd>{gallery.map((p) => <a key={p.id} href={p.src} target="_blank" rel="noreferrer">{p.name}</a>)}</dd></div>
      </dl> : <CardPreview item={item} gallery={gallery} />}
    </Modal>}
  </div>;
}
