// Contenido editable: aplica sobre la página lo que Agustina cambió en el panel.
// Lo que no cambió queda como está escrito en el HTML. Si la base no responde, la página se ve igual.
(() => {
const LOCAL = location.protocol === 'file:' || new URLSearchParams(location.search).has('prueba');
const EDITAR = parent !== window && new URLSearchParams(location.search).has('editar');
const SERVICIO = /^n[a-z0-9]{4,20}$/, archivo = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
const NUEVO = archivo === 'servicio', PAG = NUEVO ? new URLSearchParams(location.search).get('s') || '' : archivo;
const ORIG = new WeakMap(), $$ = (s, r = document) => [...r.querySelectorAll(s)];
let C = {};
const orig = (e, f) => { if (!ORIG.has(e)) ORIG.set(e, f()); return ORIG.get(e); };
const fotoOk = u => /^(https:\/\/|data:image\/|img\/)/.test(u || '');
const numero = t => { let d = String(t).replace(/\D/g, '').replace(/^0+/, ''); return d.startsWith('549') ? d : d.startsWith('54') ? '549' + d.slice(2) : '549' + d; };

if (NUEVO && !SERVICIO.test(PAG)) { location.replace('index.html'); return; }
// el molde de servicio nuevo usa claves "servicio.*": pasan a ser las de este servicio
if (NUEVO) ['c', 'l', 'f'].forEach(a => $$(`[data-${a}^="servicio."]`).forEach(e => { e.dataset[a] = PAG + e.dataset[a].slice(8); }));

const crear = (tag, at = {}, ...h) => { const e = document.createElement(tag); for (const k in at) e.setAttribute(k, at[k]); e.append(...h); return e; };
// en las listas de pares (data-par) cada ítem es "título\ndetalle"
function lista(ul, items) {
  const par = 'par' in ul.dataset;
  ul.replaceChildren(...items.filter(t => EDITAR || t.trim()).map(t => { const [a, b = ''] = par ? t.split('\n') : [t]; const li = crear('li', {}, crear(par ? 'b' : 'span', { class: 'it' }, a)); if (ul.matches('.faq') && !EDITAR) { const q = li.firstChild; q.setAttribute('role', 'button'); q.tabIndex = 0; q.setAttribute('aria-expanded', 'false'); }
    if (par) li.append(crear('span', { class: 'it' }, b)); return li; }));
}

// ---------- servicios: orden, ocultos y agregados ----------
const FIJOS = $$('.nav [data-s]').map(e => e.dataset.s);
const MOLDES = $$('[data-serv]').map(c => { const h = $$('[data-s]', c), m = h[0].cloneNode(true); return { c, antes: h[0].previousElementSibling, m }; });
const losServicios = () => { const s = (Array.isArray(C.s) ? C.s : []).filter(x => FIJOS.includes(x.id) || SERVICIO.test(x.id)); return [...s, ...FIJOS.filter(i => !s.some(x => x.id === i)).map(id => ({ id }))]; };
function clonar(m, id) {
  const n = m.cloneNode(true); n.dataset.s = id; n.classList.remove('ve');
  $$('a', n).forEach(a => { a.setAttribute('href', 'servicio.html?s=' + id); a.removeAttribute('aria-current'); if (id === PAG) a.setAttribute('aria-current', 'page'); });
  [n, ...$$('img', n)].filter(i => i.matches('img')).forEach(i => { i.dataset.f = id + '.foto'; i.src = 'img/inicio.jpg'; });
  $$('[data-c]', n).forEach((e, i) => { e.dataset.c = id + (i ? '.breve' : '.nombre'); e.textContent = ''; });
  return n;
}
function servicios() {
  const S = losServicios();
  MOLDES.forEach(({ c, antes, m }) => {
    const hay = Object.fromEntries($$('[data-s]', c).map(e => [e.dataset.s, e])); let ant = antes;
    S.forEach(({ id, oculto }) => {
      let e = hay[id]; delete hay[id];
      if (!e) { if (FIJOS.includes(id)) return; e = clonar(m, id); }
      e.hidden = !!oculto || (id === PAG && !!c.closest('.otros'));
      if (ant ? ant.nextElementSibling !== e : c.firstElementChild !== e) ant ? ant.after(e) : c.prepend(e); ant = e;
    });
    Object.values(hay).forEach(e => e.remove());
    if (c.matches('.vitrina')) { const v = $$('img', c), p = v.find(i => !i.hidden); if (!v.some(i => !i.hidden && i.matches('.ve'))) v.forEach(i => i.classList.toggle('ve', i === p)); }
  });
  const yo = S.find(x => x.id === PAG);
  if (!EDITAR && (yo ? yo.oculto : NUEVO)) { location.replace('index.html'); return false; }
  document.documentElement.classList.remove('espera'); return true;
}

// ---------- secciones: orden, ocultas, color y agregadas ----------
const TONOS = ['marfil', 'papel', 'arena', 'nogal', 'cafe', 'negro'], MAIN = document.querySelector('main');
const BFIJOS = $$('main>[data-b]').map(e => ({ id: e.dataset.b, tono: TONOS.find(t => e.classList.contains(t)) }));
const losBloques = () => { const b = (Array.isArray(C.b[PAG]) ? C.b[PAG] : []).filter(x => x.tipo || BFIJOS.some(f => f.id === x.id)); return [...b, ...BFIJOS.filter(f => !b.some(x => x.id === f.id)).map(f => ({ id: f.id }))]; };
function bloque({ id, tipo }) {
  const k = `${PAG}.${id}`, h2 = crear('h2', { 'data-c': k + '.t' }), p = crear('p', { 'data-c': k + '.p', class: 'cuerpo' }); let c;
  if (tipo === 'lista') c = crear('div', { class: 'centro lista' }, h2, crear('div', {}, crear('ul', { 'data-l': k + '.l', class: 'una' })));
  else if (tipo === 'foto') c = crear('div', { class: 'centro aparte' }, crear('div', {}, h2, p), crear('div', { class: 'imagen' }, crear('img', { 'data-f': k + '.f', alt: '' })));
  else c = crear('div', { class: 'centro aparte sola' }, crear('div', {}, h2, p));
  return crear('section', { 'data-b': id, 'data-mio': '', class: 'banda' }, c);
}
function secciones() {
  const hay = Object.fromEntries($$('main>[data-b]').map(e => [e.dataset.b, e])); let ant = $$('main>section:not([data-b])')[0];
  losBloques().forEach(b => {
    const e = hay[b.id] || bloque(b), tono = TONOS.includes(b.tono) ? b.tono : BFIJOS.find(f => f.id === b.id)?.tono || 'marfil'; delete hay[b.id];
    if (e.matches('.banda')) { e.classList.remove(...TONOS); e.classList.add(tono); }
    e.classList.toggle('apagada', !!b.oculto); e.hidden = !EDITAR && !!b.oculto;
    if (ant.nextElementSibling !== e) ant.after(e); ant = e;
  });
  Object.values(hay).forEach(e => e.remove());
}
// en la página publicada no se muestran las listas ni las secciones agregadas que quedaron vacías
function vacias() {
  $$('main>[data-b]').forEach(s => { const l = $$('[data-l]', s), img = s.querySelector('.imagen img');
    if (img) img.parentNode.hidden = !img.getAttribute('src');
    if ((s.querySelector('.lista') && l.length && !l.some(u => u.children.length)) || ('mio' in s.dataset && !l.length && !(img && img.getAttribute('src')) && !$$('[data-c]', s).some(e => e.textContent.trim()))) s.hidden = true; });
}
const conMensaje = (h, t) => t ? h.replace(/\?text=.*$/, '?text=' + encodeURIComponent(t)) : h;
const mensaje = a => new URL(a.href).searchParams.get('text') || '';
function aplicar(c) {
  C = { t: {}, l: {}, f: {}, d: {}, b: {}, m: {}, s: null, ...c };
  if (!servicios()) return;
  secciones();
  $$('[data-c]').forEach(e => { if (e === document.activeElement) return; const o = orig(e, () => e.textContent), v = (C.t[e.dataset.c] ?? o).replace(/\s+$/, ''); if (e.textContent !== v) e.textContent = v; e.hidden = !EDITAR && !v.trim(); });
  $$('[data-l]').forEach(ul => { if (ul.contains(document.activeElement)) return; const o = orig(ul, () => $$('li', ul).map(li => 'par' in ul.dataset ? [...li.children].map(x => x.textContent).join('\n') : li.textContent)); lista(ul, C.l[ul.dataset.l] ?? o); });
  $$('img[data-f]').forEach(i => { const o = orig(i, () => i.getAttribute('src') || ''), v = fotoOk(C.f[i.dataset.f]) ? C.f[i.dataset.f] : o; if (v && i.getAttribute('src') !== v) i.src = v;
    const r = i.closest('.retrato'); if (r) { i.hidden = !v; r.classList.toggle('con-foto', !!v); } });
  $$('[data-d]').forEach(e => { e.textContent = C.d[e.dataset.d] || orig(e, () => e.textContent); });
  $$('a[href^="https://wa.me/"]').forEach(a => { const o = orig(a, () => a.href); const enMain = !!a.closest('main'), nom = NUEVO && enMain && C.t[PAG + '.nombre'];
    a.href = conMensaje(C.d.tel ? o.replace(/wa\.me\/\d+/, 'wa.me/' + numero(C.d.tel)) : o, C.m[enMain ? PAG : 'g'] || (nom ? `Hola Agustina, quiero asesorarme sobre ${nom}.` : '')); });
  $$('a[href^="mailto:"]').forEach(a => { const o = orig(a, () => a.getAttribute('href')); a.setAttribute('href', C.d.mail ? 'mailto:' + C.d.mail : o); });
  const h1 = document.querySelector('.tapa h1'); if (h1 && PAG !== 'contacto' && h1.textContent) document.title = h1.textContent + ' | AN Estudio Contable';
  if (EDITAR) controles(); else vacias();
}

if (!EDITAR) {
  const clave = LOCAL ? 'an-prueba' : 'an-contenido';
  let guardado = null; try { guardado = localStorage.getItem(clave); } catch {}
  if (guardado) try { aplicar(JSON.parse(guardado)); } catch {}
  if (!LOCAL && window.CFG) fetch(`${CFG.SB_URL}/rest/v1/tienda_sitios?id=eq.${CFG.SITIO}&select=contenido`, { headers: { apikey: CFG.SB_KEY, Authorization: 'Bearer ' + CFG.SB_KEY } })
    .then(r => r.ok ? r.json() : Promise.reject(r.status)).then(([f]) => { if (!f) return; const s = JSON.stringify(f.contenido); if (s !== guardado) aplicar(f.contenido); try { localStorage.setItem(clave, s); } catch {} })
    .catch(() => { if (NUEVO && !guardado) location.replace('index.html'); });
  else if (NUEVO && !guardado) location.replace('index.html');
  return;
}

// ---------- modo edición: solo dentro del panel ----------
const destino = location.protocol === 'file:' ? '*' : location.origin;
const avisar = m => parent.postMessage(m, destino);
const css = document.createElement('style');
css.textContent = `[data-c],[data-l] .it{cursor:text;outline:1px dashed color-mix(in srgb,currentColor 45%,transparent);outline-offset:4px;border-radius:2px}
[data-c]:hover,[data-l] .it:hover{outline:2px solid #c0a271}[data-c]:focus,[data-l] .it:focus{outline:3px solid #c0a271;background:rgba(192,162,113,.22)}
[data-c]:empty::before,.it:empty::before{content:"(vacío: no se muestra)";opacity:.6}
.ed{font:500 15px/1.2 system-ui,sans-serif;min-height:44px;padding:8px 16px;border:0;border-radius:6px;background:#2a1d15;color:#faf6ef;cursor:pointer}
.ed.cf{position:absolute;z-index:6;top:calc(var(--alto) + 14px);right:16px;box-shadow:0 2px 12px rgba(0,0,0,.4)}.gira .ed.cf{right:auto;left:16px}
.lista [data-l] li,.nombres li{position:relative;display:block;padding-right:100px}.lista [data-l] li::before{display:none}
.qs{position:absolute;right:0;top:8px;display:flex;gap:6px}.qs .ed{width:44px;padding:0}.mas{margin-top:14px}
.tipos li,.pasos li{position:relative}.pasos li{padding-top:64px!important}.pasos .qs{left:0;right:auto}.faq li span{display:block!important}.faq b::after{display:none!important}.tipos li{padding-top:64px!important}.tipos .it{display:block;margin-bottom:14px}.tipos .qs{left:0;right:auto}
p[data-c]{white-space:pre-wrap}[data-d]{cursor:pointer;outline:1px dotted #c0a271;outline-offset:3px}
.vias{position:relative;padding-top:56px;background:#cbbfae}.vias>.bs{padding:0;flex-direction:row}.apagada>:not(.bs){opacity:.3}.imagen{position:relative}
.bs{position:absolute;z-index:6;top:8px;right:12px;display:flex;gap:6px}.bs .ed{min-height:40px;padding:6px 12px;box-shadow:0 1px 6px rgba(0,0,0,.35)}
.nueva{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px;padding:32px 16px;background:#faf6ef;color:#2a1d15}
.nav [data-c]{outline:0!important;cursor:pointer}
.flota{display:none!important}.vitrina{pointer-events:none}`;
document.head.append(css);

function escribible(e) { e.contentEditable = 'plaintext-only'; if (e.contentEditable !== 'plaintext-only') e.contentEditable = 'true'; e.spellcheck = true; }
const leerLista = ul => $$('li', ul).map(li => $$('.it', li).map(s => s.textContent.replace(/\s+/g, ' ').trim()).join('\n'));
const boton = (txt, cl, titulo, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ed ' + cl; b.textContent = txt; b.setAttribute('aria-label', titulo); b.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); f(); }; return b; };
function controles() {
  $$('main [data-c],footer [data-c]').forEach(e => { if (!e.isContentEditable) escribible(e); });
  $$('[data-l]').forEach(ul => {
    const k = ul.dataset.l, mandar = v => { document.activeElement.blur(); avisar({ t: 'lista', k, v }); };
    $$('li', ul).forEach((li, i) => { if (li.querySelector('.qs')) return; $$('.it', li).forEach(escribible); const q = document.createElement('div'); q.className = 'qs';
      q.append(boton('↑', '', 'Subir', () => { if (!i) return; const v = leerLista(ul); v.splice(i - 1, 0, v.splice(i, 1)[0]); mandar(v); }), boton('×', '', 'Quitar', () => { const v = leerLista(ul); v.splice(i, 1); mandar(v); })); li.append(q); });
    if (!ul.nextElementSibling?.classList.contains('mas')) ul.after(boton('+ Agregar', 'mas', 'Agregar a la lista', () => mandar([...leerLista(ul), 'par' in ul.dataset ? (ul.matches('.faq') ? 'Pregunta' : 'Título') + '\nEscribí acá' : 'Escribí acá'])));
  });
  $$('.portada>img,.tapa .foto img,.retrato img,.imagen img').forEach(i => { const s = i.closest('.retrato,.imagen,section'); if (!s.querySelector('.ed.cf')) s.append(boton('Cambiar foto', 'cf', 'Cambiar foto', () => avisar({ t: 'foto', k: i.dataset.f }))); });
  // barra de cada sección
  const B = losBloques(), mandarB = (v, ver) => { document.activeElement?.blur(); irA = ver; avisar({ t: 'bloques', p: PAG, v }); };
  B.forEach((b, n) => {
    const s = MAIN.querySelector(`:scope>[data-b="${CSS.escape(b.id)}"]`); if (!s) return; s.querySelector(':scope>.bs')?.remove();
    const con = x => B.map(y => y === b ? { ...b, ...x } : y), mover = d => { if (!B[n + d]) return; const v = [...B]; v.splice(n + d, 0, v.splice(n, 1)[0]); mandarB(v, b.id); }, q = crear('div', { class: 'bs' });
    q.append(boton('↑', '', 'Subir sección', () => mover(-1)), boton('↓', '', 'Bajar sección', () => mover(1)));
    if (s.matches('.banda')) q.append(boton('Color', '', 'Cambiar el color de la sección', () => mandarB(con({ tono: TONOS[(TONOS.findIndex(t => s.classList.contains(t)) + 1) % TONOS.length] }))));
    q.append(boton(b.oculto ? 'Mostrar' : 'Ocultar', '', b.oculto ? 'Mostrar sección' : 'Ocultar sección', () => mandarB(con({ oculto: !b.oculto }))));
    if (b.tipo) q.append(boton('Quitar', '', 'Quitar sección', () => mandarB(B.filter(y => y !== b))));
    s.append(q);
  });
  if (!MAIN.querySelector('.nueva')) {
    const sumar = tipo => { const v = losBloques(), id = 'x' + Date.now().toString(36), u = v.length && MAIN.querySelector(':scope>.otros')?.dataset.b === v[v.length - 1].id ? v.length - 1 : v.length; v.splice(u, 0, { id, tipo }); mandarB(v, id); };
    MAIN.append(crear('div', { class: 'nueva' }, 'Agregar sección:', boton('Texto', '', 'Agregar sección de texto', () => sumar('texto')), boton('Lista', '', 'Agregar sección con lista', () => sumar('lista')), boton('Foto y texto', '', 'Agregar sección con foto y texto', () => sumar('foto'))));
  }
  if (irA) { MAIN.querySelector(`:scope>[data-b="${CSS.escape(irA)}"]`)?.scrollIntoView({ block: 'center', behavior: 'instant' }); irA = null; }
}
let irA = null;
document.addEventListener('input', e => {
  const x = e.target.closest('[data-c]'); if (x) return avisar({ t: 'texto', k: x.dataset.c, v: x.matches('p') ? x.textContent.replace(/[^\S\n]+/g, ' ') : x.textContent.replace(/\s+/g, ' ') });
  const ul = e.target.closest('[data-l]'); if (ul) avisar({ t: 'lista', k: ul.dataset.l, v: leerLista(ul), escribiendo: 1 });
});
document.addEventListener('focusin', e => avisar({ t: 'foco', k: e.target.dataset?.c || e.target.closest?.('[data-l]')?.dataset.l || null }));
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.isContentEditable && !(e.target.matches('p') && e.target.contentEditable === 'plaintext-only')) { e.preventDefault(); e.target.blur(); } if (e.key === ' ' && e.target.closest('a,button') && e.target.isContentEditable) e.stopPropagation(); });
document.addEventListener('paste', e => { if (!e.target.isContentEditable) return; e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/\s+/g, ' ')); });
document.addEventListener('click', e => {
  const a = e.target.closest('a'); if (a) e.preventDefault();
  if (e.target.closest('[data-d]')) return avisar({ t: 'datos' });
  if (!a) return;
  if (e.target.isContentEditable) return;
  const m = (a.getAttribute('href') || '').match(/^([a-z-]+)\.html(?:\?s=(\w+))?$/); if (m) avisar({ t: 'ir', p: m[2] || m[1] });
}, true);
addEventListener('message', e => { if (e.source !== parent || (location.protocol !== 'file:' && e.origin !== location.origin)) return; if (e.data?.t === 'contenido') { document.activeElement?.blur(); aplicar(e.data.C); } });
const msj = s => { const a = document.querySelector(s + ' a[href^="https://wa.me/"]'); return a ? mensaje(a) : ''; };
avisar({ t: 'listo', p: PAG, m: { pag: msj('main'), g: msj('footer') } });
})();
