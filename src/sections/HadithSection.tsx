import { PageHero } from '../components/PageHero';
import { HADITHS } from '../data';
import { copyText, shareItem } from '../lib/share';
import { shareCardImage } from '../lib/shareCard';

export function HadithSection({ setBanner }: { setBanner: (msg: string) => void }) {
  // حديث اليوم: يتغير كل يوم بالتناوب على القائمة
  const dayIndex = Math.floor(Date.now() / 86400000);
  const todayHadith = HADITHS[dayIndex % HADITHS.length];
  return (
    <main>
      <PageHero icon="hadith" title="الأحاديث" sub="من الأربعين النووية وغيرها" />
      {[{ h: todayHadith, today: true }, ...HADITHS.filter((x) => x.id !== todayHadith.id).map((h) => ({ h, today: false }))].map(({ h, today }) => (
        <div key={h.id} className={today ? 'dhikr-card today' : 'dhikr-card'}>
          {today && <h3>حديث اليوم</h3>}
          <p>{h.text}</p>
          <small className="src">{h.narrator} — {h.src}</small>
          <div className="dhikr-row" style={{ flexWrap: 'nowrap', width: '100%' }}><button style={{ flex: '1 1 0', minWidth: 0, padding: '8px 2px', fontSize: 14, whiteSpace: 'nowrap' }} onClick={() => copyText(`${h.text}\n— ${h.narrator}، ${h.src}`, setBanner)}>نسخ</button><button style={{ flex: '1 1 0', minWidth: 0, padding: '8px 2px', fontSize: 14, whiteSpace: 'nowrap' }} onClick={() => shareItem('حديث', `${h.text}\n— ${h.narrator}، ${h.src}`, setBanner)}>مشاركة</button><button style={{ flex: '1 1 0', minWidth: 0, padding: '8px 2px', fontSize: 14, whiteSpace: 'nowrap' }} onClick={() => shareCardImage({ title: 'حديث', text: h.text, note: `${h.narrator} — ${h.src}` }, setBanner)}>صورة</button></div>
        </div>
      ))}
    </main>
  );
}
