import SocialLinks from "./SocialLinks";
import InstallPrompt from "./InstallPrompt";
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import './auth/mountAuth';
import './legal/mountLegal';
import { initMetrics } from './lib/metrics';

const _today = new Date().toDateString();
if (localStorage.getItem("azkari_day") !== _today) {
  Object.keys(localStorage).forEach((k) => {
    const kl = k.toLowerCase();
    if (!kl.includes("login") && !kl.includes("auth") && !kl.includes("user") && !kl.includes("azkari_day") && k !== "azkari_state_v1" && k !== "azkari_user_wird" && k !== "azkari_sync_owner" && k !== "azkari_sync_meta" && k !== "azkari_guest_backup" && !k.startsWith("azkari_user_khatma_token_") && !k.startsWith("azkari_user_khatma_parts_")) {
      localStorage.removeItem(k);
    }
  });
  localStorage.setItem("azkari_day", _today);
}

// Capture the install event as early as possible so it is never missed
// if Chrome fires it before the InstallPrompt component mounts.
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  (window as unknown as { __azkariInstallPrompt?: Event }).__azkariInstallPrompt = e;
  window.dispatchEvent(new Event("azkari-install-ready"));
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => { navigator.serviceWorker.register("/sw.js").catch(() => {}); });
}

initMetrics();

createRoot(document.getElementById('root')!).render(<React.StrictMode><><App/><SocialLinks/><InstallPrompt/></></React.StrictMode>);
