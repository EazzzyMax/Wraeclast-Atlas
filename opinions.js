(() => {
  'use strict';

  const modes = [
    ['start', 'Личный старт', 'Объявленный личный старт'],
    ['lean', 'Склоняются', 'Предварительный выбор автора'],
    ['recommend', 'Рекомендуют', 'Рекомендации зрителям'],
    ['test', 'Пробовали', 'Собственный тест в 1.0'],
    ['endgame', 'Эндгейм', 'Идеи для позднего эндгейма'],
    ['theory', 'Теории', 'Идеи сборок до проверки в клиенте'],
    ['doubt', 'Сомневаются', 'Сомнения и критика'],
  ];

  const classes = {
    Duelist: 'Duelist', Shadow: 'Shadow', Warrior: 'Warrior',
    Witch: 'Witch', Sorceress: 'Sorceress', Ranger: 'Ranger',
    Druid: 'Druid', Mercenary: 'Mercenary', Huntress: 'Huntress', Monk: 'Monk',
  };

  function el(tag, style, text) {
    const node = document.createElement(tag);
    if (style) node.className = style;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(style, text, fn) {
    const node = el('button', style, text);
    node.type = 'button';
    node.addEventListener('click', fn);
    return node;
  }

  function displayClass(key) {
    return classes[key] || key;
  }

  function buildDescription(picks) {
    const labels = picks.map(pick =>
      [pick.spec, pick.build || (pick.archetypes || []).join(' · ')].filter(Boolean).join(' · ')
    ).filter(Boolean);
    return [...new Set(labels)].join(' / ');
  }

  function countWord(n, words) {
    const last = n % 10;
    const two = n % 100;
    if (two < 11 || two > 14) {
      if (last === 1) return words[0];
      if (last >= 2 && last <= 4) return words[1];
    }
    return words[2];
  }

  const authorCount = n => n + ' ' + countWord(n, ['автор', 'автора', 'авторов']);

  function collect(creators, role, axis) {
    const result = new Map();
    const unknown = [];
    let namedCount = 0;
    for (const creator of creators) {
      const byGroup = new Map();
      for (const pick of creator.picks || []) {
        if (pick.role !== role) continue;
        const values = axis === 'arch' ? pick.archetypes || [] : [pick.classId];
        const keys = new Set(values.map(value => (value || '').trim()).filter(Boolean));
        if (!keys.size) keys.add('');
        for (const key of keys) {
          if (!byGroup.has(key)) byGroup.set(key, []);
          byGroup.get(key).push(pick);
        }
      }
      if (byGroup.size - Number(byGroup.has('')) > 0) namedCount += 1;
      for (const [key, picks] of byGroup) {
        if (!key) {
          unknown.push({creator, picks});
          continue;
        }
        if (!result.has(key)) result.set(key, []);
        result.get(key).push({creator, picks});
      }
    }
    const entries = [...result.entries()].sort((a, b) =>
      b[1].length - a[1].length || displayClass(a[0]).localeCompare(displayClass(b[0]), 'ru')
    );
    return {entries, unknown, namedCount};
  }

  function authorCard({creator, picks}, onOpen) {
    const item = el('li', 'op-author');
    const entry = button('op-author-button', undefined, () => onOpen(creator.id));
    const copy = el('span', 'op-author-copy');
    const name = creator.name.split(' · ')[0];
    copy.append(el('strong', 'op-author-name', name));
    const description = buildDescription(picks);
    if (description) copy.append(el('span', 'op-author-pick', description));
    const mono = el('span', 'op-avatar', name.trim().slice(0, 1).toLocaleUpperCase('ru'));
    mono.setAttribute('aria-hidden', 'true');
    const handle = (creator.handle || '').replace(/^@/, '').toLowerCase();
    if (handle && /^[a-z0-9_-]+$/.test(handle)) {
      const image = el('img', 'op-avatar-image');
      image.alt = '';
      image.loading = 'lazy';
      image.addEventListener('error', () => image.remove(), {once:true});
      image.src = 'assets/avatars/' + encodeURIComponent(handle) + '.webp';
      mono.append(image);
    }
    entry.append(mono, copy);
    item.append(entry);
    return item;
  }

  function render(container, creators, options = {}) {
    const available = new Map(modes.map(mode => [mode[0], mode]));
    let role = available.has(options.mode) ? options.mode : 'start';
    let axis = options.axis === 'arch' ? 'arch' : 'class';
    let selected = options.classId || '';
    const authors = Array.isArray(creators) ? creators : [];
    const root = el('section', 'op-root');
    root.setAttribute('aria-label', 'Карта мнений');
    const head = el('header', 'op-head');
    head.append(el('h2', 'op-title', 'Карта мнений'));
    const summary = el('p', 'op-summary');
    summary.setAttribute('aria-live', 'polite');
    head.append(summary);
    const modesBar = el('div', 'op-modes');
    modesBar.setAttribute('role','group');
    modesBar.setAttribute('aria-label','Какие мнения показать');
    const modeButtons = new Map();
    const panes = el('div', 'op-panes');
    for (const [key, label] of modes) {
      const node = button('op-mode', label, () => {
        if (role === key) return;
        role = key;
        changeMode();
        if (typeof options.onModeChange === 'function') options.onModeChange(role);
      });
      modeButtons.set(key, node);
      modesBar.append(node);
    }

    const axisBar = el('div', 'op-axes');
    axisBar.setAttribute('role','group');
    axisBar.setAttribute('aria-label','Группировка карты');
    const axisButtons = new Map();
    for (const [key, label] of [['class','По классам'],['arch','По архетипам']]) {
      const tab = button('op-axis', label, () => {
        if (axis === key) return;
        axis = key;
        selected = '';
        changeMode();
        options.onAxisChange?.(axis);
      });
      axisButtons.set(key, tab);
      axisBar.append(tab);
    }
    const controls = el('div','op-controls');
    controls.append(modesBar, axisBar);

    function drawAuthorList(rows, target) {
      const list = el('ul', 'op-authors');
      for (const row of rows) list.append(authorCard(row, id => options.openAuthor?.(id)));
      target.append(list);
    }

    function changeMode() {
      modeButtons.forEach((node, key) => node.setAttribute('aria-pressed', String(key === role)));
      axisButtons.forEach((node, key) => node.setAttribute('aria-pressed', String(key === axis)));
      const byArch = axis === 'arch';
      const units = byArch ? ['архетип','архетипа','архетипов'] : ['класс','класса','классов'];
      const {entries, unknown, namedCount} = collect(authors, role, axis);
      summary.textContent = available.get(role)[2] + ' · ' + entries.length + ' ' +
        countWord(entries.length, units) + ' · ' + authorCount(namedCount);
      const chart = el('div', 'op-chart');
      const side = el('div', 'op-side');
      side.setAttribute('aria-live','polite');
      const chartTop = el('div', 'op-chart-head');
      chartTop.append(el('h3', 'op-panel-title', byArch ? 'Архетипы' : 'Классы'), el('span','op-unit','Авторы'));
      chart.append(chartTop);
      const rows = el('div', 'op-rows');
      const foot = el('p', 'op-foot');
      let footnote = 'Автор учитывается один раз для каждого ' + units[1] + '.';
      if (role === 'start') footnote += ' Подтверждённый выбор ' + units[1] + ' есть у ' + namedCount + ' из ' + authors.length + '.';
      foot.textContent = footnote;

      if (!entries.some(entry => entry[0] === selected)) selected = entries[0]?.[0] || '';
      const classButtons = new Map();
      const maxCount = entries[0]?.[1].length || 1;
      for (const [key, people] of entries) {
        const row = button('op-class', undefined, () => {
          if (key === selected) return;
          selectClass(key);
          options.onClassChange?.(key);
        });
        row.setAttribute('aria-label', displayClass(key) + ', ' + authorCount(people.length));
        const topline = el('span', 'op-class-line');
        topline.append(el('span','op-class-name',displayClass(key)), el('span','op-class-count',people.length));
        const track = el('span', 'op-track');
        track.setAttribute('aria-hidden','true');
        const fill = el('span','op-fill');
        fill.style.width = (people.length / maxCount * 100) + '%';
        track.append(fill);
        const content = el('span','op-class-content');
        content.append(topline,track);
        if (!byArch && Object.hasOwn(classes, key)) {
          const thumb = el('img','op-class-thumb');
          thumb.alt = '';
          thumb.loading = 'lazy';
          thumb.src = 'assets/classes/' + key.toLowerCase() + '.webp';
          thumb.addEventListener('error', () => thumb.remove(), {once:true});
          row.append(thumb);
        }
        row.append(content);
        rows.append(row);
        classButtons.set(key, row);
      }
      if (!entries.length) rows.append(el('p','op-empty','В этой подборке пока нет указанного ' + units[1] + '.'));
      chart.append(rows, foot);

      if (unknown.length) {
        const details = el('details', 'op-unknown');
        const toggle = el('summary','op-unknown-title',(byArch ? 'Архетип не указан' : 'Класс не указан') + ' · ' + authorCount(unknown.length));
        details.append(toggle);
        drawAuthorList(unknown, details);
        chart.append(details);
      }

      function selectClass(key) {
        selected = key;
        classButtons.forEach((node, id) => node.setAttribute('aria-pressed', String(id === key)));
        side.replaceChildren();
        if (!key) {
          side.append(el('h3','op-side-title','Нет выбранного ' + units[1]));
          return;
        }
        const group = entries.find(entry => entry[0] === key)[1];
        const sideTop = el('div','op-side-head');
        sideTop.append(el('h3','op-side-title',displayClass(key)),el('span','op-side-count',authorCount(group.length)));
        side.append(sideTop);
        drawAuthorList(group, side);
        const openCatalog = byArch ? options.showArchetype : options.showClass;
        if (typeof openCatalog === 'function') {
          side.append(button('op-catalog-link', byArch ? 'Все мнения в каталоге' : 'Личные старты в каталоге', () => openCatalog(key)));
        }
      }

      panes.replaceChildren(chart, side);
      selectClass(selected);
    }

    root.append(head, controls, panes);
    container.replaceChildren(root);
    changeMode();
  }
  window.Opinions = {render};
})();
