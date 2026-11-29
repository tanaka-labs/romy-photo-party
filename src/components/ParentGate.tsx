import { useState } from 'react';
import { Icon } from './Icons';

/** Simple parent check (a UI safeguard, not real security). */
export function ParentGate({ onPass, onCancel }: { onPass: () => void; onCancel: () => void }) {
  const [q] = useState(() => {
    const a = 11 + Math.floor(Math.random() * 30);
    const b = 6 + Math.floor(Math.random() * 12);
    return { a, b, r: a + b };
  });
  const [val, setVal] = useState('');
  const [wrong, setWrong] = useState(false);
  const press = (d: string) => {
    setWrong(false);
    const v = (val + d).slice(0, 3);
    setVal(v);
    if (Number(v) === q.r) onPass();
    else if (v.length >= String(q.r).length) {
      setWrong(true);
      setTimeout(() => setVal(''), 500);
    }
  };
  return (
    <div className="overlay" onClick={onCancel}>
      <div className="card dialog gate" role="dialog" aria-label="Espace parents" onClick={(e) => e.stopPropagation()}>
        <h2>Espace parents</h2>
        <p>Combien font <b>{q.a} + {q.b}</b> ?</p>
        <div className={`gate-display ${wrong ? 'wrong' : ''}`}>{val || '…'}</div>
        <div className="keypad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => (
            <button key={d} className="btn key" onClick={() => press(d)}>{d}</button>
          ))}
          <button className="btn key" aria-label="Effacer" onClick={() => setVal('')}><Icon name="close" /></button>
        </div>
        <button className="btn" onClick={onCancel}>Annuler</button>
      </div>
    </div>
  );
}
