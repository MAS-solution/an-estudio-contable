// Contenido editable: aplica sobre la página lo que Agustina cambió en el panel.
// Lo que no cambió queda como está escrito en el HTML. Si la base no responde, la página se ve igual.
(() => {
const LOCAL = location.protocol === 'file:' || new URLSearchParams(location.search).has('prueba');
const EDITAR = parent !== window && new URLSearchParams(location.search).has('editar');
const ORIG = new WeakMap(), $$ = (s, r = document) => [...r.querySelectorAll(s)];
let C = {};
const orig = (e, f) => { if (!ORIG.has(e)) ORIG.set(e, f()); return ORIG.get(e); };
const fotoOk = u => /^(https:\/\/|data:image\/|img\/)/.test(u || '');
const numero = t => { let d = String(t).replace(/\D/g, '').replace(/^0+/, ''); return d.startsWith('549') ? d : d.startsWith('54') ? '549' + d.slice(2) : '549' + d; };

function lista(ul, items) {
  ul.replaceChildren(...items.map(t => { const li = document.createElement('li'), s = document.createElement('span'); s.className = 'it'; s.textContent = t; li.append(s); return li; }));
}
function aplicar(c) {
  C = { t: {}, l: {}, f: {}, d: {}, ...c };
  $$('[data-c]').forEach(e => { if (e === document.activeElement) return; const o = orig(e, () => e.textContent), v = C.t[e.dataset.c] ?? o; if (e.textContent !== v) e.textContent = v; e.hidden = !EDITAR && !v.trim(); });
  $$('[data-l]').forEach(ul => { if (ul.contains(document.activeElement)) return; const o = orig(ul, () => $$('li', ul).map(li => li.textContent)); lista(ul, C.l[ul.dataset.l] ?? o); });
  $$('img[data-f]').forEach(i => { const o = orig(i, () => i.getAttribute('src') || ''), v = fotoOk(C.f[i.dataset.f]) ? C.f[i.dataset.f] : o; if (v && i.getAttribute('src') !== v) i.src = v;
    const r = i.closest('.retrato'); if (r) { i.hidden = !v; r.classList.toggle('con-foto', !!v); } });
  $$('[data-d]').forEach(e => { e.textContent = C.d[e.dataset.d] || orig(e, () => e.textContent); });
  $$('a[href^="https://wa.me/"]').forEach(a => { const o = orig(a, () => a.href); a.href = C.d.tel ? o.replace(/wa\.me\/\d+/, 'wa.me/' + numero(C.d.tel)) : o; });
  $$('a[href^="mailto:"]').forEach(a => { const o = orig(a, () => a.getAttribute('href')); a.setAttribute('href', C.d.mail ? 'mailto:' + C.d.mail : o); });
  if (EDITAR) controles();
}

if (!EDITAR) {
  const clave = LOCAL ? 'an-prueba' : 'an-contenido';
  let guardado = null; try { guardado = localStorage.getItem(clave); } catch {}
  if (guardado) try { aplicar(JSON.parse(guardado)); } catch {}
  if (!LOCAL && window.CFG) fetch(`${CFG.SB_URL}/rest/v1/tienda_sitios?id=eq.${CFG.SITIO}&select=contenido`, { headers: { apikey: CFG.SB_KEY, Authorization: 'Bearer ' + CFG.SB_KEY } })
    .then(r => r.ok ? r.json() : Promise.reject(r.status)).then(([f]) => { if (!f) return; const s = JSON.stringify(f.contenido); if (s !== guardado) aplicar(f.contenido); try { localStorage.setItem(clave, s); } catch {} })
    .catch(() => {});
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
.flota{display:none!important}.vitrina{pointer-events:none}`;
document.head.append(css);

function escribible(e) { e.contentEditable = 'plaintext-only'; if (e.contentEditable !== 'plaintext-only') e.contentEditable = 'true'; e.spellcheck = true; }
const leerLista = ul => $$('.it', ul).map(s => s.textContent.trim());
const boton = (txt, cl, titulo, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ed ' + cl; b.textContent = txt; b.setAttribute('aria-label', titulo); b.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); f(); }; return b; };
function controles() {
  $$('main [data-c],footer [data-c]').forEach(e => { if (!e.isContentEditable) escribible(e); });
  $$('[data-l]').forEach(ul => {
    const k = ul.dataset.l, mandar = v => { document.activeElement.blur(); avisar({ t: 'lista', k, v }); };
    $$('li', ul).forEach((li, i) => { if (li.querySelector('.qs')) return; escribible(li.firstChild); const q = document.createElement('div'); q.className = 'qs';
      q.append(boton('↑', '', 'Subir', () => { if (!i) return; const v = leerLista(ul); v.splice(i - 1, 0, v.splice(i, 1)[0]); mandar(v); }), boton('×', '', 'Quitar', () => { const v = leerLista(ul); v.splice(i, 1); mandar(v); })); li.append(q); });
    if (!ul.nextElementSibling?.classList.contains('mas')) ul.after(boton('+ Agregar', 'mas', 'Agregar a la lista', () => mandar([...leerLista(ul), 'Escribí acá'])));
  });
  $$('.portada>img,.tapa .foto img,.retrato img').forEach(i => { const s = i.closest('.retrato,section'); if (!s.querySelector('.ed.cf')) s.append(boton('Cambiar foto', 'cf', 'Cambiar foto', () => avisar({ t: 'foto', k: i.dataset.f }))); });
}
document.addEventListener('input', e => {
  const x = e.target.closest('[data-c]'); if (x) return avisar({ t: 'texto', k: x.dataset.c, v: x.textContent.replace(/\s+/g, ' ') });
  const ul = e.target.closest('[data-l]'); if (ul) avisar({ t: 'lista', k: ul.dataset.l, v: leerLista(ul), escribiendo: 1 });
});
document.addEventListener('focusin', e => avisar({ t: 'foco', k: e.target.dataset?.c || e.target.closest?.('[data-l]')?.dataset.l || null }));
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.isContentEditable) { e.preventDefault(); e.target.blur(); } if (e.key === ' ' && e.target.closest('a,button') && e.target.isContentEditable) e.stopPropagation(); });
document.addEventListener('paste', e => { if (!e.target.isContentEditable) return; e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/\s+/g, ' ')); });
document.addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a) return; e.preventDefault();
  if (e.target.isContentEditable) return;
  const m = (a.getAttribute('href') || '').match(/^([a-z-]+)\.html$/); if (m) avisar({ t: 'ir', p: m[1] });
}, true);
addEventListener('message', e => { if (e.source !== parent || (location.protocol !== 'file:' && e.origin !== location.origin)) return; if (e.data?.t === 'contenido') { document.activeElement?.blur(); aplicar(e.data.C); } });
avisar({ t: 'listo' });
})();
