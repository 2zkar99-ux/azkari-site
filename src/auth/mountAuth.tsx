import { createRoot } from 'react-dom/client';
import { AuthModal, OPEN_EVENT } from './AuthModal';
import { supabase } from '../lib/supabase';
import { installSyncHook, startSync, stopSync } from './sync';

// نافذة الدخول تعمل في جذر مستقل، فلا تتداخل مع بقية التطبيق
const host = document.createElement('div');
host.id = 'auth-root';
document.body.appendChild(host);
createRoot(host).render(<AuthModal />);

const LOGIN_LABELS = ['دخول', 'تسجيل الدخول'];
const ACCOUNT_LABEL = 'حسابي';
const labelOf = (el: Element) => (el.textContent ?? '').replace(/\s+/g, ' ').trim();

// أي زر نصّه «دخول» (أو «حسابي» بعد الدخول) يفتح النافذة
document.addEventListener(
  'click',
  (e) => {
    const el = (e.target as HTMLElement | null)?.closest('button, a') as HTMLElement | null;
    if (!el || el.closest('#auth-root') || el.dataset.accountBtn) return;
    if (el.dataset.authBtn === '1' || LOGIN_LABELS.includes(labelOf(el))) {
      e.preventDefault();
      e.stopPropagation();
      window.dispatchEvent(new Event(OPEN_EVENT));
    }
  },
  true,
);

// تغيير نص زر الدخول الموجود في الترويسة حسب حالة الحساب
let loggedIn = false;
let button: HTMLElement | null = null;

function findButton(): HTMLElement | null {
  if (button && document.contains(button)) return button;
  const all = document.querySelectorAll<HTMLElement>('button, a');
  for (const el of all) {
    if (el.closest('#auth-root') || el.dataset.accountBtn) continue;
    if (el.dataset.authBtn === '1' || LOGIN_LABELS.includes(labelOf(el))) {
      el.dataset.authBtn = '1';
      el.dataset.authLabel ??= labelOf(el);
      button = el;
      return el;
    }
  }
  return null;
}

function paint() {
  const el = findButton();
  if (!el) return;
  const want = loggedIn ? ACCOUNT_LABEL : (el.dataset.authLabel ?? 'دخول');
  if (labelOf(el) === want) return;
  const textNode = Array.from(el.childNodes).find((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? '').trim());
  if (textNode) textNode.textContent = want;
  else el.textContent = want;
}

function onSession(session: { user: { id: string } } | null) {
  loggedIn = !!session;
  paint();
  if (session) void startSync(session.user.id);
  else stopSync();
}

if (supabase) {
  installSyncHook();
  supabase.auth.getSession().then(({ data }) => onSession(data.session));
  supabase.auth.onAuthStateChange((_event, session) => onSession(session));
  new MutationObserver(paint).observe(document.body, { childList: true, subtree: true });
}
