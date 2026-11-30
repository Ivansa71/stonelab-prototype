import type { ActivityEvent, Fields, Order, PhotoSeed, Product, Status } from '../types';
import { dated } from '../utils/activity';
import { describe } from '../utils/cards';
import { toPhoto } from '../utils/photos';

const asset = (name: string) => `${import.meta.env?.BASE_URL ?? '/'}stone/${name}.jpg`;
export const heroPhoto = asset('hero');

function seed(id: string, name: string, file: string, position?: string): PhotoSeed {
  return { id, name, src: asset(file), position };
}

const normal = [
  seed('a1', 'Общий вид', 'normal-wide', '10482-1'),
  seed('a2', 'Боковой ракурс', 'normal-side', '10482-1'),
  seed('a3', 'Фактура камня', 'normal-detail', '10482-1'),
];
const partial = [
  seed('b1', 'Общий вид', 'hero', '10483-1'),
  seed('b2', 'Боковой ракурс', 'partial-side', '10483-1'),
  seed('b3', 'Крупный план камня', 'partial-detail'),
];
const sill = [seed('b4', 'Подоконник после установки', 'sill', '10483-2')];
const incomplete = [
  seed('c1', 'Общий вид', 'bath-wide', '10484-1'),
];

function product(id: string, fields: Fields, status: Status = 'waiting', gallery: string[] = []): Product {
  return { id, ...fields, status, gallery, description: '', history: [] };
}

export function createOrders(): Order[] {
  const first = product('10482-1', {
    name: 'Кухонная столешница «Лён»', type: 'Кухонная столешница', material: 'Кварцевый агломерат',
    size: '2 800 × 620 × 20 мм', color: 'Тёплый белый', address: 'Москва',
  }, 'published', normal.map((p) => p.id));
  first.description = describe(first);
  first.history = [
    dated('Фотоотчёт разобран', '24 ноя, 10:15'),
    dated('Карточка отправлена на согласование', '24 ноя, 10:38'),
    dated('Карточка одобрена', '24 ноя, 11:02'),
    dated('Черновик WordPress и строка таблицы созданы', '24 ноя, 11:04'),
    dated('Карточка опубликована, ссылка передана в Битрикс24', '24 ноя, 11:20'),
  ];
  first.export = {
    draftId: 'SL-10482-1', sheetKey: first.id, revision: 1,
    photoNames: normal.map((p) => p.name), liveUrl: 'https://stonelab.example/izdeliya/10482-1',
  };
  const third = product('10484-1', {
    name: 'Столешница для ванной', type: 'Столешница для ванной', material: 'Кварцевый агломерат',
    size: '', color: 'Песочный', address: 'Одинцово',
  }, 'editing', incomplete.map((p) => p.id));
  third.history = [dated('Фотоотчёт разобран', '24 ноя, 14:20')];

  return [
    {
      id: '10482', name: 'Обычный монтаж', city: 'Москва', visits: 1, cover: asset('normal-wide'),
      products: [first], photos: normal.map(toPhoto), samples: [normal],
      reports: [{ id: '10482/01', analyzed: true, photoIds: first.gallery, comment: 'Монтаж завершён.', time: '24 ноя, 10:10' }],
    },
    {
      id: '10483', name: 'Два выезда', city: 'Химки', visits: 2, cover: heroPhoto,
      products: [
        product('10483-1', {
          name: 'Кухонная столешница «Дюна»', type: 'Кухонная столешница', material: 'Кварцевый агломерат',
          size: '3 100 × 640 × 20 мм', color: 'Светлый бежевый', address: 'Химки',
        }),
        product('10483-2', {
          name: 'Подоконник «Графит»', type: 'Подоконник', material: 'Кварцевый агломерат',
          size: '1 420 × 320 × 20 мм', color: 'Графитовый', address: 'Химки',
        }),
      ], photos: [], reports: [], samples: [partial, sill],
    },
    {
      id: '10484', name: 'Неполные данные', city: 'Одинцово', visits: 1, cover: asset('bath-wide'),
      products: [third], photos: incomplete.map(toPhoto), samples: [incomplete],
      reports: [{ id: '10484/01', analyzed: true, photoIds: third.gallery, comment: 'Фотографии после установки.', time: '24 ноя, 14:10' }],
    },
  ];
}

export function createActivity(): ActivityEvent[] {
  return [
    dated('Фотоотчёт №10484 разобран', '24 ноя, 14:20'),
    dated('Карточка №10482 опубликована на сайте', '24 ноя, 11:20'),
  ];
}
