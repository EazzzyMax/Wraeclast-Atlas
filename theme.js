// Run before the stylesheets so an explicit choice wins on the first paint.
(() => {
  'use strict';
  const key = 'wraeclast-atlas.theme';
  const system = matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  let choice, button;
  try { choice = localStorage.getItem(key); } catch {}

  function apply() {
    const dark = choice === 'dark' || (choice !== 'light' && system.matches);
    root.dataset.theme = dark ? 'dark' : 'light';
    root.style.colorScheme = root.dataset.theme;
    if (!button) return;
    button.setAttribute('aria-pressed', String(dark));
    button.title = dark ? 'Включить светлую тему' : 'Включить тёмную тему';
  }
  apply();
  system.addEventListener('change', apply);
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    choice = event.newValue;
    apply();
  });
  document.addEventListener('DOMContentLoaded', () => {
    button = document.getElementById('theme-toggle');
    button.hidden = false;
    apply();
    button.addEventListener('click', () => {
      choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
      apply();
      try { localStorage.setItem(key, choice); } catch {}
    });
  });
})();

(() => {
  if (window.self !== window.top) return;
  const root = document.documentElement;
  root.classList.add('atlas-shadow');
  function moveShadow() {
    root.style.setProperty('--shadow-y', -Math.max(0, window.scrollY) / 5 + 'px');
  }
  window.addEventListener('scroll', moveShadow, {passive:true});
  window.addEventListener('pageshow', moveShadow);
  moveShadow();
})();
