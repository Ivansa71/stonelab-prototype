import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ArrowRight, Check, ChevronRight, CircleHelp, LayoutDashboard, Maximize2, Minimize2,
  Monitor, Pause, Play, RotateCcw, Settings as SettingsIcon, Smartphone, X,
} from 'lucide-react';
import { Brand, Button, SelectBox, Tag } from '../components/primitives';
import { useAutoplay } from '../hooks/useAutoplay';
import type { PageProps, Screen } from '../types';
import { autoplay, autoplayFocus, scenarios } from './scenarios';

function ChecklistDot({ done, n }: { done: boolean; n: number }) {
  return <span className={`step-index ${done ? 'checked' : ''}`}>{done ? <Check size={13} strokeWidth={2.7} /> : String(n).padStart(2, '0')}</span>;
}

export function DemoShell({ state, act, children }: PageProps & { children: ReactNode }) {
  const [panels, setPanels] = useState(true);
  const workspace = useRef<HTMLElement>(null);
  const { run, running, end, start: startAutoplay, stop, clear } = useAutoplay(autoplay, act);
  const activeIndex = scenarios.findIndex((s) => s.id === state.screen);
  const current = activeIndex < 0 ? undefined : scenarios[activeIndex];
  const progress = scenarios.filter((s) => state.completed.includes(s.id)).length;

  function start() {
    act({ type: 'reset' });
    setPanels(true);
    startAutoplay();
  }

  useEffect(() => {
    if (state.screen !== 'home' || window.scrollY > 100) workspace.current?.scrollIntoView({ block: 'start' });
  }, [state.screen]);

  useEffect(() => {
    if (run === null || !autoplayFocus[run]) return;
    workspace.current?.querySelector(autoplayFocus[run])?.scrollIntoView({ block: 'nearest' });
  }, [run]);

  useEffect(() => {
    if (!state.notice) return;
    const timer = window.setTimeout(() => act({ type: 'dismiss' }), 4400);
    return () => window.clearTimeout(timer);
  }, [act, state.notice]);

  function navigate(screen: Screen) {
    stop();
    act({ type: 'go', screen });
  }

  function stopOnInteraction(target: EventTarget | null) {
    if (!(target instanceof Element) || !target.closest('.play-button')) stop();
  }

  const info = current ?? (state.screen === 'settings' ? {
    title: 'Настройки системы',
    detail: 'Здесь собраны условные подключения и роли участников рабочего процесса.',
    hints: ['Проверьте демонстрационное подключение', 'Откройте рабочее место нужной роли'],
  } : {
    title: 'Рабочее пространство',
    detail: 'Проследите путь изделия от фотоотчёта с монтажа до карточки на сайте и поста в соцсети.',
    hints: ['Запустите показ или выберите шаг слева', 'Откройте сделку в разделе «Заказы»'],
  });

  return <div className="app-shell" onPointerDownCapture={(e) => stopOnInteraction(e.target)} onKeyDownCapture={(e) => stopOnInteraction(e.target)} onClickCapture={(e) => stopOnInteraction(e.target)}>
    <header className="topbar">
      <div className="topbar-inner">
        <div className="header-identity">
          <button type="button" className="brand-button" aria-label="StoneLab, открыть обзор" onClick={() => navigate('home')}><Brand /></button>
          <span className="topbar-separator" />
          <span className="header-workspace">Рабочее пространство</span>
        </div>
        <div className="header-tools">
          <Tag tone="sage" dot>Демо-режим</Tag>
          <Button className="fullscreen-control" aria-pressed={!panels} icon={panels ? <Maximize2 size={16} /> : <Minimize2 size={16} />} onClick={() => setPanels((visible) => !visible)}>
            <span>{panels ? 'Полный экран' : 'Показать панели'}</span>
          </Button>
        </div>
      </div>
    </header>
    <div className={`demo-layout ${panels ? '' : 'app-only'}`}>
      {panels && <aside className="guide" aria-label="Управление демонстрацией">
        <div className="guide-intro"><h2>Демонстрация</h2><p>Как StoneLab готовит карточки изделий и посты.</p></div>
        <Button variant="primary" className="play-button" title="Автопоказ начнёт демонстрацию заново" onClick={running ? stop : start} icon={running ? <Pause size={17} fill="currentColor" /> : <Play size={16} fill="currentColor" />}>
          {running ? 'Остановить показ' : 'Показать всё по шагам'}
        </Button>
        {running && <p className="play-caption" role="status">Автопоказ · действие {run} из {autoplay.length}</p>}
        {end && <p className="play-caption" role="status"><Check size={14} /> Автопоказ завершён</p>}
        <nav className="guide-nav" aria-label="Сценарии">
          <button className={`guide-overview ${state.screen === 'home' ? 'current' : ''}`} type="button" aria-current={state.screen === 'home' ? 'page' : undefined} onClick={() => navigate('home')}>
            <LayoutDashboard size={18} /><span>Обзор системы</span><ChevronRight size={16} />
          </button>
          <div className="guide-steps">
            {scenarios.map((s, i) => <button key={s.id} className={`guide-step ${state.screen === s.id ? 'current' : ''}`} type="button" aria-current={state.screen === s.id ? 'step' : undefined} onClick={() => navigate(s.id)}>
              <ChecklistDot done={state.completed.includes(s.id)} n={i + 1} />
              <span><strong>{s.title}</strong><small>{s.short}</small></span>
            </button>)}
          </div>
          <button className={`guide-overview settings-link ${state.screen === 'settings' ? 'current' : ''}`} type="button" aria-current={state.screen === 'settings' ? 'page' : undefined} onClick={() => navigate('settings')}>
            <SettingsIcon size={18} /><span>Настройки</span><ChevronRight size={16} />
          </button>
        </nav>
        <div className="guide-footer">
          <Button variant="text" icon={<RotateCcw size={15} />} onClick={() => { clear(); act({ type: 'reset' }); }}>Сбросить демонстрацию</Button>
        </div>
      </aside>}
      <main className="workspace" ref={workspace} aria-label="Приложение StoneLab">
        <div className="workspace-bar">
          <div className="workspace-location">
            <button type="button" onClick={() => navigate('home')} aria-label="Обзор системы"><LayoutDashboard size={17} /></button>
            <ChevronRight size={13} />
            {panels ? <span>{current?.title ?? (state.screen === 'settings' ? 'Настройки' : 'Обзор')}</span>
              : <SelectBox label="Раздел StoneLab" value={state.screen} onChange={(screen) => navigate(screen as Screen)}>
                <option value="home">Обзор</option>
                {scenarios.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
                <option value="settings">Настройки</option>
              </SelectBox>}
          </div>
          <div className="segmented work-modes" aria-label="Режим приложения">
            <Button className={state.screen !== 'install' ? 'active' : ''} aria-pressed={state.screen !== 'install'} icon={<Monitor size={15} />} onClick={() => { if (state.screen === 'install') navigate(state.receipt ? 'report' : 'home'); }}>Рабочий стол</Button>
            <Button className={state.screen === 'install' ? 'active' : ''} aria-pressed={state.screen === 'install'} icon={<Smartphone size={15} />} onClick={() => navigate('install')}>Монтажник</Button>
          </div>
        </div>
        {children}
      </main>
      {panels && <aside className="inspector" aria-label="Справка по сценарию">
        <section className="inspector-card scenario">
          <div className="panel-kicker"><CircleHelp size={16} /><span>Текущий сценарий</span>{activeIndex >= 0 && <span className="step-count">{activeIndex + 1}/{scenarios.length}</span>}</div>
          <h2>{info.title}</h2>
          <p>{info.detail}</p>
          <div className="try">
            <h3>Попробуйте сами</h3>
            {info.hints.map((hint) => <p key={hint}><ArrowRight size={14} />{hint}</p>)}
          </div>
        </section>
        <section className="inspector-card progress-card">
          <div className="progress-head"><h2>Ход демонстрации</h2><span>{progress} / {scenarios.length}</span></div>
          <progress aria-label="Пройденные сценарии" value={progress} max={scenarios.length} />
          <div className="checkpoint-list">{scenarios.map((s) => {
            const done = state.completed.includes(s.id);
            return <button className={`checkpoint ${done ? 'done' : ''} ${state.screen === s.id ? 'current' : ''}`} key={s.id} type="button" onClick={() => navigate(s.id)}>
              <span className="checkpoint-dot">{done && <Check size={12} strokeWidth={2.7} />}</span><span>{s.done}</span>
            </button>;
          })}</div>
        </section>
        <div className="inspector-footer"><span className="status-light" /> Данные и подключения демонстрационные</div>
      </aside>}
    </div>
    {state.notice && <div className="toast" role="status"><span>{state.notice}</span><Button variant="text" aria-label="Закрыть уведомление" icon={<X size={16} />} onClick={() => act({ type: 'dismiss' })} /></div>}
  </div>;
}
