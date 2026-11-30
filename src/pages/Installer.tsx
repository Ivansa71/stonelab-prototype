import { Camera, Check, ImagePlus, MapPin, Search, Send, X } from 'lucide-react';
import { Brand, Button, Tag } from '../components/primitives';
import type { PageProps } from '../types';
import { go, selected } from '../utils/workspace';

export function Installer({ state: s, act }: PageProps) {
  const { order } = selected(s);
  const found = s.orders.find((o) => o.id === s.found);
  const receipt = order.reports.find((r) => r.id === s.receipt);
  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const photos = Array.from(files).filter((file) => file.type.startsWith('image/')).map((file) => ({
      id: crypto.randomUUID(), src: URL.createObjectURL(file), name: file.name,
    }));
    act({ type: 'upload', photos });
  };
  return <div className="installer-stage">
    <div className="phone">
      <div className="phone-top"><span>9:41</span><span className="phone-island" /><span className="phone-signal"><i /><i /><i /><b /></span></div>
      <div className="phone-head"><Brand small /><Tag tone="sage">Монтажник</Tag></div>
      {receipt ? <div className="phone-body receipt">
        <span className="receipt-icon"><Check size={30} /></span>
        <h1>Отчёт принят</h1>
        <p>Фотоотчёт №{receipt.id} сохранён. Редактор увидит его в очереди разбора.</p>
        <div className="receipt-details"><span>Сделка</span><strong>№{order.id}</strong><span>Фотографий</span><strong>{receipt.photoIds.length}</strong></div>
        <Button variant="primary" onClick={() => go(act, 'report', order.id)}>Открыть разбор отчёта</Button>
        <Button onClick={() => act({ type: 'newReport' })}>Новый отчёт по сделке</Button>
      </div> : <div className="phone-body">
        <span className="tile-icon sage"><Camera size={21} /></span>
        <h1>Фотоотчёт<br />о монтаже</h1>
        <p>Найдите заказ и приложите снимки с выезда.</p>
        <form onSubmit={(e) => { e.preventDefault(); act({ type: 'lookup' }); }}>
          <label className="field">Номер сделки
            <div className="lookup-field"><input inputMode="numeric" placeholder="Например, 10483" value={s.input} onChange={(e) => act({ type: 'input', value: e.target.value })} />
              <Button type="submit" variant="primary" aria-label="Найти сделку" icon={<Search size={18} />} /></div>
          </label>
        </form>
        {!found && <div className="sample-deals">{s.orders.map((o) => <Button variant="text" key={o.id} onClick={() => act({ type: 'input', value: o.id })}>№{o.id}</Button>)}</div>}
        {found && <>
          <div className="found-order"><div className="found-header"><strong>Сделка №{found.id}</strong><Tag tone="green" dot>Найдена</Tag></div>
            <p><MapPin size={15} />{found.city} · {found.name}</p>
            <ul>{found.products.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
          </div>
          <div className="field upload-field"><span>Фотографии с выезда</span>
            <label className="file-drop"><ImagePlus size={21} /> Загрузить фотографии<input type="file" multiple accept="image/*" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} /></label>
            <Button variant="text" onClick={() => act({ type: 'samples' })}>Добавить демо-фото</Button>
          </div>
          {s.upload.length > 0 && <div className="upload-previews">{s.upload.map((p) => <div key={p.id}>
            <img src={p.src} alt={p.name} /><button type="button" aria-label={`Убрать: ${p.name}`} onClick={() => act({ type: 'removeUpload', id: p.id })}><X size={12} /></button>
          </div>)}</div>}
          <label className="field">Комментарий <textarea rows={2} placeholder="Например, что осталось на следующий выезд" value={s.note} onChange={(e) => act({ type: 'note', value: e.target.value })} /></label>
          <Button variant="primary" disabled={!s.upload.length} icon={<Send size={16} />} onClick={() => act({ type: 'submitReport' })}>Отправить отчёт</Button>
        </>}
      </div>}
      <div className="phone-bottom" />
    </div>
  </div>;
}
