// BITIGFONTS prototype: theme toggle, mobile menu, demo controls, web-font load check. No storage, no network calls.
(() => {
  const root = document.documentElement;
  const messages = {
    ru: { missing: 'Вне набора BITIG: ', suffix: ' — возможна подмена системным шрифтом.', ok: 'Все символы текста входят в набор BITIG.', add: 'Добавить ' },
    kk: { missing: 'BITIG жинағында жоқ таңбалар: ', suffix: ' — жүйелік қаріп қолданылуы мүмкін.', ok: 'Мәтіндегі барлық таңба BITIG жинағына кіреді.', add: 'Қосу ' },
    en: { missing: 'Outside the BITIG character set: ', suffix: ' — a system font may be used.', ok: 'All text characters are supported by BITIG.', add: 'Add ' }
  };
  const msg = messages[root.lang] || messages.ru;
  const dark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.getElementById('theme').addEventListener('click', () => { root.dataset.theme = dark() ? 'light' : 'dark'; });

  document.querySelectorAll('.lang a').forEach(a => a.addEventListener('click', () => { if (location.hash && document.getElementById(location.hash.slice(1))) a.hash = location.hash; }));
  const menu = document.getElementById('menu'), nav = document.getElementById('nav');
  menu.addEventListener('click', () => { const o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', o); });
  nav.addEventListener('click', e => { if (e.target.tagName === 'A') { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); } });

  const W = { orkhon: [[300, 'Light'], [400, 'Regular'], [500, 'Medium'], [600, 'Semibold'], [700, 'Bold']],
              monument: [[500, 'Medium'], [700, 'Bold'], [900, 'Black']], ui: [[400, 'Regular'], [500, 'Medium'], [700, 'Bold']] };
  const DEF = { orkhon: 500, monument: 500, ui: 400 };
  const sample = document.getElementById('sample'), weight = document.getElementById('weight'), size = document.getElementById('size'), out = document.getElementById('size-out');
  const setFamily = f => {
    document.querySelectorAll('[data-family]').forEach(b => b.setAttribute('aria-pressed', b.dataset.family === f));
    sample.style.fontFamily = `var(--f-${f})`;
    weight.innerHTML = W[f].map(([v, n]) => `<option value="${v}"${v === DEF[f] ? ' selected' : ''}>${n} ${v}</option>`).join('');
    sample.style.fontWeight = DEF[f];
  };
  document.querySelectorAll('[data-family]').forEach(b => b.addEventListener('click', () => setFamily(b.dataset.family)));
  weight.addEventListener('change', () => { sample.style.fontWeight = weight.value; });
  size.addEventListener('input', () => { sample.style.fontSize = size.value + 'px'; out.textContent = size.value + ' px'; });
  document.querySelectorAll('[data-try]').forEach(a => a.addEventListener('click', () => setFamily(a.dataset.try)));
  setFamily('orkhon');
  const initial=sample.innerText;
  const supported=new Set([32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 160, 163, 165, 167, 169, 171, 174, 176, 177, 178, 179, 183, 187, 188, 189, 190, 215, 247, 1025, 1030, 1040, 1041, 1042, 1043, 1044, 1045, 1046, 1047, 1048, 1049, 1050, 1051, 1052, 1053, 1054, 1055, 1056, 1057, 1058, 1059, 1060, 1061, 1062, 1063, 1064, 1065, 1066, 1067, 1068, 1069, 1070, 1071, 1072, 1073, 1074, 1075, 1076, 1077, 1078, 1079, 1080, 1081, 1082, 1083, 1084, 1085, 1086, 1087, 1088, 1089, 1090, 1091, 1092, 1093, 1094, 1095, 1096, 1097, 1098, 1099, 1100, 1101, 1102, 1103, 1105, 1110, 1170, 1171, 1178, 1179, 1186, 1187, 1198, 1199, 1200, 1201, 1210, 1211, 1240, 1241, 1256, 1257, 8211, 8212, 8216, 8217, 8218, 8220, 8221, 8222, 8226, 8230, 8239, 8364, 8376, 8381, 8470, 8482, 8592, 8593, 8594, 8595, 8596, 8722, 8730, 8734, 8800, 8804, 8805, 10003, 10005]);
  const coverage=document.getElementById('coverage'), comparison=document.getElementById('comparison'), glyphs=document.getElementById('glyphs');
  const cases=document.getElementById('lettercase');
  const transformed=()=>cases.value==='uppercase'?sample.innerText.toLocaleUpperCase():cases.value==='lowercase'?sample.innerText.toLocaleLowerCase():sample.innerText;
  for(const [f,label] of Object.entries({orkhon:'Bitig Orkhon',monument:'Bitig Monument',ui:'Bitig UI'})){
    const item=document.createElement('div'); const heading=document.createElement('span'); heading.textContent=label;
    const text=document.createElement('p'); text.className='f-'+f; text.style.fontWeight=DEF[f]; item.append(heading,text); comparison.append(item);
  }
  function refresh(){
    const text=transformed(); const missing=[...new Set([...text].filter(c=>c!=='\n'&&!supported.has(c.codePointAt(0))))];
    coverage.textContent=missing.length?msg.missing+missing.map(c=>'U+'+c.codePointAt(0).toString(16).toUpperCase().padStart(4,'0')+' '+c).join(', ')+msg.suffix:msg.ok;
    comparison.querySelectorAll('p').forEach(p=>{p.textContent=text;});
    glyphs.style.fontFamily=sample.style.fontFamily; glyphs.style.fontWeight=sample.style.fontWeight;
  }
  for(const cp of supported){const b=document.createElement('button');b.type='button';const hex='U+'+cp.toString(16).toUpperCase().padStart(4,'0');const ch=String.fromCodePoint(cp);const a=document.createElement('span');a.textContent=ch.trim()?ch:'SP';const c=document.createElement('small');c.textContent=hex;b.append(a,c);b.title=hex;b.setAttribute('aria-label',msg.add+hex);b.addEventListener('click',()=>{sample.append(document.createTextNode(ch));refresh();});glyphs.append(b);}
  const control=(id,fn)=>{const el=document.getElementById(id);el.addEventListener('input',()=>{fn(el.value);refresh();});return el;};
  control('tracking',v=>{sample.style.letterSpacing=v+'em';document.getElementById('tracking-out').textContent=v+' em';});
  control('leading',v=>{sample.style.lineHeight=v;document.getElementById('leading-out').textContent=v;});
  control('alignment',v=>sample.style.textAlign=v);control('numerals',v=>sample.style.fontVariantNumeric=v);control('lettercase',v=>sample.style.textTransform=v);
  sample.addEventListener('input',refresh);
  document.querySelectorAll('[data-family],[data-try]').forEach(b=>b.addEventListener('click',refresh));weight.addEventListener('change',refresh);
  document.getElementById('reset').addEventListener('click',()=>{sample.textContent=initial;setFamily('orkhon');for(const [id,v] of Object.entries({size:48,tracking:0,leading:1.4,alignment:'left',numerals:'normal',lettercase:'none'})){const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('input'));}refresh();});
  refresh();

  // Load all 11 faces explicitly; show a visible warning if any of them fails (no silent fallback).
  const faces = [];
  for (const [f, list] of Object.entries(W)) for (const [v] of list) faces.push(`${v} 16px "BF ${f === 'ui' ? 'UI' : f[0].toUpperCase() + f.slice(1)}"`);
  Promise.allSettled(faces.map(d => document.fonts.load(d, 'Ақ'))).then(r => {
    const failed = r.filter(x => x.status !== 'fulfilled' || !x.value.length).length;
    root.dataset.fonts = failed ? 'failed' : 'ok';
    if (failed) root.classList.add('fonts-failed');
  });
})();
