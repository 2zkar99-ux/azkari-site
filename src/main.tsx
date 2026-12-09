import SocialLinks from "./SocialLinks";
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import './auth/mountAuth';
import './legal/mountLegal';

const _today = new Date().toDateString();
if (localStorage.getItem("azkari_day") !== _today) {
  Object.keys(localStorage).forEach((k) => {
    const kl = k.toLowerCase();
    if (!kl.includes("login") && !kl.includes("auth") && !kl.includes("user") && !kl.includes("azkari_day")) {
      localStorage.removeItem(k);
    }
  });
  localStorage.setItem("azkari_day", _today);
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><><App/><SocialLinks/></></React.StrictMode>);