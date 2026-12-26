import type { Dispatch, SetStateAction } from 'react';
import { PageHero } from '../components/PageHero';
import { DUAS } from '../data';
import { copyText, shareItem } from '../lib/share';
import { shareCardImage } from '../lib/shareCard';

// بحث الأدعية يعيش في App كما كان، فيبقى عند تبديل التبويبات.
export function DuasSection({ setBanner, duaSearch, setDuaSearch }: { setBanner: (msg: string) => void; duaSearch: string; setDuaSearch: Dispatch<SetStateAction<string>> }) {
  return (
    <main>
      <PageHero icon="duaa" title="الأدعية" sub="من القرآن والسنة" />
      <div style={{ padding: '0 16px 12px' }}><input aria-label="ابحث في الأدعية" value={duaSearch} onChange={(e) => setDuaSearch(e.target.value)} placeholder="🔍 ابحث في الأدعية..." style={{ width: '100%', padding: '12px', borderRadius: '14px', border: '1px solid #C9A227', fontSize: '16px', textAlign: 'right', background: 'var(--card)', color: 'var(--ink)' }} /></div>
      {DUAS.filter((d) => (d.title + d.text).includes(duaSearch)).map((d) => (
        <div key={d.id} className="dhikr-card">
          <h3>{d.title}</h3>
          <p>{d.text}</p>
          {d.src && <small className="src">{d.src}</small>}
          <div className="dhikr-row" style={{ flexWrap: 'nowrap', width: '100%' }}><button style={{ flex: '1 1 0', minWidth: 0, padding: '8px 2px', fontSize: 14, whiteSpace: 'nowrap' }} onClick={() => copyText(d.text, setBanner)}>نسخ</button><button style={{ flex: '1 1 0', minWidth: 0, padding: '8px 2px', fontSize: 14, whiteSpace: 'nowrap' }} onClick={() => shareItem(d.title, `${d.title}\n${d.text}${d.src ? `\n— ${d.src}` : ''}`, setBanner)}>مشاركة</button><button style={{ flex: '1 1 0', minWidth: 0, padding: '8px 2px', fontSize: 14, whiteSpace: 'nowrap' }} onClick={() => shareCardImage({ title: d.title, text: d.text, note: d.src }, setBanner)}>صورة</button></div>
        </div>
      ))}
    </main>
  );
}
