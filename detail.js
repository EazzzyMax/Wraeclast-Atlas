(() => {
  'use strict';

  function liveBadge(login) {
    if (!login) return '';
    return '<a class="live-badge" href="https://www.twitch.tv/'+login+'" target="_blank" rel="noopener noreferrer" aria-label="Смотреть эфир '+login+' на Twitch" data-login="'+login+'"'+(streamStatus.get(login)===true?'':' hidden')+' title="Сейчас в эфире на Twitch">Онлайн</a>';
  }

  function fitNames() {
    const nodes = [...document.querySelectorAll('.author-name, .acd-name')];
    for (const node of nodes) node.style.removeProperty('font-size');
    const sizes = nodes.map(node => {
      const available = node.clientWidth;
      if (!available || node.scrollWidth <= available) return null;
      const fixed = (node.querySelector('.live-badge:not([hidden])')?.offsetWidth || 0) + 7;
      const ratio = (available - fixed - 3) / (node.scrollWidth - fixed);
      return Math.floor(parseFloat(getComputedStyle(node).fontSize) * ratio * 10) / 10;
    });
    nodes.forEach((node, i) => { if (sizes[i]) node.style.fontSize = sizes[i] + 'px'; });
  }
  window.addEventListener('resize', fitNames);
  document.fonts.addEventListener('loadingdone', fitNames);

  const sites = {neversink:'filterblade.xyz', zizaran:'zizaran.com', kondyss:'kondyss.pl', yukidnk:'yukidnk.github.io',
    ghazzytv:'ghazzytv.com', p4wnyhof:'p4wnyhof.com', asmodeusclips:'asmology.com'};
  function siteIcon(id) {
    const img = el('img', 'site-favicon');
    img.alt = '';
    img.width = img.height = 22;
    img.src = 'assets/sites/' + id + (id === 'asmodeusclips' ? '.ico' : '.png');
    return img;
  }

  const filterProfile = /^https:\/\/www\.pathofexile\.com\/account\/view-profile\/[^/?#]+\/item-filters$/;

  function twitchLogin(original) {
    for (const item of [...original.sources,...original.prior_research_links,...original.profile_and_evidence_pages]) {
      const match = String(item.url || item).match(/^https?:\/\/(?:www\.)?twitch\.tv\/(\w+)\/?(?:[?#].*)?$/i);
      if (match && !/^(videos|directory|clips|downloads|settings)$/i.test(match[1])) return match[1].toLowerCase();
    }
    return '';
  }
  const streamStatus = new Map();
  function updateTwitch(a) {
    const live = streamStatus.get(a.dataset.login);
    a.classList.toggle('is-live',live === true);
    a.title = (a.dataset.audience || 'Twitch') + ' · ' + (live === true ? 'Сейчас в эфире' : live === false ? 'Вне эфира' : 'Статус неизвестен');
    a.setAttribute('aria-label',a.dataset.login+' · '+a.title);
  }
  function authorLinks({original, handle, id, name}, full = false) {
    const channel = original.sources.find(s => s.kind === 'channel' && /^https:\/\/(www\.)?youtube\.com\/(channel\/|@)/.test(s.url));
    const bili = original.sources.find(s => s.url.startsWith('https://space.bilibili.com/'));
    const links = new Map();
    if (channel || !bili) links.set('YouTube', channel?.url || 'https://www.youtube.com/' + handle);
    else links.set('Bilibili', bili.url);
    const login = twitchLogin(original);
    if (login) links.set('Twitch','https://www.twitch.tv/'+login);
    const titles = {website:id==='neversink'?'FilterBlade':'Личный сайт', filters:'Фильтры GGG', ninja:'poe.ninja · профиль'};
    const sheets = {
      madarapoe: /все лиги/, fubgun: /PoE2/, jungroan: /Jungroan Builds/,
      ruetoo: /PoE 2/, goratha: /общая таблица/, mas0ny11: /расчёты билдов/,
      jaytx: /обновлённая таблица/, alohaa: /1\.0 Martial Artist Wyvern/
    };
    for (const entry of [...original.sources, ...original.prior_research_links, ...original.profile_and_evidence_pages]) {
      const url = safeUrl(entry.url || entry);
      if (!url) continue;
      const host = url.hostname.replace(/^www\./, '');
      const parts = url.pathname.split('/').filter(Boolean);
      const channel = parts[0] === 's' ? parts[1] : parts[0];
      if (host === sites[id] && !links.has('website')) links.set('website', url.href);
      if (host === 'poe.ninja' && parts[0] === 'poe2' &&
          (parts[1] === 'profile' || parts[1] === 'builds' && parts.includes('character'))) {
        links.set('ninja', url.href);
        if (parts.includes('character')) titles.ninja = 'poe.ninja · архивный персонаж ' + decodeURIComponent(parts.at(-1));
      }
      if (full && host === 'reddit.com' && ['user','u'].includes(parts[0]) && parts[1])
        links.set('Reddit', 'https://www.reddit.com/user/' + parts[1] + '/');
      if (full && host === 'reddit.com' && parts[0] === 'r' && entry.shortcut === 'community') {
        links.set('Reddit', url.href);
        titles.Reddit = 'Reddit · r/' + parts[1];
      }
      if (host === 't.me' && entry.shortcut === 'telegram') links.set('Telegram',url.href);
      if (host === 't.me' && /^\w{5,}$/.test(channel || '') && !links.has('Telegram'))
        links.set('Telegram', 'https://t.me/' + channel);

      if ((host === 'discord.gg' && parts.length === 1 || host === 'discord.com' && parts[0] === 'invite' && parts[1])
          && entry.link_check?.result === 'invite_valid' && !links.has('Discord'))
        links.set('Discord', url.href);
      if (host === 'docs.google.com' && parts[0] === 'document' && entry.label)
        links.set(entry.label + ' (архив)', url.href);
      if (host === 'mobalytics.gg' && parts[0] === 'profile' && parts[1])
        links.set('Mobalytics', 'https://mobalytics.gg/profile/' + parts[1]);
      if (host === 'mobalytics.gg' && entry.shortcut === 'mobalytics')
        links.set('Mobalytics', url.href);
      if (host === 'docs.google.com' && parts[0] === 'spreadsheets' && entry.shortcut === 'sheets') {
        links.set('Таблица', url.href);
        titles.googlesheets = entry.label;
      }
      if (host === 'docs.google.com' && parts[0] === 'spreadsheets' && sheets[id]?.test(entry.label))
        links.set(['jaytx','alohaa'].includes(id) ? 'Таблица прокачки' : 'Таблица билдов', url.href);
    }
    for (const source of original.sources) {
      if (!['filters','ninja'].includes(source.shortcut) || !safeUrl(source.url)) continue;
      if (source.shortcut === 'filters' && !filterProfile.test(source.url)) continue;
      links.set(source.shortcut, source.url);
      titles[source.shortcut] = source.shortcutTitle;
    }
    const row = el('nav', 'author-links');
    row.setAttribute('aria-label', 'Ресурсы автора ' + name);
    const order = ['youtube','bilibili','telegram','twitch','discord','reddit','googlesheets','googledocs','mobalytics','ninja','filters','website'];
    for (const [label, href] of links) {
      const service = label.startsWith('Таблица') ? 'googlesheets' :
        label.startsWith('Google Docs') ? 'googledocs' : label.toLowerCase();
      const a = anchor('', href, 'service-' + service);
      a.style.order = order.indexOf(service);
      a.title = titles[service] || (service === 'googlesheets' ? 'Google Таблицы · ' + label : label);
      a.setAttribute('aria-label', name + ' · ' + a.title);
      const icon = el('span');
      icon.setAttribute('aria-hidden', 'true');
      if (service === 'website') a.append(siteIcon(id));
      else if (service === 'ninja') {
        const logo = el('img', 'ninja-logo');
        logo.alt = '';
        logo.width = logo.height = 22;
        logo.src = 'assets/services/ninja-logo.webp';
        a.append(logo);
      } else a.append(icon);
      if (service === 'twitch') { a.dataset.login = login; updateTwitch(a); }
      row.append(a);
    }
    return row;
  }

  const labels = {
    roles: { start: 'Личный старт', lean: 'Рассматривает', recommend: 'Рекомендует', test: 'Тестировал', endgame: 'Поздний эндгейм', theory: 'Теория', doubt: 'Сомневается' },
    languages: { ru: 'Русский', en: 'Английский', de: 'Немецкий', pl: 'Польский', ja: 'Японский', zh: 'Китайский', ko: 'Корейский' },
    checks: {
      responded: 'Адрес доступен', invite_valid: 'Приглашение активно', restricted: 'Автопроверка ограничена',
      not_verified: 'Доступ не подтверждён', not_found: 'Адрес не найден', login: 'Требуется вход'
    }
  };
  const paths = {
    x: 'M6 6L18 18M18 6L6 18',
    bookmark: 'M6 4h12v16l-6-4-6 4V4z',
    link: 'M14 4h6v6m-9 3 9-9M10 6H5v13h13v-5',
    search: 'M16.5 16.5 21 21m-2.5-10.5a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
    copy: 'M8 8h12v13H8zM16 8V3H3v13h5',
    yes: 'm5 12 4 4L19 6',
    unknown: 'M7 12h10'
  };
  let view;
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function svg(icon) {
    const ns = 'http://www.w3.org/2000/svg';
    const node = document.createElementNS(ns, 'svg');
    for (const [key, val] of Object.entries({
      viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.7',
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', focusable: 'false'
    })) node.setAttribute(key, val);
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', paths[icon]);
    node.append(path);
    return node;
  }
  function safeUrl(value) {
    try {
      const u = new URL(value);
      return ['https:', 'http:'].includes(u.protocol) ? u : null;
    } catch { return null; }
  }
  function anchor(text, value, cls) {
    const u = safeUrl(value);
    const a = el(u ? 'a' : 'span', cls, text);
    if (u) { a.href = u.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    return a;
  }
  function hostname(url) { return safeUrl(url)?.hostname.replace(/^www\./, '') || ''; }
  function btn(title, icon, cls, action, visible) {
    const b = el('button', cls);
    b.type = 'button';
    b.setAttribute('aria-label', title);
    b.title = title;
    if (icon) b.append(svg(icon));
    if (visible) b.append(el('span', '', visible));
    b.addEventListener('click', action);
    return b;
  }
  const flagFiles={ru:'ru',en:'gb',pl:'pl',de:'de',ja:'jp',zh:'cn',ko:'kr'};
  function languageFlag({lang}) {
    const language = labels.languages[lang];
    return language ? '<span class="card-language" data-language="'+language+'"><img src="assets/flags/'+flagFiles[lang]+'.svg" alt="'+language+'"></span>' : '';
  }
  function modeBadges({modes}) {
    return (modes?.hc ? '<span class="mode-badge mode-hc" title="Hardcore">HC</span>' : '') +
      (modes?.ssf ? '<span class="mode-badge mode-ssf" title="Solo Self-Found">SSF</span>' : '');
  }
  function modeInfo({modes = {}}) {
    const row = el('div', 'acd-mode-info');
    const defaults = [modes.hc == null && 'SC', modes.ssf == null && 'Trade'].filter(Boolean);
    row.append(el('strong', '', (modes.hc ? 'HC' : 'SC') + ' ' + (modes.ssf ? 'SSF' : 'Trade')));
    if (defaults.length) row.append(el('span', '', defaults.length === 2 ? 'По умолчанию, подтверждения нет' : defaults[0] + ' по умолчанию'));
    if (modes.url) row.append(anchor('Источник', modes.url, 'acd-pick-source'));
    if (modes.note) row.append(el('p', '', modes.note));
    return row;
  }
  function section(label) {
    const box = el('section', 'acd-section');
    box.append(el('h3', 'acd-heading', label));
    return box;
  }
  function prose(container, text) {
    for (const par of (text || '').split(/\n\s*\n/g).filter(Boolean)) {
      const p = el('p', 'acd-prose');
      let start = 0;
      const re = /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g;
      for (const m of par.matchAll(re)) {
        p.append(par.slice(start, m.index), anchor(m[1], m[2]));
        start = m.index + m[0].length;
      }
      p.append(par.slice(start));
      container.append(p);
    }
  }
  function setFav(state, node) {
    state.favorite = !!state.favorite;
    const label = state.favorite ? 'Убрать из избранного' : 'Добавить в избранное';
    node.setAttribute('aria-pressed', String(state.favorite));
    node.setAttribute('aria-label', label);
    node.title = label;
  }
  function knownPageLabel(url, original) {
    const found = [...(original.sources || []), ...(original.prior_research_links || [])].find(s => s.url === url);
    if (found) return found.label;
    const u = safeUrl(url);
    if (!u) return url;
    if (u.hostname.includes('youtube.com')) {
      if (u.pathname.endsWith('/about')) return 'Описание YouTube-канала';
      if (u.searchParams.has('v')) return 'Видео YouTube · ' + u.searchParams.get('v');
    }
    return hostname(url) + (u.pathname === '/' ? '' : u.pathname.replace(/\/$/, ''));
  }
  function overview(state) {
    const c = state.creator, o = c.original || {};
    const frag = document.createDocumentFragment();
    if (c.summary) frag.append(el('p', 'acd-lead', c.summary));
    frag.append(modeInfo(c));
    if (c.review) {
      const update = section(c.review.heading || 'По сравнению с 9 декабря');
      update.append(el('p', '', c.review.before));
      if (c.review.heading && c.review.urls.length) update.append(el('strong', '', 'Новые источники'));
      if (c.review.after !== c.summary) update.append(el('p', '', c.review.after));
      for (const url of c.review.urls) {
        const item = o.sources.find(s => s.url === url);
        if (item) {
          const line = el('p');
          line.append(anchor(item.label, url, 'acd-pick-source'));
          update.append(line);
        }
      }
      frag.append(update);
    }
    if (c.picks?.length) {
      const box = section('Классы и билды');
      for (const pick of c.picks) {
        const p = el('div', 'acd-pick');
        const role = el('span', 'acd-role', labels.roles[pick.role] || pick.role);
        role.dataset.role = pick.role;
        const info = el('div', 'acd-pick-info');
        const title = [pick.classId, pick.spec].filter(Boolean).join(' · ');
        if (title) info.append(el('strong', '', title));
        const detail = pick.build || (pick.archetypes || []).join(' · ');
        if (detail) info.append(el('span', '', detail));
        if (safeUrl(pick.source)) info.append(anchor('Источник', pick.source, 'acd-pick-source'));
        p.append(role, info);
        box.append(p);
      }
      frag.append(box);
    }
    if(c.starterBuilds?.length){
      const box=section('В каталоге стартеров'), list=el('ul','acd-evidence');
      for(const build of c.starterBuilds){
        const li=el('li'), a=el('a','',build.title);
        a.href='?tab=starters&build='+encodeURIComponent(build.id);li.append(a);list.append(li);
      }
      box.append(list);frag.append(box);
    }

    if (o.prior_notes || o.limits) {
      const notes = section('Архив на 9 декабря');
      prose(notes, o.prior_notes);
      if (o.limits) notes.append(el('p', 'acd-limit', o.limits));
      frag.append(notes);
    }
    const pages = Array.from(new Set([...(o.prior_research_links || []).map(v => v.url), ...(o.profile_and_evidence_pages || [])].filter(Boolean)));
    if (pages.length) {
      const more = el('details', 'acd-extra');
      more.append(el('summary', '', 'Материалы проверки · ' + pages.length));
      const list = el('ul', 'acd-evidence');
      for (const url of pages) {
        const li = el('li');
        li.append(anchor(knownPageLabel(url, o), url));
        list.append(li);
      }
      more.append(list);
      frag.append(more);
    }
    return frag;
  }
  function fold(v) { return String(v || '').toLocaleLowerCase('ru').replace(/ё/g, 'е'); }
  const platforms = {
    'youtube.com':'youtube','youtu.be':'youtube','twitch.tv':'twitch','discord.gg':'discord',
    'discord.com':'discord','t.me':'telegram','reddit.com':'reddit','mobalytics.gg':'mobalytics',
    'x.com':'x','twitter.com':'x','instagram.com':'instagram','tiktok.com':'tiktok',
    'patreon.com':'patreon','bilibili.com':'bilibili','vk.com':'vk','podcasts.apple.com':'applepodcasts',
    'boosty.to':'boosty','linktr.ee':'linktree','facebook.com':'facebook','spotify.com':'spotify',
    'github.com':'github','kick.com':'kick','steamcommunity.com':'steam','steampowered.com':'steam',
    'soundcloud.com':'soundcloud','notion.site':'notion','naver.com':'naver','itch.io':'itchdotio',
    'claude.ai':'claude','note.com':'note'
  };
  function sourceLink(label, href) {
    const a = anchor(label, href, 'acd-platform');
    const host = hostname(href);
    const domain = Object.keys(platforms).find(d => host === d || host.endsWith('.' + d));
    const service = host === 'poe.ninja' ? 'ninja' :
      filterProfile.test(href) ? 'filters' :
      host === 'docs.google.com' ?
      (safeUrl(href).pathname.startsWith('/spreadsheets/') ? 'googlesheets' : 'googledocs') : platforms[domain];
    const icon = el('span', 'source-icon', service ? '' : host.slice(0,1).toUpperCase());
    icon.setAttribute('aria-hidden','true');
    a.classList.add('service-' + (service || 'site'));
    const owner = Object.keys(sites).find(id => sites[id] === host);
    a.prepend(owner ? siteIcon(owner) : icon);
    return a;
  }
  function sourceRow(s) {
    const box = el('article', 'acd-source');
    const top = sourceLink(s.label, s.url);
    top.classList.add('acd-source-link');
    box.append(top);
    if (s.note) box.append(el('p', '', s.note));
    if (s.date && s.kind === 'resource') box.append(el('time', 'acd-source-meta', s.date));
    return box;
  }
  function renderList(state, container) {
    const q = fold(state.query).trim();
    const all = state.creator.original?.sources || [];
    const rows = all.filter(s => fold([s.label, s.note, s.url, s.date].join(' ')).includes(q));
    container.replaceChildren();
    if (q) {
      const tally = el('p', 'acd-count', 'Найдено ' + rows.length + ' из ' + all.length);
      tally.setAttribute('role', 'status');
      container.append(tally);
    }
    if (!rows.length) {
      container.append(el('p', 'acd-noresults', 'Источников по этому запросу нет.'));
      return;
    }
    for (const [kind, name] of [['channel', 'Каналы и сообщества'], ['resource', 'Планеры и материалы']]) {
      const group = rows.filter(s => kind === 'channel' ? s.kind === 'channel' : s.kind !== 'channel');
      if (!group.length) continue;
      const box = section(name + ' · ' + group.length);
      group.forEach(s => box.append(sourceRow(s)));
      container.append(box);
    }
  }
  async function copySources(state, button) {
    const c = state.creator, o = c.original;
    const text = [c.name, ...o.sources.map(s => s.label + ' — ' + s.url + (s.note ? '\n' + s.note : ''))].join('\n\n');
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      const area = el('textarea', 'acd-temp');
      area.value = text;
      state.dialog.append(area);
      area.focus(); area.select();
      try { ok = document.execCommand('copy'); } catch { /* Browser restricts clipboard. */ }
      area.remove(); button.focus();
    }
    if (view !== state) return;
    const message = state.dialog.querySelector('.acd-live');
    if (ok) {
      button.lastElementChild.textContent = 'Скопировано';
      message.textContent = 'Ссылки автора скопированы.';
      return;
    }
    let field = state.dialog.querySelector('.acd-copy-manual');
    if (!field) {
      field = el('textarea', 'acd-copy-manual');
      field.setAttribute('aria-label', 'Ссылки автора для копирования');
      field.readOnly = true;
      button.closest('.acd-source-tools').after(field);
    }
    field.value = text; field.focus(); field.select();
    message.textContent = 'Выделите и скопируйте ссылки из текстового поля.';
  }
  function sourcesPanel(state) {
    const frag = document.createDocumentFragment();
    const tools = el('div', 'acd-source-tools');
    const field = el('label', 'acd-search');
    field.append(svg('search'));
    const input = el('input');
    input.type = 'search'; input.placeholder = 'Найти источник'; input.value = state.query;
    input.setAttribute('aria-label', 'Найти источник автора');
    field.append(input);
    const copy = btn('Скопировать все ссылки автора', 'copy', 'acd-copy', () => copySources(state, copy), 'Копировать');
    tools.append(field, copy);
    const list = el('div', 'acd-sourcelist');
    const live = el('div', 'acd-live');
    live.setAttribute('aria-live', 'polite');
    input.addEventListener('input', () => { state.query = input.value; renderList(state, list); });
    renderList(state, list);
    frag.append(tools, live, list);
    return frag;
  }
  function tab(state, kind) {
    state.tab = kind;
    for (const [k, button] of Object.entries(state.buttons)) {
      const selected = k === kind;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    }
    state.content.setAttribute('aria-labelledby', state.buttons[kind].id);
    state.content.replaceChildren(kind === 'overview' ? overview(state) : sourcesPanel(state));
    state.content.scrollTop = 0;
  }
  function switchByKey(state, e) {
    const keys = ['overview', 'sources'];
    let kind;
    if (e.key === 'Home') kind = 'overview';
    if (e.key === 'End') kind = 'sources';
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') kind = keys.find(k => k !== state.tab);
    if (!kind) return;
    e.preventDefault(); tab(state, kind); state.buttons[kind].focus();
  }
  function open(creator, callbacks = {}) {
    if (!creator || !creator.original) return;
    if (view) close();
    const dialog = el('dialog', 'acd');
    dialog.setAttribute('aria-labelledby', 'acd-name');
    const state = { creator, callbacks, dialog, favorite: callbacks.isFavorite, buttons: {}, query: '', tab: '', previousFocus: document.activeElement };
    view = state;
    const head = el('header', 'acd-header');
    const intro = el('div', 'acd-intro');
    const bar = el('div', 'acd-topline');
    bar.append(el('span', 'acd-kicker', 'Профиль автора'));
    const actions = el('div', 'acd-actions');
    const fav = btn('Добавить в избранное', 'bookmark', 'acd-iconbtn', () => {
      const result = callbacks.onFavorite?.();
      state.favorite = typeof result === 'boolean' ? result : !state.favorite;
      setFav(state, fav);
    });
    setFav(state, fav);
    const dismiss = btn('Закрыть карточку', 'x', 'acd-iconbtn', close);
    actions.append(fav, dismiss); bar.append(actions);
    const avatar = el('div', 'acd-avatar', String(creator.name).slice(0, 2).toUpperCase());
    const fallbackHandle = safeUrl(creator.original.sources?.[0]?.url)?.pathname.split('/').pop() || '';
    const handle = String(creator.handle || fallbackHandle).split('/').pop().replace(/^@/, '');
    if (handle) {
      const img = el('img'); img.alt = '';
      img.src = 'assets/avatars/' + encodeURIComponent(handle.toLowerCase()) + '.webp';
      img.addEventListener('error', () => img.remove(), { once: true });
      avatar.append(img);
    }
    const bio = el('div', 'acd-titleblock');
    const title = el('h2', 'acd-name', creator.name); title.id = 'acd-name'; bio.append(title);
    const meta = el('div', 'acd-authormeta');
    if (labels.languages[creator.lang]) meta.append(el('span', '', labels.languages[creator.lang]));
    meta.insertAdjacentHTML('beforeend', modeBadges(creator));
    bio.append(meta); intro.append(avatar, bio);
    title.insertAdjacentHTML('beforeend', liveBadge(twitchLogin(creator.original)));
    head.append(bar, intro, authorLinks(creator, true));
    const tabs = el('div', 'acd-tabs'); tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Разделы карточки');
    for (const [key, name] of [['overview', 'Обзор'], ['sources', 'Источники (' + (creator.original.sources?.length || 0) + ')']]) {
      const b = btn(name, null, 'acd-tab', () => tab(state, key), name);
      b.setAttribute('role', 'tab'); b.id = 'acd-tab-' + key; b.setAttribute('aria-controls', 'acd-panel');
      b.addEventListener('keydown', e => switchByKey(state, e));
      state.buttons[key] = b; tabs.append(b);
    }
    state.content = el('div', 'acd-content');
    state.content.id = 'acd-panel'; state.content.tabIndex = 0; state.content.setAttribute('role', 'tabpanel');
    dialog.append(head, tabs, state.content);
    tab(state, callbacks.tab === 'sources' ? 'sources' : 'overview');
    dialog.addEventListener('close', () => cleanup(state), { once: true });
    dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
    let backdropStart = false;
    dialog.addEventListener('pointerdown', e => { backdropStart = e.target === dialog; });
    dialog.addEventListener('click', e => {
      const r = dialog.getBoundingClientRect();
      if (backdropStart && e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) close();
      backdropStart = false;
    });
    document.body.append(dialog);
    document.documentElement.classList.add('acd-lock');
    dialog.showModal();
    fitNames();
    dismiss.focus({ preventScroll: true });
  }
  function cleanup(state) {
    if (state.cleaned) return;
    state.cleaned = true;
    state.dialog.remove();
    if (view === state) {
      view = undefined;
      document.documentElement.classList.remove('acd-lock');
      if (state.previousFocus?.isConnected) state.previousFocus.focus?.({ preventScroll: true });
    }
    state.callbacks.onClose?.();
  }
  function close() {
    if (!view) return;
    const state = view;
    if (state.dialog.open) state.dialog.close();
    cleanup(state);
  }
  window.AuthorDetail = { twitchLogin, streamStatus, updateTwitch, open, close, authorLinks, sourceLink, liveBadge, modeBadges, languageFlag, fitNames };
})();
