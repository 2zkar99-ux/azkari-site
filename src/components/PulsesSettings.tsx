import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  dailyTarget, parsePulses, pickPulse, progressPct, PULSE_TYPES, urlBase64ToUint8Array,
  type PulseSettings, type PulseType,
} from '../lib/pulses';
import './pulses.css';

// المفتاح يحتوي user حتى لا يمسحه تنظيف اليوم الجديد في main.tsx
const KEY = 'azkari_user_pulses';
const READ_KEY = 'azkari_user_pulses_read';
const VAPID_PUBLIC = (import.meta as any).env?.VITE_VAPID_PUBLIC_KEY as string | undefined;

const todayKey = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Riyadh' });
function loadRead(): number {
  try { const r = JSON.parse(localStorage.getItem(READ_KEY) || '{}'); return r.date === todayKey() ? r.count || 0 : 0; } catch { return 0; }
}

export function PulsesSettings() {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState<PulseSettings>(() => parsePulses(localStorage.getItem(KEY)));
  const [read, setRead] = useState(loadRead);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const target = dailyTarget(settings);
  const pct = progressPct(read, target);

  const save = (next: PulseSettings) => { setSettings(next); localStorage.setItem(KEY, JSON.stringify(next)); };

  // «قرأته» من الإشعار يصل عبر Service Worker
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.data?.type === 'pulse-read') setRead((r) => {
        const count = r + 1;
        localStorage.setItem(READ_KEY, JSON.stringify({ date: todayKey(), count }));
        return count;
      });
    };
    navigator.serviceWorker?.addEventListener('message', onMsg);
    return () => navigator.serviceWorker?.removeEventListener('message', onMsg);
  }, []);

  async function syncSubscription(next: PulseSettings): Promise<string> {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return 'المتصفح لا يدعم إشعارات Push — ثبّت أذكاري كتطبيق أولاً.';
    if (!VAPID_PUBLIC) return 'الإشعارات لم تُفعَّل على الخادم بعد (مفتاح VAPID غير مضبوط).';
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') return 'لم يُسمح بالإشعارات من المتصفح.';
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({
      userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC),
    });
    const json = sub.toJSON();
    const { error } = await supabase.rpc('upsert_push_subscription', {
      p_endpoint: json.endpoint, p_p256dh: json.keys?.p256dh, p_auth: json.keys?.auth,
      p_enabled: next.enabled, p_interval: next.intervalMinutes,
      p_quiet_start: next.quietStart, p_quiet_end: next.quietEnd,
      p_types: next.types, p_timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Riyadh',
    });
    return error ? 'تعذّر حفظ الاشتراك على الخادم — تأكد أن جدول الإشعارات مُنشأ.' : 'تم تفعيل نبضات اليوم ✅ ستصلك حتى والموقع مغلق.';
  }

  async function toggleEnabled() {
    const next = { ...settings, enabled: !settings.enabled };
    save(next); setBusy(true); setMsg('');
    try { setMsg(await syncSubscription(next)); }
    catch { setMsg('حدث خطأ أثناء التفعيل، حاول مرة أخرى.'); }
    setBusy(false);
  }

  async function update(patch: Partial<PulseSettings>) {
    const next = { ...settings, ...patch };
    save(next);
    if (next.enabled) { try { await syncSubscription(next); } catch { /* يُعاد عند التفعيل التالي */ } }
  }

  async function testNow() {
    if (!('serviceWorker' in navigator)) return setMsg('المتصفح لا يدعم الإشعارات.');
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') return setMsg('لم يُسمح بالإشعارات من المتصفح.');
    const reg = await navigator.serviceWorker.ready;
    const pulse = pickPulse(settings.types, Math.floor(Date.now() / 86400000), read, new Date().getDay() === 5);
    await reg.showNotification('أذكاري — نبضة اليوم', {
      body: pulse?.text || 'سبحان الله وبحمده', icon: '/icon-192.png', badge: '/icon-192.png',
      tag: 'azkari-pulse', requireInteraction: true, dir: 'rtl', lang: 'ar',
      actions: [{ action: 'read', title: 'قرأته' }], data: { url: '/' },
    } as NotificationOptions);
    setMsg('أُرسل إشعار تجريبي 🔔');
  }

  const toggleType = (key: PulseType) => update({ types: { ...settings.types, [key]: !settings.types[key] } });

  return (
    <section className="pulses">
      <button type="button" className="pulses-open" onClick={() => setOpen(!open)} aria-expanded={open}>
        🔔 نبضات اليوم {settings.enabled ? '· مفعّلة' : ''} <span>{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <div className="pulses-body">
          <div className="pulse-card pulse-progress">
            <div>
              <h3>التقدم اليومي</h3>
              <p>إجمالي النبضات المقروءة: {read}</p>
              <p className="pulse-quiet">ساعات الهدوء: {settings.quietEnd} ص – {settings.quietStart} م</p>
            </div>
            <div className="pulse-ring" style={{ ['--pct' as any]: pct }}><strong>{pct}%</strong><small>{read}/{target}</small></div>
          </div>

          <div className="pulse-card">
            <div className="pulse-row">
              <div><h3>🔔 الإشعار الذكي الثابت</h3><p>يبقى حتى تضغط «قرأته» حسب دعم جهازك</p></div>
              <button type="button" role="switch" aria-checked={settings.enabled} disabled={busy}
                className={settings.enabled ? 'pulse-switch on' : 'pulse-switch'} onClick={toggleEnabled}><span /></button>
            </div>
            <div className="pulse-intervals">
              {([15, 30, 60, 120] as const).map((m) => (
                <button key={m} type="button" className={settings.intervalMinutes === m ? 'active' : ''}
                  onClick={() => update({ intervalMinutes: m })}>
                  {m === 15 ? 'كل ١٥ د' : m === 30 ? 'كل ٣٠ د' : m === 60 ? 'كل ساعة' : 'كل ساعتين'}
                </button>
              ))}
            </div>
            <button type="button" className="pulse-test" onClick={testNow}>▶ جرّب الإشعار الآن</button>
            {msg && <p className="pulse-msg" role="status">{msg}</p>}
          </div>

          <h3 className="pulse-types-title">أنواع النبضات في الإشعارات</h3>
          <p className="pulse-types-desc">اختر المحتوى الذي يصلك تلقائياً على شكل إشعار طوال اليوم</p>
          {PULSE_TYPES.map((t) => (
            <div className="pulse-card pulse-row" key={t.key}>
              <div><h4>{t.label} <span className="pulse-count">{t.count} نبضة</span></h4><p>{t.desc}</p></div>
              <button type="button" role="switch" aria-checked={settings.types[t.key]} aria-label={t.label}
                className={settings.types[t.key] ? 'pulse-switch on' : 'pulse-switch'} onClick={() => toggleType(t.key)}><span /></button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
