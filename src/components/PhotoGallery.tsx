import { ArrowDown, ArrowUp, Star } from 'lucide-react';
import type { Photo } from '../types';
import { Button } from './primitives';

export function PhotoImage({ photo, original = false, edited = false }: { photo: Photo; original?: boolean; edited?: boolean }) {
  const retouched = edited || (!original && photo.version === 'edited');
  return <img className={retouched ? `retouched retouch-${photo.attempts % 2}` : ''} src={photo.src} alt={photo.name} />;
}

export function SortPhotos({ photos, active, onSelect, onMove, onCover, original = false }: {
  photos: Photo[]; active?: string; onSelect?: (id: string) => void;
  onMove?: (id: string, delta: number) => void; onCover?: (id: string) => void; original?: boolean;
}) {
  return <div className="sort-grid">
    {photos.map((p, i) => <div key={p.id} className={`sort-item ${active === p.id ? 'selected' : ''}`}>
      {onSelect ? <button className="sort-image" type="button" onClick={() => onSelect(p.id)} aria-label={`Показать: ${p.name}`} aria-pressed={active === p.id}><PhotoImage photo={p} original={original} /></button>
        : <div className="sort-image"><PhotoImage photo={p} original={original} /></div>}
      <div className="sort-caption"><span>{i + 1}. {p.name}</span>{i === 0 && !original && <Star size={13} fill="currentColor" aria-label="Главное фото" />}</div>
      {(onMove || onCover) && <div className="sort-buttons">
        {onMove && <><Button className="icon-button" disabled={i === 0} aria-label={`Выше: ${p.name}`} icon={<ArrowUp size={14} />} onClick={() => onMove(p.id, -1)} />
          <Button className="icon-button" disabled={i === photos.length - 1} aria-label={`Ниже: ${p.name}`} icon={<ArrowDown size={14} />} onClick={() => onMove(p.id, 1)} /></>}
        {onCover && <Button className="icon-button" disabled={i === 0} aria-label={`Сделать главным: ${p.name}`} icon={<Star size={14} />} onClick={() => onCover(p.id)} />}
      </div>}
    </div>)}
  </div>;
}

export function PhotoThumbnails({ photos, active, onSelect, original = false }: {
  photos: Photo[]; active?: string; onSelect: (id: string) => void; original?: boolean;
}) {
  if (photos.length < 2) return null;

  return <div className="mini-gallery">{photos.map((p) =>
    <button key={p.id} className={active === p.id ? 'selected' : ''} type="button" onClick={() => onSelect(p.id)} aria-label={p.name}>
      <PhotoImage photo={p} original={original} />
    </button>,
  )}</div>;
}
