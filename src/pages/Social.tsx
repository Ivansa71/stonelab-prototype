import { useState } from 'react';
import { Eye, Plus, RefreshCw, Send, Sparkles } from 'lucide-react';
import { findPhotos } from '../utils/photos';
import { Brand, Button, Hint, Modal, Section, Tag } from '../components/primitives';
import { PhotoImage, PhotoThumbnails, SortPhotos } from '../components/PhotoGallery';
import type { PageProps } from '../types';

export function Social({ state, act }: PageProps) {
  const [preview, setPreview] = useState(false);
  const { post } = state;
  const editing = post.status === 'draft';
  const available = state.orders.flatMap((o) => o.products.filter((p) => p.status === 'published' || (!editing && post.products.includes(p.id))).map((p) => ({ product: p, order: o })));
  const originals = available.filter(({ product }) => post.products.includes(product.id))
    .flatMap(({ product, order }) => findPhotos(product.gallery, order.photos));
  const gallery = findPhotos(post.photos, originals);
  const [previewPhoto, setPreviewPhoto] = useState('');
  const main = gallery.find((p) => p.id === previewPhoto) ?? gallery[0];
  const ready = !!post.text.trim() && !!gallery.length;
  const publish = (fail = false) => { act({ type: 'approvePost' }); act({ type: 'sendPost', fail }); };
  const postStatus = { draft: 'Черновик', approved: 'Одобрен', failed: 'Ошибка', sent: 'Отправлен' }[post.status];
  return <div className="desk-page">
    <div className="work-heading"><div><p className="eyebrow">Контент для соцсети</p><h1>Публикация в соцсети</h1><p>Соберите пост из опубликованных изделий и оригинальных снимков.</p></div><Tag tone={post.status === 'sent' ? 'green' : post.status === 'failed' ? 'amber' : 'sage'} dot>{postStatus}</Tag></div>
    {post.status === 'sent' && <Hint><strong>Пост отправлен.</strong> {post.id} · {post.sentAt}</Hint>}
    {post.status === 'failed' && <Hint warning>Истекло время ожидания. Повторная отправка проверит наличие публикации.</Hint>}
    <Section title="Тема и изделия">
      <label className="field">Тема поста<input placeholder="Например, светлый кварц в интерьере кухни" value={post.theme} readOnly={!editing} onChange={(e) => act({ type: 'theme', value: e.target.value })} /></label>
      <div className="product-options">{available.map(({ product, order }) => <label className={`product-option ${post.products.includes(product.id) ? 'selected' : ''}`} key={product.id}>
        <input type="checkbox" disabled={!editing} checked={post.products.includes(product.id)} onChange={() => act({ type: 'postProduct', id: product.id })} />
        <img src={order.photos.find((p) => p.id === product.gallery[0])?.src ?? order.cover} alt="" />
        <span><strong>{product.name}</strong><small>Монтаж №{order.id} · {product.gallery.length} исходных фото</small></span>
      </label>)}</div>
      <div className="actions"><Button variant="primary" icon={<Sparkles size={16} />} disabled={!editing || !post.theme.trim() || !post.products.length} onClick={() => act({ type: 'generatePost' })}>Сгенерировать текст</Button></div>
    </Section>
    <Section title="Текст публикации"><textarea className="wide-input" aria-label="Текст публикации" rows={6} readOnly={!editing} value={post.text} placeholder="Черновик поста появится здесь" onChange={(e) => act({ type: 'postText', value: e.target.value })} /></Section>
    <Section title="Галерея поста" aside={<Tag tone="sage">Оригиналы</Tag>}>
      {!!originals.length && editing && <div className="photo-choices">{originals.map((p) => <label key={p.id}><input type="checkbox" checked={post.photos.includes(p.id)} onChange={() => act({ type: 'postPhoto', id: p.id })} />{p.name} · №{p.position?.split('-')[0]}</label>)}</div>}
      {gallery.length ? <SortPhotos photos={gallery} original onMove={editing ? (id, delta) => act({ type: 'postMove', id, delta }) : undefined} /> : <p className="muted-text">Выберите изделия и отметьте нужные оригиналы.</p>}
    </Section>
    <div className="actions end">
      <Button icon={<Eye size={16} />} disabled={!ready} onClick={() => setPreview(true)}>Предпросмотр</Button>
      {editing && <Button variant="primary" icon={<Send size={16} />} disabled={!ready} onClick={() => publish()}>Одобрить и отправить</Button>}
      {(post.status === 'failed' || post.status === 'approved') && <Button variant="primary" icon={<RefreshCw size={16} />} onClick={() => act({ type: 'sendPost' })}>{post.status === 'failed' ? 'Повторить отправку' : 'Отправить пост'}</Button>}
      {post.status === 'sent' && <><Button icon={<RefreshCw size={16} />} onClick={() => act({ type: 'sendPost' })}>Проверить повтор</Button>
        <Button variant="primary" icon={<Plus size={16} />} onClick={() => act({ type: 'newPost' })}>Новый пост</Button></>}
    </div>
    {editing && ready && <div className="actions end"><Button variant="text" onClick={() => publish(true)}>Проверить сбой отправки</Button></div>}
    {preview && <Modal title="Предпросмотр публикации" onClose={() => setPreview(false)}>
      <div className="social-preview-head"><Brand small /><Tag>Демо-аккаунт</Tag></div>
      {main && <div className="preview-image"><PhotoImage photo={main} original /></div>}
      <PhotoThumbnails photos={gallery} active={main?.id} onSelect={setPreviewPhoto} original />
      <p className="post-copy">{post.text}</p>
    </Modal>}
  </div>;
}
