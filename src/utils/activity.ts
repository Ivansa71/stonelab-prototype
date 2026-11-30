import type { ActivityEvent } from '../types';

export const dated = (text: string, time = '24 ноя, 15:40'): ActivityEvent => ({ text, time });
export const timestamp = () => new Intl.DateTimeFormat('ru', { hour: '2-digit', minute: '2-digit' }).format(new Date());
