import { useEffect, useRef } from 'react';
import type { Order, PhotoSeed } from '../types';

export function usePhotoObjectUrls(upload: PhotoSeed[], orders: Order[]) {
  const blobUrls = useRef(new Set<string>());
  useEffect(() => {
    const next = new Set([...upload, ...orders.flatMap((order) => order.photos)]
      .map((photo) => photo.src).filter((src) => src.startsWith('blob:')));
    for (const src of blobUrls.current) {
      if (!next.has(src)) URL.revokeObjectURL(src);
    }
    blobUrls.current = next;
  }, [upload, orders]);
}
