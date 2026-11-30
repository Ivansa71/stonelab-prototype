import type { Fields, Order, Product, Status } from '../types';

export const fieldLabels: Record<keyof Fields, string> = {
  name: 'Название', type: 'Тип изделия', material: 'Материал', size: 'Размеры',
  color: 'Цвет', address: 'Публичный адрес',
};
export const statuses: Record<Status, [string, string]> = {
  waiting: ['Ждёт монтажа', 'muted'],
  editing: ['В обработке', 'sage'],
  review: ['На согласовании', 'blue'],
  returned: ['На доработке', 'amber'],
  approved: ['Одобрено', 'green'],
  draft: ['Черновик сайта', 'blue'],
  published: ['Опубликовано', 'green'],
};

export function describe(p: Fields) {
  return [
    p.name.trim() && `${p.name.trim()}.`,
    [p.material.trim() && `Материал — ${p.material.trim()}`, p.color.trim() && `цвет — ${p.color.trim()}`].filter(Boolean).join(', '),
    p.size.trim() && `Размеры — ${p.size.trim()}`,
    p.address.trim() && `Место монтажа — ${p.address.trim()}`,
  ].filter(Boolean).map((part) => part.endsWith('.') ? part : `${part}.`).join(' ');
}

export function missingFields(p: Product) {
  return (Object.keys(fieldLabels) as (keyof Fields)[]).filter((key) => !p[key].trim());
}

export function isEditable(p: Product) {
  return p.status === 'editing' || p.status === 'returned';
}

export function readyForReview(order: Order, p: Product) {
  return isEditable(p) && missingFields(p).length === 0 && p.description.trim().length > 0
    && p.gallery.length > 0 && !order.photos.some((photo) => !photo.position);
}
