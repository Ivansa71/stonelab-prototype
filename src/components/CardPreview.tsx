import { useState } from 'react';
import type { Photo, Product } from '../types';
import { PhotoImage, PhotoThumbnails } from './PhotoGallery';

export function CardPreview({ item, gallery }: { item: Product; gallery: Photo[] }) {
  const [activeId, setActiveId] = useState('');
  const current = gallery.find((p) => p.id === activeId) ?? gallery[0];
  return <div className="public-card">
    {current && <div className="preview-image"><PhotoImage photo={current} /></div>}
    <PhotoThumbnails photos={gallery} active={current?.id} onSelect={setActiveId} />
    <div className="public-copy">
      <p className="eyebrow">{item.type}</p><h2>{item.name}</h2>
      {item.address && <p className="muted-text">{item.address}</p>}
      {item.description && <p>{item.description}</p>}
      <dl className="preview-facts">{[['Материал', item.material], ['Размеры', item.size], ['Цвет', item.color]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || '—'}</dd></div>)}</dl>
    </div>
  </div>;
}
