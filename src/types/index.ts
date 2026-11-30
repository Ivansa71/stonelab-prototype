import type { Dispatch } from 'react';

export type Screen = 'home' | 'install' | 'report' | 'photos' | 'card' | 'review' | 'export' | 'social' | 'settings';
export type Role = 'Монтажник' | 'Редактор' | 'Согласующий';
export type Status = 'waiting' | 'editing' | 'review' | 'returned' | 'approved' | 'draft' | 'published';
export type Fields = {
  name: string; type: string; material: string; size: string; color: string; address: string;
};
export type Photo = {
  id: string; name: string; src: string; position?: string; attempts: number; version: 'original' | 'edited';
};
export type PhotoSeed = Pick<Photo, 'id' | 'name' | 'src' | 'position'>;
export type ActivityEvent = { text: string; time: string };
type ExportRecord = { draftId: string; revision: number; sheetKey: string; photoNames: string[]; liveUrl?: string };
export type Product = Fields & {
  id: string; status: Status; description: string; gallery: string[]; history: ActivityEvent[];
  comment?: string; export?: ExportRecord;
};
type Report = { id: string; comment: string; photoIds: string[]; analyzed: boolean; time: string };
export type Order = {
  id: string; name: string; city: string; visits: number;
  cover: string; products: Product[]; photos: Photo[]; reports: Report[]; samples: PhotoSeed[][];
};
export type Post = {
  theme: string; text: string; products: string[]; photos: string[];
  status: 'draft' | 'approved' | 'failed' | 'sent'; sentAt?: string; id?: string;
};
export type State = {
  orders: Order[]; orderId: string; productId: string; screen: Screen; role: Role;
  input: string; found: string | null; upload: PhotoSeed[]; note: string; receipt: string | null;
  activePhoto: string; completed: Screen[]; activity: ActivityEvent[]; post: Post; notice: string;
};

export type Action =
  | { type: 'go'; screen: Screen; order?: string }
  | { type: 'role'; role: Role }
  | { type: 'product'; id: string }
  | { type: 'input'; value: string }
  | { type: 'lookup'; id?: string }
  | { type: 'samples' }
  | { type: 'upload'; photos: PhotoSeed[] }
  | { type: 'removeUpload'; id: string }
  | { type: 'note'; value: string }
  | { type: 'newReport' }
  | { type: 'submitReport' }
  | { type: 'analyze' }
  | { type: 'assign'; photo: string; product: string }
  | { type: 'retouch'; id?: string }
  | { type: 'photo'; id: string }
  | { type: 'version'; id: string; version: Photo['version'] }
  | { type: 'move'; id: string; delta: number }
  | { type: 'cover'; id: string }
  | { type: 'field'; key: keyof Fields | 'description'; value: string }
  | { type: 'describe' }
  | { type: 'submitReview' }
  | { type: 'decision'; decision: 'approved' | 'returned'; comment: string }
  | { type: 'export' }
  | { type: 'publish' }
  | { type: 'postProduct'; id: string }
  | { type: 'postPhoto'; id: string }
  | { type: 'postMove'; id: string; delta: number }
  | { type: 'theme'; value: string }
  | { type: 'postText'; value: string }
  | { type: 'generatePost' }
  | { type: 'approvePost' }
  | { type: 'sendPost'; fail?: boolean }
  | { type: 'newPost' }
  | { type: 'dismiss' }
  | { type: 'reset' };

export type PageProps = { state: State; act: Dispatch<Action> };
