import { createActivity, createOrders } from './mocks/fixtures';
import type { Action, Order, Post, Product, Screen, State, Status } from './types';
import { dated, timestamp } from './utils/activity';
import { describe, isEditable, readyForReview } from './utils/cards';
import { toPhoto } from './utils/photos';
import { selected } from './utils/workspace';

const blankPost = (): Post => ({
  theme: '', text: '', products: [], photos: [], status: 'draft',
});

export function initialState(): State {
  return {
    orders: createOrders(),
    orderId: '10483', productId: '10483-1', screen: 'home', role: 'Редактор',
    input: '', found: null, upload: [], note: '', receipt: null, activePhoto: '', completed: [], post: blankPost(), notice: '',
    activity: createActivity(),
  };
}

function complete(s: State, step: Screen, notice: string): State {
  return { ...s, completed: Array.from(new Set([...s.completed, step])), notice };
}

function log(s: State, text: string): State {
  return { ...s, activity: [dated(text, timestamp()), ...s.activity] };
}

function updateOrder(s: State, next: Order): State {
  return { ...s, orders: s.orders.map((order) => order.id === next.id ? next : order) };
}

function updateItem(s: State, next: Product): State {
  const { order } = selected(s);
  return updateOrder(s, { ...order, products: order.products.map((p) => p.id === next.id ? next : p) });
}

function history(p: Product, status: Status, text: string): Product {
  return { ...p, status, history: [...p.history, dated(text, timestamp())] };
}

function shift(list: string[], id: string, delta: number) {
  const index = list.indexOf(id);
  const next = index + delta;
  if (index < 0 || next < 0 || next >= list.length) return list;
  const result = [...list];
  [result[index], result[next]] = [result[next], result[index]];
  return result;
}

export function reduce(s: State, a: Action): State {
  const { order, item, gallery } = selected(s);
  switch (a.type) {
    case 'reset': return initialState();
    case 'dismiss': return { ...s, notice: '' };
    case 'go': {
      const next = a.order ? s.orders.find((o) => o.id === a.order) ?? order : order;
      const productId = next.id === order.id ? item.id : next.products[0].id;
      const role = a.screen === 'install' ? 'Монтажник' : a.screen === 'review' ? 'Согласующий'
        : a.screen === 'settings' || a.screen === 'home' ? s.role : 'Редактор';
      return { ...s, screen: a.screen, role, orderId: next.id, productId, activePhoto: '', notice: '' };
    }
    case 'role': return { ...s, role: a.role };
    case 'product':
      return order.products.some((p) => p.id === a.id) ? { ...s, productId: a.id, activePhoto: '' } : s;
    case 'input': return { ...s, input: a.value, found: null, upload: [], note: '', receipt: null };
    case 'lookup': {
      const id = (a.id ?? s.input).trim().replace(/^№\s*/, '');
      const match = s.orders.find((o) => o.id === id);
      if (!match) return { ...s, found: null, notice: id ? 'Сделка не найдена. Попробуйте 10482, 10483 или 10484.' : 'Введите номер сделки.' };
      return { ...s, input: id, found: id, orderId: id, productId: match.products[0].id, receipt: null, notice: `Сделка №${id} найдена в демо-CRM.` };
    }
    case 'samples': {
      if (s.found !== order.id) return s;
      const visit = Math.min(order.reports.length, order.samples.length - 1);
      const samples = order.samples[visit].map((p) => order.photos.some((photo) => photo.id === p.id)
        ? { ...p, id: `${p.id}-${order.reports.length + 1}` } : p);
      return { ...s, upload: [...s.upload.filter((p) => !samples.some((sample) => sample.id === p.id)), ...samples] };
    }
    case 'upload': return { ...s, upload: [...s.upload, ...a.photos] };
    case 'removeUpload': return { ...s, upload: s.upload.filter((p) => p.id !== a.id) };
    case 'note': return { ...s, note: a.value };
    case 'newReport': return { ...s, receipt: null, upload: [], note: '', notice: '' };
    case 'submitReport': {
      if (s.found !== order.id || !s.upload.length) return s;
      const id = `${order.id}/${String(order.reports.length + 1).padStart(2, '0')}`;
      const report = { id, comment: s.note, photoIds: s.upload.map((p) => p.id), analyzed: false, time: timestamp() };
      const next = updateOrder(s, { ...order, reports: [...order.reports, report], photos: [...order.photos, ...s.upload.map(toPhoto)] });
      return complete(log({ ...next, receipt: id, upload: [] }, `Принят фотоотчёт №${id}`), 'install', 'Монтажный отчёт принят.');
    }
    case 'analyze': {
      const pending = order.reports.filter((r) => !r.analyzed).flatMap((r) => r.photoIds);
      if (!pending.length) return s;
      const photos = order.photos.map((p) => pending.includes(p.id) && !p.position && order.products.length === 1
        ? { ...p, position: order.products[0].id } : p);
      const products = order.products.map((p) => {
        const additions = photos.filter((photo) => pending.includes(photo.id) && photo.position === p.id).map((photo) => photo.id);
        if (!additions.length) return p;
        return history({ ...p, gallery: [...p.gallery, ...additions] }, p.status === 'returned' ? 'returned' : 'editing', 'Фотоотчёт разобран');
      });
      const next = log(updateOrder(s, { ...order, photos, products, reports: order.reports.map((r) => ({ ...r, analyzed: true })) }),
        `Фотоотчёт №${order.id} разобран`);
      return photos.some((p) => !p.position) ? { ...next, notice: 'Проверьте спорные снимки.' } : complete(next, 'report', 'Снимки распределены.');
    }
    case 'assign': {
      if (!order.photos.some((p) => p.id === a.photo && !p.position)) return s;
      const target = order.products.find((p) => p.id === a.product);
      if (!target) return s;
      const photos = order.photos.map((p) => p.id === a.photo ? { ...p, position: target.id } : p);
      const products = order.products.map((p) => p.id === target.id
        ? history({ ...p, gallery: [...p.gallery, a.photo] }, p.status === 'returned' ? 'returned' : 'editing', 'Фото привязано редактором') : p);
      const next = updateOrder(s, { ...order, photos, products });
      return photos.some((p) => !p.position) ? { ...next, notice: 'Снимок привязан.' } : complete(next, 'report', 'Все снимки привязаны.');
    }
    case 'photo': return { ...s, activePhoto: a.id };
    case 'retouch': {
      if (!gallery.length || !isEditable(item)) return s;
      const ids = a.id ? [a.id] : item.gallery;
      const photos = order.photos.map((p) => ids.includes(p.id) ? { ...p, attempts: p.attempts + 1 } : p);
      return complete(updateOrder(s, { ...order, photos }), 'photos', 'Готово. Сравните результат с оригиналом.');
    }
    case 'version': {
      if (!isEditable(item)) return s;
      const photos = order.photos.map((p) => p.id === a.id && (a.version === 'original' || p.attempts)
        ? { ...p, version: a.version } : p);
      return updateOrder(s, { ...order, photos });
    }
    case 'move': return isEditable(item) ? updateItem(s, { ...item, gallery: shift(item.gallery, a.id, a.delta) }) : s;
    case 'cover': return isEditable(item) && item.gallery.includes(a.id)
      ? updateItem(s, { ...item, gallery: [a.id, ...item.gallery.filter((id) => id !== a.id)] }) : s;
    case 'field': return isEditable(item) ? updateItem(s, { ...item, [a.key]: a.value }) : s;
    case 'describe': return isEditable(item) ? updateItem(s, { ...item, description: describe(item) }) : s;
    case 'submitReview': {
      if (!readyForReview(order, item)) return s;
      const next = updateItem(s, history(item, 'review', 'Карточка отправлена на согласование'));
      return complete(log(next, `Изделие №${item.id} на согласовании`), 'card', 'Карточка отправлена на согласование.');
    }
    case 'decision': {
      if (item.status !== 'review' || (a.decision === 'returned' && !a.comment.trim())) return s;
      const label = a.decision === 'approved' ? 'Карточка одобрена' : 'Карточка возвращена на доработку';
      const comment = a.comment.trim();
      const next = updateItem(s, history({ ...item, comment }, a.decision, comment ? `${label} · ${comment}` : label));
      const logged = log(next, `${label} · №${item.id}`);
      return a.decision === 'approved' ? complete(logged, 'review', label) : { ...logged, notice: label };
    }
    case 'export': {
      if (!['approved', 'draft', 'published'].includes(item.status)) return s;
      const previous = item.export;
      const record = {
        draftId: previous?.draftId ?? `SL-${item.id}`, sheetKey: item.id,
        revision: (previous?.revision ?? 0) + 1, photoNames: gallery.map((p) => p.name), liveUrl: previous?.liveUrl,
      };
      const text = previous ? 'Существующая запись и строка таблицы обновлены' : 'Черновик WordPress и строка таблицы созданы';
      return log({ ...updateItem(s, history({ ...item, export: record }, item.status === 'published' ? 'published' : 'draft', text)), notice: text }, `${text} · №${item.id}`);
    }
    case 'publish': {
      if (item.status !== 'draft' || !item.export) return s;
      const record = { ...item.export, liveUrl: `https://stonelab.example/izdeliya/${item.id}` };
      const text = 'Карточка опубликована, ссылка передана в Битрикс24';
      return complete(log(updateItem(s, history({ ...item, export: record }, 'published', text)), `${text} · №${item.id}`), 'export', text);
    }
    case 'postProduct': {
      if (s.post.status !== 'draft') return s;
      const target = s.orders.flatMap((o) => o.products).find((p) => p.id === a.id && p.status === 'published');
      if (!target) return s;
      const removing = s.post.products.includes(a.id);
      const products = removing ? s.post.products.filter((id) => id !== a.id) : [...s.post.products, a.id];
      const photos = removing ? s.post.photos.filter((id) => !target.gallery.includes(id)) : [...s.post.photos, ...target.gallery.slice(0, 3)];
      return { ...s, post: { ...s.post, products, photos } };
    }
    case 'postPhoto':
      return s.post.status === 'draft' ? { ...s, post: { ...s.post, photos: s.post.photos.includes(a.id)
        ? s.post.photos.filter((id) => id !== a.id) : [...s.post.photos, a.id] } } : s;
    case 'postMove':
      return s.post.status === 'draft' ? { ...s, post: { ...s.post, photos: shift(s.post.photos, a.id, a.delta) } } : s;
    case 'theme': return s.post.status === 'draft' ? { ...s, post: { ...s.post, theme: a.value } } : s;
    case 'postText': return s.post.status === 'draft' ? { ...s, post: { ...s.post, text: a.value } } : s;
    case 'generatePost': {
      if (s.post.status !== 'draft' || !s.post.theme.trim() || !s.post.products.length) return s;
      const chosen = s.orders.flatMap((o) => o.products).filter((p) => s.post.products.includes(p.id));
      const text = `${s.post.theme.trim()}\n\n${chosen.map((p) => describe(p)).join('\n\n')}\n\nНа фото — детали этих изделий.`;
      return { ...s, post: { ...s.post, text }, notice: 'Черновик поста готов.' };
    }
    case 'approvePost': {
      if (s.post.status !== 'draft' || !s.post.products.length || !s.post.photos.length || !s.post.text.trim()) return s;
      return { ...s, post: { ...s.post, status: 'approved' }, notice: 'Пост одобрен к отправке.' };
    }
    case 'sendPost': {
      if (s.post.status === 'sent') return { ...s, notice: 'Пост уже опубликован. Повторная публикация не создана.' };
      if (s.post.status !== 'approved' && s.post.status !== 'failed') return s;
      if (a.fail) return { ...s, post: { ...s.post, status: 'failed' }, notice: 'Демонстрационный сбой: истекло время ожидания.' };
      const sentAt = timestamp();
      const next = { ...s, post: { ...s.post, status: 'sent' as const, sentAt, id: `SL-POST-${Date.now().toString().slice(-6)}` } };
      return complete(log(next, 'Пост отправлен в социальную сеть'), 'social', 'Демонстрационный пост опубликован.');
    }
    case 'newPost': return { ...s, post: blankPost() };
  }
}
