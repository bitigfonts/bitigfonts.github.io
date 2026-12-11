// BITIGFONTS Glyph Explorer: all code points of the BITIG cmap (glyphs-data.js). No storage, no network calls.
(() => {
  const data = window.BITIG_GLYPHS, grid = document.getElementById('gx-grid');
  if (!data || !grid) return;
  const lang = document.documentElement.lang;
  const T = {
    ru: { cats: { latin: 'Латиница', cyrillic: 'Кириллица', number: 'Цифры и числа', punct: 'Пунктуация', symbol: 'Символы', mark: 'Комбинируемые знаки', space: 'Пробелы и разделители' },
          count: (n, t) => `Найдено: ${n} из ${t}`, none: 'Ничего не найдено. Измените фильтр или запрос.', copied: 'Скопировано: ', copyFail: 'Не удалось скопировать. Выделите символ вручную.',
          kz: ' · казахская буква', notes: { space: 'Пробельный символ: подсвечена его ширина.', sep: 'Разделитель строки или абзаца: видимой формы нет.', mark: 'Комбинируемый знак показан над пунктирным кругом ◌ (U+25CC).', ctrl: 'Управляющий символ: видимой формы нет.' } },
    kk: { cats: { latin: 'Латын әріптері', cyrillic: 'Кирилл әріптері', number: 'Цифрлар мен сандар', punct: 'Тыныс белгілері', symbol: 'Таңбалар', mark: 'Қосылатын белгілер', space: 'Бос орындар мен бөлгіштер' },
          count: (n, t) => `${t} ішінен ${n} табылды`, none: 'Ештеңе табылмады. Сүзгіні немесе сұрауды өзгертіңіз.', copied: 'Көшірілді: ', copyFail: 'Көшіру мүмкін болмады. Таңбаны қолмен белгілеңіз.',
          kz: ' · қазақ әрпі', notes: { space: 'Бос орын таңбасы: оның ені белгіленген.', sep: 'Жол немесе абзац бөлгіші: көрінетін пішіні жоқ.', mark: 'Қосылатын белгі ◌ (U+25CC) пунктир шеңбердің үстінде көрсетілген.', ctrl: 'Басқару таңбасы: көрінетін пішіні жоқ.' } },
    en: { cats: { latin: 'Latin', cyrillic: 'Cyrillic', number: 'Digits and numbers', punct: 'Punctuation', symbol: 'Symbols', mark: 'Combining marks', space: 'Spaces and separators' },
          count: (n, t) => `${n} of ${t} shown`, none: 'Nothing found. Change the filter or the query.', copied: 'Copied: ', copyFail: 'Copy failed. Select the character manually.',
          kz: ' · Kazakh letter', notes: { space: 'Space character: its width is highlighted.', sep: 'Line or paragraph separator: no visible form.', mark: 'Combining mark shown on a dotted circle ◌ (U+25CC).', ctrl: 'Control character: no visible form.' } }
  }[lang] || null;
  const t = T || { cats: {}, count: (n, x) => `${n}/${x}`, none: '', copied: '', copyFail: '', kz: '', notes: {} };
  const W = { orkhon: [[300, 'Light'], [400, 'Regular'], [500, 'Medium'], [600, 'Semibold'], [700, 'Bold']],
              monument: [[500, 'Medium'], [700, 'Bold'], [900, 'Black']], ui: [[400, 'Regular'], [500, 'Medium'], [700, 'Bold']] };
  const DEF = { orkhon: 500, monument: 700, ui: 400 };
  const ABBR = { 0x20: 'SP', 0xA0: 'NBSP', 0x202F: 'NNBSP', 0x2028: 'LSEP', 0x2029: 'PSEP' };
  const $ = id => document.getElementById(id);
  const weight = $('gx-weight'), size = $('gx-size'), cat = $('gx-cat'), kk = $('gx-kk'), q = $('gx-q'), count = $('gx-count'), empty = $('gx-empty'),
        big = $('gx-big'), code = $('gx-code'), name = $('gx-name'), catName = $('gx-catname'), note = $('gx-note'), copy = $('gx-copy'), font = $('gx-font'), copied = $('gx-copied'), root = $('gx');
  const hex = cp => 'U+' + cp.toString(16).toUpperCase().padStart(4, '0');
  const kind = g => g[4] === 'Zs' ? 'space' : g[4] === 'Zl' || g[4] === 'Zp' ? 'sep' : g[2] === 'mark' ? 'mark' : g[4][0] === 'C' ? 'ctrl' : '';
  const shown = g => { const k = kind(g), ch = String.fromCodePoint(g[0]); return k === 'mark' ? '◌' + ch : k ? ABBR[g[0]] || hex(g[0]) : ch; };

  const buttons = data.map((g, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.dataset.i = i;
    const s = document.createElement('span'); s.className = 'g' + (kind(g) && kind(g) !== 'mark' ? ' special' : ''); s.textContent = shown(g);
    const c = document.createElement('small'); c.textContent = hex(g[0]);
    b.append(s, c); b.setAttribute('aria-label', `${hex(g[0])} ${g[1]}`); b.setAttribute('aria-pressed', 'false');
    return b;
  });
  grid.append(...buttons);

  let current = 0, family = 'orkhon';
  const visible = () => [...grid.children].filter(b => !b.hidden);
  const KZ = 'АӘБВГҒДЕЁЖЗИЙКҚЛМНҢОӨПРСТУҰҮФХҺЦЧШЩЪЫІЬЭЮЯ', KZS = 'ӘҒҚҢӨҰҮҺІ';
  const kzRank = g => { const ch = String.fromCodePoint(g[0]), up = ch.toUpperCase(), i = KZ.indexOf(up); return i < 0 ? -1 : i * 2 + (ch === up ? 0 : 1); };
  const kzSpecific = g => g[3] && KZS.includes(String.fromCodePoint(g[0]).toUpperCase());
  const byKz = [...buttons].sort((a, b) => kzRank(data[a.dataset.i]) - kzRank(data[b.dataset.i])); let order = 'all';
  const fontLabel = () => `Bitig ${family === 'ui' ? 'UI' : family[0].toUpperCase() + family.slice(1)} ${weight.selectedOptions[0].textContent}`;
  function select(i, focus) {
    buttons[current].setAttribute('aria-pressed', 'false'); buttons[current].tabIndex = -1;
    current = i; const b = buttons[i], g = data[i], k = kind(g), ch = String.fromCodePoint(g[0]);
    b.setAttribute('aria-pressed', 'true'); b.tabIndex = 0; if (focus) b.focus();
    big.textContent = ''; big.className = 'gx-big' + (k && k !== 'mark' ? ' special' : '');
    if (k === 'space') { const l = document.createElement('small'); l.textContent = ABBR[g[0]] || hex(g[0]); const w = document.createElement('span'); w.className = 'ws'; w.textContent = ch; big.append(w, l); }
    else big.textContent = shown(g);
    code.textContent = `${hex(g[0])} · &#x${g[0].toString(16).toUpperCase()};`; name.textContent = g[1];
    catName.textContent = (t.cats[g[2]] || g[2]) + (g[3] ? t.kz : ''); font.textContent = fontLabel(); note.textContent = k ? t.notes[k] : ''; note.hidden = !k; copied.textContent = '';
  }
  function filter() {
    const c = cat.value, set = kk.value, raw = q.value.trim(), chars = [...raw];
    const up = raw.toUpperCase(), m = raw.match(/^(?:u\+|0x)?([0-9a-f]{1,6})$/i), cp = m ? parseInt(m[1], 16) : -1;
    const ascii = /^[\x20-\x7e]*$/.test(raw);
    const want = set === 'all' ? 'all' : 'kz'; if (want !== order) { grid.append(...(want === 'all' ? buttons : byKz)); order = want; }
    let n = 0;
    data.forEach((g, i) => {
      let ok = (c === 'all' || g[2] === c) && (set === 'all' || (set === 'kazakh' ? g[3] : kzSpecific(g)));
      if (ok && raw) ok = chars.length === 1 || !ascii ? chars.includes(String.fromCodePoint(g[0])) : g[1].includes(up) || g[0] === cp;
      buttons[i].hidden = !ok; if (ok) n++;
    });
    count.textContent = t.count(n, data.length); empty.hidden = n > 0;
    const v = visible(); buttons.forEach(b => { b.tabIndex = -1; });
    if (v.length) (buttons[current].hidden ? v[0] : buttons[current]).tabIndex = 0;
  }
  function setFamily(f) {
    family = f; document.querySelectorAll('[data-gx-family]').forEach(b => b.setAttribute('aria-pressed', b.dataset.gxFamily === f));
    weight.innerHTML = W[f].map(([v, n]) => `<option value="${v}"${v === DEF[f] ? ' selected' : ''}>${n} ${v}</option>`).join('');
    apply();
  }
  function apply() { font.textContent = fontLabel(); root.style.setProperty('--gx-font', `var(--f-${family})`); root.style.setProperty('--gx-weight', weight.value); }

  grid.addEventListener('click', e => { const b = e.target.closest('button'); if (b) select(+b.dataset.i); });
  grid.addEventListener('keydown', e => {
    const v = visible(), at = v.indexOf(document.activeElement); if (at < 0) return;
    const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, ArrowDown: at + cols, ArrowUp: at - cols, Home: 0, End: v.length - 1 }[e.key];
    if (to === undefined) return; e.preventDefault();
    const b = v[Math.max(0, Math.min(v.length - 1, to))]; select(+b.dataset.i, true);
  });
  document.querySelectorAll('[data-gx-family]').forEach(b => b.addEventListener('click', () => setFamily(b.dataset.gxFamily)));
  weight.addEventListener('change', apply);
  size.addEventListener('input', () => { root.style.setProperty('--gx', size.value + 'px'); $('gx-size-out').textContent = size.value + ' px'; });
  [cat, kk].forEach(el => el.addEventListener('change', filter)); q.addEventListener('input', filter);
  copy.addEventListener('click', async () => {
    const ch = String.fromCodePoint(data[current][0]), done = () => { copied.textContent = t.copied + hex(data[current][0]); };
    try { await navigator.clipboard.writeText(ch); done(); }
    catch { const a = document.createElement('textarea'); a.value = ch; a.setAttribute('readonly', ''); a.className = 'gx-offscreen'; document.body.append(a); a.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; } a.remove(); ok ? done() : copied.textContent = t.copyFail; }
  });
  cat.innerHTML = cat.innerHTML + Object.entries(t.cats).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  setFamily('orkhon'); select(data.findIndex(g => g[0] === 0x4D8)); filter();
})();
