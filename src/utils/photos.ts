import type { Photo, PhotoSeed } from '../types';

export const toPhoto = (photo: PhotoSeed): Photo => ({ ...photo, attempts: 0, version: 'original' });

export function findPhotos(ids: string[], photos: Photo[]) {
  return ids.flatMap((id) => photos.find((photo) => photo.id === id) ?? []);
}
