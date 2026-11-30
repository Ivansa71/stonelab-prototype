import { useState } from 'react';
import { Globe2, LayoutGrid, Send, Sparkles, Table2, UserRound } from 'lucide-react';
import { Button, Section, Tag } from '../components/primitives';
import type { PageProps, Role, Screen } from '../types';
import { go } from '../utils/workspace';

const services = [
  { name: 'Битрикс24', text: 'Сделки, позиции заказов и ссылка на карточку', icon: LayoutGrid },
  { name: 'WordPress', text: 'Черновики и опубликованные карточки', icon: Globe2 },
  { name: 'Google Sheets', text: 'Рабочая таблица изделий', icon: Table2 },
  { name: 'ИИ-сервис', text: 'Разбор фото, ретушь, описание и текст', icon: Sparkles },
  { name: 'Социальная сеть', text: 'Один демонстрационный аккаунт StoneLab', icon: Send },
];
const roles: { name: Role; text: string; screen: Screen }[] = [
  { name: 'Монтажник', text: 'Поиск заказа и загрузка фотоотчёта', screen: 'install' },
  { name: 'Редактор', text: 'Разбор отчётов, карточки и публикации', screen: 'home' },
  { name: 'Согласующий', text: 'Одобрение карточек и возврат на доработку', screen: 'review' },
];

export function Settings({ state, act }: PageProps) {
  const [checked, setChecked] = useState<string[]>([]);
  return <div className="desk-page">
    <div className="work-heading"><div><p className="eyebrow">Рабочее пространство</p><h1>Настройки</h1><p>Подключения и роли демонстрационной системы.</p></div></div>
    <Section title="Подключения" aside={<Tag tone="sage">Локальная имитация</Tag>}>
      {services.map(({ name, text, icon: Icon }) => <div className="list-item settings-row" key={name}>
        <span className="tile-icon sage"><Icon size={18} /></span><div><strong>{name}</strong><small>{text}</small></div>
        {checked.includes(name) ? <Tag tone="green" dot>Демо-проверка пройдена</Tag> : <Button onClick={() => setChecked((list) => [...list, name])}>Проверить</Button>}
      </div>)}
    </Section>
    <Section title="Роли пользователей">
      {roles.map(({ name, text, screen }) => <div className="list-item settings-row" key={name}>
        <span className="tile-icon"><UserRound size={17} /></span><div><strong>{name}</strong><small>{text}</small></div>
        <Button onClick={() => { act({ type: 'role', role: name }); go(act, screen); }}>{state.role === name ? 'Перейти' : 'Открыть роль'}</Button>
      </div>)}
    </Section>
  </div>;
}
