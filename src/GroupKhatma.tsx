import { useCallback, useEffect, useState } from "react";
import {
  KHATMA_TOTAL,
  cleanName,
  inviteUrl,
  khatmaProgress,
  isParticipantToken,
  newParticipantToken,
  nextFreeJuz,
  parseKhatmaCode,
  participantPartsKey,
  participantTokenKey,
  type KhatmaData,
} from "./lib/khatma";
import { recordShare } from "./lib/metrics";
import { supabase } from "./lib/supabase";

// الختمة الجماعية «معاً نختم»: إنشاء ختمة برابط دعوة، وحجز الأجزاء
// الثلاثين وإتمامها بلا حساب — لكل مشارك رمز مستقل محفوظ على
// جهازه (الخادم يخزّن بصمته فقط)، والاسم للعرض. البيانات
// المشتركة في Supabase عبر RPC (supabase/group_khatma.sql)، فلا خدمة
// خارجية جديدة ولا تعديل CSP. المشاركة تُقاس عند النجاح فقط.
const CODE_KEY = "azkari_user_khatma";
const NAME_KEY = "azkari_user_khatma_name";

function stored(key: string): string {
  try { return localStorage.getItem(key) ?? ""; } catch { return ""; }
}
function store(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* التخزين غير متاح */ }
}
// رمز مشارك مستقل لهذه الختمة على هذا الجهاز: يُنشأ عند أول حجز
// ويُرسل مع كل إجراء؛ الخادم يقارن بصمته فقط. لا يظهر في الرابط.
function participantToken(code: string): string {
  const key = participantTokenKey(code);
  const existing = stored(key);
  if (isParticipantToken(existing)) return existing;
  const token = newParticipantToken();
  store(key, token);
  return token;
}
function myParts(code: string): number[] {
  try {
    const parsed = JSON.parse(stored(participantPartsKey(code)) || "[]");
    return Array.isArray(parsed) ? parsed.filter((x) => Number.isInteger(x)) : [];
  } catch { return []; }
}
function rememberPart(code: string, juz: number, add: boolean) {
  const parts = new Set(myParts(code));
  if (add) parts.add(juz); else parts.delete(juz);
  store(participantPartsKey(code), JSON.stringify([...parts]));
}

export function GroupKhatma() {
  const [code, setCode] = useState<string | null>(
    () => parseKhatmaCode(location.search) ?? (stored(CODE_KEY) || null),
  );
  const [data, setData] = useState<KhatmaData | null>(null);
  const [name, setName] = useState(() => stored(NAME_KEY));
  const [title, setTitle] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (c: string) => {
    const { data: row, error } = await supabase.rpc("khatma_get", { p_code: c });
    if (error || !row) {
      setData(null);
      setMsg("تعذّر تحميل الختمة — تأكد من رابط الدعوة، أو أنشئ ختمة جديدة.");
      return;
    }
    setData(row as KhatmaData);
  }, []);

  useEffect(() => { if (code) void load(code); }, [code, load]);

  function adopt(c: string) {
    setCode(c);
    store(CODE_KEY, c);
    history.replaceState(null, "", `/?tab=quran&khatma=${c}`);
  }

  async function shareInvite(c: string, khatmaTitle: string) {
    const url = inviteUrl(c, location.origin);
    const text = `🤲 معاً نختم: «${khatmaTitle}»\nاختر جزءاً وشاركنا أجر الختمة:\n${url}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "معاً نختم — أذكاري", text, url });
        recordShare();
        setMsg("تمت مشاركة رابط الدعوة 🌿");
      } catch { /* ألغى المستخدم المشاركة: لا قياس */ }
    } else {
      try {
        await navigator.clipboard.writeText(text);
        recordShare();
        setMsg("تم نسخ رابط الدعوة — الصقه لمن تحب 🌿");
      } catch {
        setMsg(`رابط الدعوة: ${url}`);
      }
    }
  }

  async function create() {
    setBusy(true);
    setMsg("");
    const { data: newCode, error } = await supabase.rpc("khatma_create", {
      p_title: title.trim() || "ختمة جماعية",
    });
    setBusy(false);
    if (error || typeof newCode !== "string") {
      setMsg("تعذّر إنشاء الختمة الآن — حاول مرة أخرى.");
      return;
    }
    adopt(newCode);
    await shareInvite(newCode, title.trim() || "ختمة جماعية");
  }

  async function act(fn: "khatma_claim" | "khatma_done" | "khatma_release", juz: number) {
    const who = cleanName(name);
    if (!code) return;
    if (!who) {
      setMsg("اكتب اسمك أولاً عشان يُحجز الجزء باسمك.");
      return;
    }
    store(NAME_KEY, who);
    setBusy(true);
    const token = participantToken(code);
    let { data: ok, error } = await supabase.rpc(fn, {
      p_code: code, p_juz: juz, p_name: who, p_token: token,
    });
    // توافق مؤقت قبل تطبيق SQL الرمز على الإنتاج: إن لم تعرف القاعدة
    // p_token بعد نرجع للصيغة القديمة؛ بعد التطبيق تُرفض الحجوزات
    // الجديدة بلا رمز ويُشترط الرمز للإتمام والتحرير.
    if (error && /p_token|function|schema cache/i.test(error.message ?? "")) {
      ({ data: ok, error } = await supabase.rpc(fn, {
        p_code: code, p_juz: juz, p_name: who,
      }));
    }
    if (!error && ok === true && fn !== "khatma_done") {
      rememberPart(code, juz, fn === "khatma_claim");
    }
    setBusy(false);
    if (error || ok !== true) {
      setMsg(fn === "khatma_claim"
        ? "سبقك غيرك لهذا الجزء — اختر جزءاً آخر."
        : "تعذّر تنفيذ الطلب — الإتمام والتحرير من الجهاز نفسه الذي حجز الجزء.");
    } else {
      setMsg(fn === "khatma_done" ? "تقبّل الله 🌿" : "");
    }
    await load(code);
  }

  const progress = data ? khatmaProgress(data.parts) : null;
  const byJuz = new Map((data?.parts ?? []).map((p) => [p.juz, p]));
  const who = cleanName(name);

  return (
    <section className="khatma" aria-label="الختمة الجماعية معاً نختم">
      <div className="khatma-frame">
        <div className="khatma-card">
          <h2 className="khatma-title">🤲 معاً نختم</h2>
          {!code || !data ? (
            <>
              <p className="khatma-sub">
                أنشئ ختمة جماعية وشارك رابط الدعوة مع أهلك وأصدقائك،
                وكل واحد يختار جزءاً من الثلاثين حتى تكتمل الختمة معاً.
              </p>
              <input
                className="khatma-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="اسم الختمة (مثال: ختمة عن والدتي)"
                maxLength={60}
                aria-label="اسم الختمة"
              />
              <button className="khatma-main" disabled={busy} onClick={() => void create()}>
                أنشئ ختمة وشارك رابط الدعوة
              </button>
            </>
          ) : (
            <>
              <p className="khatma-sub">«{data.title}»</p>
              <p className="khatma-count">
                أُتمّ {progress!.done} من {KHATMA_TOTAL} جزءاً
                {progress!.claimed > progress!.done &&
                  ` — وحُجز ${progress!.claimed - progress!.done} بانتظار الإتمام`}
              </p>
              <div className="wird-progress" aria-hidden="true">
                <div style={{ transform: `scaleX(${progress!.pct / 100})` }} />
              </div>
              {progress!.complete ? (
                <p className="wird-done">🎉 تقبّل الله — اكتملت الختمة معاً</p>
              ) : (
                <>
                  <input
                    className="khatma-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="اسمك (يظهر بجانب جزئك)"
                    maxLength={40}
                    aria-label="اسمك"
                  />
                  <div className="khatma-grid">
                    {Array.from({ length: KHATMA_TOTAL }, (_, i) => i + 1).map((juz) => {
                      const part = byJuz.get(juz);
                      const mine = !!part && (myParts(code).includes(juz) || (who !== "" && part.name === who));
                      if (!part) {
                        return (
                          <button key={juz} disabled={busy} className="khatma-juz free"
                            onClick={() => void act("khatma_claim", juz)}
                            aria-label={`احجز الجزء ${juz}`}>
                            {juz}
                          </button>
                        );
                      }
                      if (mine && !part.done) {
                        return (
                          <button key={juz} disabled={busy} className="khatma-juz mine"
                            onClick={() => void act("khatma_done", juz)}
                            aria-label={`الجزء ${juz} محجوز باسمك — اضغط عند إتمامه`}>
                            {juz} ✓
                          </button>
                        );
                      }
                      return (
                        <span key={juz} className={`khatma-juz ${part.done ? "done" : "taken"}`}
                          title={`الجزء ${juz}: ${part.name}${part.done ? " — أُتمّ" : ""}`}>
                          {part.done ? `${juz} ✅` : juz}
                          <small>{part.name}</small>
                        </span>
                      );
                    })}
                  </div>
                  <p className="khatma-hint">
                    اضغط رقم جزء حر لحجزه باسمك، واضغط جزأك مرة أخرى عند إتمامه.
                    {nextFreeJuz(data.parts) === null && " حُجزت الأجزاء كلها — بانتظار إتمامها."}
                  </p>
                  {data.parts.filter((p) => !p.done && (myParts(code).includes(p.juz) || (who !== "" && p.name === who))).map((p) => (
                    <button key={p.juz} disabled={busy} className="khatma-release"
                      onClick={() => void act("khatma_release", p.juz)}>
                      حرّر الجزء {p.juz} (حجزته بالخطأ)
                    </button>
                  ))}
                </>
              )}
              <div className="wird-row">
                <button disabled={busy} onClick={() => void shareInvite(code, data.title)}>
                  📤 ادعُ غيرك للختمة
                </button>
                <button disabled={busy} onClick={() => { setCode(null); setData(null); setMsg(""); }}>
                  ختمة جديدة
                </button>
              </div>
            </>
          )}
          {msg && <p className="khatma-msg" role="status">{msg}</p>}
        </div>
      </div>
    </section>
  );
}
