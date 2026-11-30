import type { PageProps, Screen, State } from '../types';
import { findPhotos } from './photos';

export function selected(s: State) {
  const order = s.orders.find((o) => o.id === s.orderId)!;
  const item = order.products.find((p) => p.id === s.productId) ?? order.products[0];
  const gallery = findPhotos(item.gallery, order.photos);
  return { order, item, gallery };
}

export const go = (act: PageProps['act'], screen: Screen, order?: string) => act({ type: 'go', screen, order });
