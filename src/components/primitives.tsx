import { useEffect, useRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { AlertCircle, CheckCircle2, ChevronDown, Image, Layers3, X } from 'lucide-react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'text'; icon?: ReactNode;
};

export function Button({ variant = 'secondary', icon, className = '', children, ...props }: ButtonProps) {
  return <button type="button" className={`button ${variant} ${className}`} {...props}>{icon}{children}</button>;
}

export function Brand({ small = false }: { small?: boolean }) {
  return <span className={`brand ${small ? 'brand-small' : ''}`}><span className="brand-mark"><Layers3 aria-hidden="true" /></span><span>StoneLab</span></span>;
}

export function Tag({ children, tone = 'muted', dot = false }: { children: ReactNode; tone?: string; dot?: boolean }) {
  return <span className={`tag ${tone}`}>{dot && <span className="tag-dot" />}{children}</span>;
}

export function SelectBox({ label, value, onChange, children }: {
  label: string; value: string; onChange: (value: string) => void; children: ReactNode;
}) {
  return <span className="select-wrap"><select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>{children}</select><ChevronDown size={15} /></span>;
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="empty"><span className="tile-icon"><Image size={21} /></span><h3>{title}</h3>{children}</div>;
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} className="modal" onCancel={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} aria-label={title}>
    <div className="modal-head"><h2>{title}</h2><Button className="icon-button" aria-label="Закрыть" icon={<X size={19} />} onClick={onClose} /></div>
    <div className="modal-content">{children}</div>
  </dialog>;
}

export function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return <section className="section-card"><div className="section-head"><h3>{title}</h3>{aside}</div>{children}</section>;
}

export function Hint({ children, warning = false }: { children: ReactNode; warning?: boolean }) {
  return <div className={`inline-hint ${warning ? 'warning' : ''}`}>{warning ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}<div>{children}</div></div>;
}
