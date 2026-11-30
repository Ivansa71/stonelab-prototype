import { useState } from 'react';
import { ArrowLeft, Check, CloudUpload, FileText } from 'lucide-react';
import { CardPreview } from '../components/CardPreview';
import { Button, Empty, Hint, Section } from '../components/primitives';
import { Activity, WorkHeader } from '../components/workspace';
import type { PageProps } from '../types';
import { go, selected } from '../utils/workspace';

export function Review({ state, act }: PageProps) {
  const { item, gallery } = selected(state);
  const [comment, setComment] = useState('');
  const pending = item.status === 'review';
  const approved = ['approved', 'draft', 'published'].includes(item.status);
  return <div className="desk-page">
    <WorkHeader state={state} act={act} screen="review" />
    {item.status === 'waiting' ? <Empty title="Карточка ждёт фотоотчёта"><Button onClick={() => go(act, 'report')}>К отчётам</Button></Empty> : <CardPreview key={item.id} item={item} gallery={gallery} />}
    {pending && <Section title="Решение согласующего">
      <label className="field">Комментарий<textarea rows={3} placeholder="Укажите, что нужно исправить при возврате" value={comment} onChange={(e) => setComment(e.target.value)} /></label>
      <div className="actions end">
        <Button disabled={!comment.trim()} icon={<ArrowLeft size={16} />} onClick={() => { act({ type: 'decision', decision: 'returned', comment }); setComment(''); }}>Вернуть на доработку</Button>
        <Button variant="primary" icon={<Check size={17} />} onClick={() => { act({ type: 'decision', decision: 'approved', comment }); setComment(''); }}>Одобрить карточку</Button>
      </div>
    </Section>}
    {item.status === 'returned' && <Hint warning>{item.comment}</Hint>}
    <Section title="История статусов"><Activity events={[...item.history].reverse()} /></Section>
    {!pending && item.status !== 'waiting' && <div className="actions end">
      {approved ? <Button variant="primary" icon={<CloudUpload size={17} />} onClick={() => go(act, 'export')}>К публикации</Button>
        : <Button variant="primary" icon={<FileText size={16} />} onClick={() => go(act, 'card')}>Открыть в редакторе</Button>}
    </div>}
  </div>;
}
