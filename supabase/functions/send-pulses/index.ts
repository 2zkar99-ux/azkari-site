// نبضات اليوم — إرسال Web Push مجدول (كل ١٥ دقيقة عبر pg_cron، انظر supabase/push_cron.sql)
// الأسرار في Supabase Edge Function secrets فقط، لا تُرسل في المحادثة أبداً:
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto:...), CRON_SECRET
// SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY يوفّرهما Supabase تلقائياً.
// @ts-ignore Deno npm specifier
import webpush from 'npm:web-push@3.6.7';
// @ts-ignore Deno npm specifier
import { createClient } from 'npm:@supabase/supabase-js@2';

const CONTENT: Record<string, string[]> = {
  adhkar: ['سبحان الله وبحمده', 'أستغفر الله العظيم وأتوب إليه', 'حسبي الله لا إله إلا هو عليه توكلت', 'يا حي يا قيوم برحمتك أستغيث'],
  verses: ['﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾', '﴿إِنَّ مَعَ الْعُسْرِ يُسْرًا﴾', '﴿فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ﴾', '﴿إِنَّ اللَّهَ مَعَ الصَّابِرِينَ﴾'],
  facts: ['هل تعلم؟ سورة الإخلاص تعدل ثلث القرآن.', 'هل تعلم؟ الدعاء بين الأذان والإقامة لا يُرد.', 'هل تعلم؟ آية الكرسي أعظم آية في كتاب الله.', 'هل تعلم؟ أحب الأعمال إلى الله أدومها وإن قل.'],
  salawat: ['اللهم صلِّ وسلم على نبينا محمد ﷺ', 'من صلى عليّ صلاة صلى الله عليه بها عشراً ﷺ'],
};
const COUNTS: Record<string, number> = { adhkar: 8, verses: 8, facts: 10, salawat: 3 };
const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const inQuiet = (now: number, s: string, e: string) =>
  toMin(s) <= toMin(e) ? now >= toMin(s) && now < toMin(e) : now >= toMin(s) || now < toMin(e);

function localParts(tz: string) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'short',
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value || '';
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    minutes: Number(get('hour')) % 24 * 60 + Number(get('minute')),
    friday: get('weekday') === 'Fri',
  };
}

// @ts-ignore Deno global
const PUSH_HOSTS = /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)$/;
function secretOk(given: string | null, expected: string | undefined): boolean {
  if (!given || !expected) return false; // fail closed إن لم يُضبط السر
  const a = new TextEncoder().encode(given), b = new TextEncoder().encode(expected);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

Deno.serve(async (req: Request) => {
  // @ts-ignore Deno global
  const env = Deno.env;
  if (req.method !== 'POST' || !secretOk(req.headers.get('x-cron-secret'), env.get('CRON_SECRET'))) {
    return new Response('unauthorized', { status: 401 });
  }
  webpush.setVapidDetails(env.get('VAPID_SUBJECT') || 'mailto:admin@example.com',
    env.get('VAPID_PUBLIC_KEY'), env.get('VAPID_PRIVATE_KEY'));
  const supabase = createClient(env.get('SUPABASE_URL'), env.get('SUPABASE_SERVICE_ROLE_KEY'));
  // كل الاشتراكات على دفعات مرتبة، حتى لا تزاحم اشتراكات وهمية
  // الحقيقيين خارج أول 1000.
  const subs: any[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from('push_subscriptions')
      .select('*').eq('enabled', true).order('endpoint').range(from, from + 999);
    if (error) return Response.json({ error: 'internal' }, { status: 500 });
    subs.push(...(data || []));
    if (!data || data.length < 1000) break;
  }

  let sent = 0, skipped = 0, removed = 0;
  for (const s of subs) {
   try {
    // دفاع ثانٍ: لا نرسل إلا لخدمات Push معروفة (حتى لو دخل صف قديم/خبيث)
    let host = '';
    try { host = new URL(s.endpoint).hostname; } catch { /* يُتخطى أدناه */ }
    if (!PUSH_HOSTS.test(host)) { skipped++; continue; }
    const local = localParts(s.timezone || 'Asia/Riyadh');
    const types = Object.keys(CONTENT).filter((k) => s.types?.[k] && (k !== 'salawat' || local.friday));
    const target = types.reduce((n, k) => n + COUNTS[k], 0);
    const sentToday = s.sent_date === local.date ? s.sent_today : 0;
    const due = !s.last_sent_at || Date.now() - new Date(s.last_sent_at).getTime() >= s.interval_minutes * 60000;
    if (!types.length || sentToday >= target || !due || inQuiet(local.minutes, s.quiet_start, s.quiet_end)) { skipped++; continue; }

    const daySeed = Math.floor(Date.parse(local.date) / 86400000);
    const type = types[(daySeed + sentToday) % types.length];
    const pool = CONTENT[type];
    const payload = JSON.stringify({
      title: 'أذكاري — نبضة اليوم', body: pool[(daySeed * 7 + sentToday) % pool.length], url: '/',
    });
    // حجز ذرّي قبل الإرسال (CAS على القيم المقروءة): تشغيلان متزامنان
    // لا يرسلان النبضة نفسها مرتين؛ الفائز وحده يرسل.
    const claimAt = new Date().toISOString();
    let claim = supabase.from('push_subscriptions').update({
      last_sent_at: claimAt, sent_date: local.date, sent_today: sentToday + 1,
    }).eq('endpoint', s.endpoint).eq('sent_today', s.sent_today)
      .eq('updated_at', s.updated_at);
    claim = s.last_sent_at
      ? claim.eq('last_sent_at', s.last_sent_at)
      : claim.is('last_sent_at', null);
    const { data: claimed, error: claimError } = await claim.select('endpoint');
    if (claimError || !claimed?.length) { skipped++; continue; }
    try {
      await webpush.sendNotification(
        { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload,
        { TTL: 3600, urgency: 'normal' },
      );
      sent++;
    } catch (e: any) {
      if (e?.statusCode === 404 || e?.statusCode === 410) {
        await supabase.from('push_subscriptions').delete().eq('endpoint', s.endpoint);
        removed++;
      } else {
        // فشل الإرسال: أعد الحجز كما كان حتى تُعاد المحاولة لاحقاً
        await supabase.from('push_subscriptions').update({
          last_sent_at: s.last_sent_at, sent_date: s.sent_date, sent_today: s.sent_today,
        }).eq('endpoint', s.endpoint).eq('last_sent_at', claimAt)
          .eq('sent_today', sentToday + 1);
        skipped++;
      }
    }
   } catch { skipped++; } // صف فاسد (منطقة زمنية مثلاً) لا يعطّل البقية
  }
  return Response.json({ sent, skipped, removed });
});
