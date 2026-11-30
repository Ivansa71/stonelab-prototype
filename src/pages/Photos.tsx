import { ArrowLeft, FileText, RefreshCw, Sparkles } from 'lucide-react';
import { Button, Empty, Hint, Section, Tag } from '../components/primitives';
import { WorkHeader } from '../components/workspace';
import { PhotoImage, SortPhotos } from '../components/PhotoGallery';
import type { PageProps } from '../types';
import { isEditable } from '../utils/cards';
import { go, selected } from '../utils/workspace';

export function Photos({ state, act }: PageProps) {
  const { item, gallery } = selected(state);
  const photo = gallery.find((p) => p.id === state.activePhoto) ?? gallery[0];
  const editable = isEditable(item);
  return <div className="desk-page">
    <WorkHeader state={state} act={act} screen="photos" />
    {photo ? <>
      <Section title="Сравнение версий" aside={photo.attempts > 0 ? <Tag tone="green" dot>Обработка №{photo.attempts}</Tag> : <Tag>Исходные фото</Tag>}>
        <div className="comparison">
          <figure><div><PhotoImage photo={photo} original /></div><figcaption>Оригинал</figcaption></figure>
          <figure><div>{photo.attempts ? <PhotoImage photo={photo} edited /> : <span><Sparkles size={24} />Здесь появится результат</span>}</div><figcaption>После ретуши</figcaption></figure>
        </div>
        <div className="actions between">
          <div className="segmented version-tabs" aria-label="Версия для сайта">
            <Button className={photo.version === 'original' ? 'active' : ''} disabled={!editable} onClick={() => act({ type: 'version', id: photo.id, version: 'original' })}>Оригинал</Button>
            <Button className={photo.version === 'edited' ? 'active' : ''} disabled={!editable || !photo.attempts} onClick={() => act({ type: 'version', id: photo.id, version: 'edited' })}>Ретушь</Button>
          </div>
          <Button variant="primary" disabled={!editable} icon={photo.attempts ? <RefreshCw size={16} /> : <Sparkles size={16} />} onClick={() => act({ type: 'retouch', id: photo.attempts ? photo.id : undefined })}>{photo.attempts ? 'Повторить обработку' : 'Обработать галерею'}</Button>
        </div>
        <Hint>Демо-коррекция меняет освещение. Контуры, цвет и текстура камня сохраняются.</Hint>
      </Section>
      <Section title="Галерея для сайта" aside={<Tag>{gallery.length} фото</Tag>}>
        <SortPhotos photos={gallery} active={photo.id} onSelect={(id) => act({ type: 'photo', id })}
          onMove={editable ? (id, delta) => act({ type: 'move', id, delta }) : undefined}
          onCover={editable ? (id) => act({ type: 'cover', id }) : undefined} />
      </Section>
      <div className="actions end"><Button variant="primary" icon={<FileText size={16} />} onClick={() => go(act, 'card')}>Открыть карточку</Button></div>
    </> : <Empty title="Сначала разберите фотоотчёт"><Button icon={<ArrowLeft size={16} />} onClick={() => go(act, 'report')}>К отчётам</Button></Empty>}
  </div>;
}
