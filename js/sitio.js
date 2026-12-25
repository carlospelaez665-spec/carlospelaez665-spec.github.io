// Arma la página: idioma, lista de trabajos, vista de cada proyecto, visor y navegación.

const $ = (s, n = document) => n.querySelector(s);
const $$ = (s, n = document) => [...n.querySelectorAll(s)];

// ---------- idioma ----------
let L = 0;
try { L = localStorage.getItem('idioma') === 'en' ? 1 : 0; } catch { /* sin memoria del navegador, arranca en español */ }
if (location.hash === '#english') L = 1; // el enlace terminado en #english abre directo en inglés
const tx = (v) => (Array.isArray(v) ? v[L] : v);
const T = (k) => TEXTOS[k][L];
const L_ = () => L; // para las piezas, donde L es el nombre del lienzo

// ---------- fotos ----------
// foto('obra/02791', { alt, ya, clase }) devuelve la etiqueta <img>. Con ya: true se carga de una; si no, al acercarse.
function foto(k, { alt = '', ya = false, clase = '' } = {}) {
  const f = FOTOS[k];
  return `<img src="media/${k}.webp" width="${f.w}" height="${f.h}" alt="${alt}"${ya ? '' : ' loading="lazy"'} decoding="async"${clase ? ` class="${clase}"` : ''} style="background-color:${f.c}">`;
}
const hora = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? (L ? 'a.m.' : 'a. m.') : (L ? 'p.m.' : 'p. m.')}`;
};
const datosDe = (k) => {
  const f = FOTOS[k], x = f.x && (L ? f.x.replace(/(\d),(\d)/g, '$1.$2') : f.x);
  return [x, f.n ? tx(f.n) : hora(f.t)].filter(Boolean).join(', ');
};

// ---------- letra estirada ----------
// Cada renglón se ensancha con el eje de ancho de la fuente hasta llenar la tira.
function estirar(caja, altoMax = Infinity) {
  const renglones = $$('.renglon', caja); if (!renglones.length) return;
  const anchos = renglones.map((r) => (r.closest('.palabra') || caja).clientWidth); if (!anchos[0]) return;
  const medir = (r, fs, st) => { r.style.fontSize = fs + 'px'; r.style.fontStretch = st + '%'; return r.getBoundingClientRect().width; };
  const m = renglones.map((r) => [medir(r, 100, 62), medir(r, 100, 125)]);
  const min = Math.max(...m.map((a, i) => anchos[i] * 100 / a[1])), max = Math.min(...m.map((a, i) => anchos[i] * 100 / a[0]));
  const comun = min <= max ? min : max;
  const fs = Math.min(comun, altoMax);
  renglones.forEach((r, i) => {
    const ancho = anchos[i]; let a = 62, b = 125;
    if (medir(r, fs, 125) > ancho) for (let k = 0; k < 9; k++) { const c = (a + b) / 2; if (medir(r, fs, c) > ancho) b = c; else a = c; }
    else a = 125;
    r.style.fontSize = fs + 'px'; r.style.setProperty('--est', a.toFixed(1) + '%'); r.style.fontStretch = '';
  });
}
const renglones = (t) => {
  const p = t.split(' ');
  if (p.length === 1 || t.length <= (innerWidth < 760 ? 9 : 13)) return [t];
  // dos renglones lo más parejos posible
  let mejor = 1, dif = 1e9;
  for (let i = 1; i < p.length; i++) { const d = Math.abs(p.slice(0, i).join(' ').length - p.slice(i).join(' ').length); if (d < dif) { dif = d; mejor = i; } }
  return [p.slice(0, mejor).join(' '), p.slice(mejor).join(' ')];
};
const tituloEstirado = (t, tag = 'h1') => `<${tag} class="estirado" aria-label="${t}"></${tag}>`;
function estirarTitulo(h, altoMax) {
  const r = renglones(h.getAttribute('aria-label'));
  // si un renglón tiene letras que bajan y el siguiente letras que suben, se separan para que no se monten
  h.innerHTML = r.map((x, i) => `<span class="renglon${i && /[gjpqy]/.test(r[i - 1]) && /[bdfhiklt\u00c0-\u00ff]/.test(x) ? ' aire' : ''}${i === r.length - 1 && /[gjpqy]/.test(x) ? ' cola' : ''}" aria-hidden="true">${x}</span>`).join('');
  estirar(h, altoMax / r.length);
}

// ---------- lista de trabajos ----------
let filtro = 'todo';
const grupoDe = (id) => GRUPOS.find((g) => g.id === id);
function armarFiltros() {
  $('#filtros').setAttribute('aria-label', T('filtrar'));
  $('#filtros').innerHTML = [['todo', T('todo')], ...GRUPOS.map((g) => [g.id, tx(g.nombre)])].map(([id, n]) => `<button type="button" data-f="${id}" aria-pressed="false">${n}</button>`).join('');
}
function armarLista() {
  const lista = $('#lista');
  const renglon = (p) => {
    const r = p.rendija;
    const base = r.loop
      ? `<img src="media/poster/loop-${r.loop}.webp" alt="" width="1280" height="640" loading="lazy" decoding="async" style="object-position:50% ${r.y}%"><video data-src="media/video/loop-${r.loop}.mp4" muted loop playsinline preload="none" style="object-position:50% ${r.y}%"></video>`
      : foto(r.foto).replace('style="', `style="object-position:50% ${r.y}%;`);
    return `<li data-id="${p.id}"${tx(p.titulo).length > 17 ? ' class="largo"' : ''} style="--f:${p.fondo};--t:${p.tinta}"><a href="#${p.id}">
      <span class="dicho"><strong>${tx(p.titulo)}</strong><span class="linea">${tx(p.linea)}</span><span class="tipo">${p.tipo.map((t) => T(t)).join(', ')}</span></span>
      <span class="rendija">${base}</span></a></li>`;
  };
  lista.innerHTML = GRUPOS.map((g) => `<section data-g="${g.id}" aria-label="${tx(g.nombre)}"><div class="grupo"><h3>${tx(g.nombre)}</h3><p>${tx(g.linea)}</p></div>
    <ul>${PROYECTOS.filter((p) => p.grupo === g.id).map(renglon).join('')}</ul></section>`).join('');
  $$('li', lista).forEach((li) => {
    const p = PROYECTOS.find((x) => x.id === li.dataset.id);
    li.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') abrirFila(li, p); });
    li.addEventListener('focusin', () => abrirFila(li, p));
  });
  filtrar(filtro);
  if (TACTIL) vigilarFilas();
}
function primeraFila() {
  const li = $('#lista li:not(.fuera)');
  if (li && !TACTIL) abrirFila(li, PROYECTOS.find((x) => x.id === li.dataset.id));
}
let filaAbierta = null, cambio = 0;
function abrirFila(li, p) {
  if (filaAbierta === li) return;
  cerrarFila(filaAbierta);
  filaAbierta = li; if (!li) return;
  li.classList.add('abierta');
  mover(li, p);
}
function mover(li, p) {
  const v = $('video', li);
  if (v) { if (!v.src) v.src = v.dataset.src; if (!REDUCIR) v.play().then(() => li.classList.add('rueda')).catch(() => {}); return; }
  if (REDUCIR || !p.rendija.mas) return;
  const zona = $('.rendija', li), base = zona.firstElementChild;
  if (zona.children.length === 1) p.rendija.mas.forEach(([k, y]) => {
    const i = nodo(foto(k, { ya: true })); i.style.objectPosition = `50% ${y}%`; i.style.visibility = 'hidden'; zona.append(i);
  });
  let n = 0; clearInterval(li.reloj);
  li.reloj = setInterval(() => {
    const t = [...zona.children]; const sig = (n + 1) % t.length;
    if (!t[sig].complete) return;
    t[n].style.visibility = 'hidden'; t[sig].style.visibility = ''; n = sig;
  }, p.rendija.ritmo || 620);
}
function cerrarFila(li) {
  if (!li) return;
  li.classList.remove('abierta', 'rueda'); clearInterval(li.reloj);
  const v = $('video', li); if (v) v.pause();
  const zona = $('.rendija', li); if (!v) [...zona.children].forEach((c, i) => { c.style.visibility = i ? 'hidden' : ''; });
}
// En el celular no hay cursor: se mueve la tira que esté en el centro de la pantalla.
let ojo;
function vigilarFilas() {
  ojo?.disconnect();
  ojo = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) abrirFila(e.target, PROYECTOS.find((x) => x.id === e.target.dataset.id)); }), { rootMargin: '-46% 0px -46% 0px' });
  $$('#lista li').forEach((li) => ojo.observe(li));
}
function filtrar(f) {
  filtro = f;
  $$('#filtros button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === f));
  $$('#lista section').forEach((s) => {
    const va = f === 'todo' || s.dataset.g === f;
    s.classList.toggle('fuera', !va); s.toggleAttribute('inert', !va);
    $$('li', s).forEach((li) => li.classList.toggle('fuera', !va));
  });
  if (!filaAbierta || filaAbierta.classList.contains('fuera')) primeraFila();
}

// ---------- proyecto ----------
let apagar = [];
function filaDe(p, fila, total, desde) {
  return `<div class="fila${fila.length === 1 ? ' sola' : ''}">${fila.map((k, i) => {
    const f = FOTOS[k], r = f.w / f.h, franja = p.modulo === 'franja';
    return `<button type="button" class="${franja ? 'con-franja' : ''}" data-ver="${k}" style="--r:${r.toFixed(4)};--tope:${r > 1.2 ? 128 : 100}svh" aria-label="${T('ampliar')}: ${tx(p.titulo)}, ${desde + i} / ${total}">${foto(k, { alt: `${tx(p.titulo)}, foto ${desde + i} de ${total}` })}${franja ? foto(k + 'c', { clase: 'color' }) : ''}</button>`;
  }).join('')}</div>`;
}
// Un video que rueda en silencio dentro de la página: el poster es el primer cuadro de su vista corta.
const vivo = (k, w, h) => `<img src="media/poster/${k}.webp" alt="" width="${w}" height="${h}" loading="lazy" decoding="async"><video data-vista="media/video/vista-${k}.mp4" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video>`;
// Cuadrícula de videos que se abren en el visor: reels verticales o clips horizontales.
const cuadricula = (l, clase, w, h) => (l ? `<section class="reels ${clase || (l.length === 1 ? 'uno' : l.length < 4 ? 'pocos' : '')}" style="--n:${l.length}">${l.map(([k, t]) => `<button type="button" data-reel="${k}">${vivo(k, w, h)}<span class="etq">${tx(t)}</span></button>`).join('')}</section>` : '');
// Un video a todo el ancho. Si el proyecto dice desde qué segundo, rueda en silencio; al tocarlo arranca desde el principio, con sonido.
const cineDe = (l, unico) => (l || []).map(([k, o, t, desde]) => `<section class="cine${o === 'v' ? ' alto' : ''}"><button type="button" data-cine="${k}"><img src="media/poster/${k}.webp" alt="${unico ? tx(t) : ''}" width="${o === 'v' ? 720 : 1280}" height="${o === 'v' ? 1280 : 720}" loading="lazy">${desde == null ? '' : `<video data-vista="media/video/${k}.mp4" data-desde="${desde}" muted playsinline preload="none" tabindex="-1" aria-hidden="true"></video>`}<span class="etq">${unico ? T('verVideo') : tx(t)}</span></button></section>`).join('');
// Tiras cortas de un video: cada una lleva al segundo donde pasa.
const momentosDe = (l) => (l ? `<section class="momentos" style="--n:${l.length}">${l.map(([k, t, s]) => `<button type="button" data-salto="${s}">${vivo(k, 720, 406)}<span class="etq">${tx(t)}</span></button>`).join('')}</section>` : '');

// ---------- bloques ----------
// Los proyectos con muchas piezas dicen en qué orden van. Una pieza escrita como texto es una foto; escrita como lista es un video.
const esVideo = (x) => Array.isArray(x);
const proporcion = (x) => (esVideo(x) ? x[2] || 9 / 16 : FOTOS[x].w / FOTOS[x].h);
const nombreDe = (k, p) => (FOTOS[k].n ? tx(FOTOS[k].n) : tx(p.titulo));
function pieza(x, p) {
  const r = proporcion(x), forma = `class="pz" style="--r:${r.toFixed(4)}"`;
  return esVideo(x)
    ? `<button type="button" ${forma} data-reel="${x[0]}" aria-label="${tx(x[1])}. ${T('verCompleto')}">${vivo(x[0], r > 1.2 ? 1280 : 720, r > 1.2 ? 720 : r > 0.8 ? 720 : 1280)}<span class="etq toca"><b>${T('verCompleto')}</b></span></button>`
    : `<button type="button" ${forma} data-ver="${x}" aria-label="${T('ampliar')}: ${nombreDe(x, p)}">${foto(x, { alt: nombreDe(x, p) })}</button>`;
}
const BLOQUES = {
  capitulo: (b) => `<div class="capitulo"><h2>${tx(b.titulo)}</h2><p>${tx(b.texto)}${b.enlace ? ` <a href="#${b.enlace[0]}">${tx(b.enlace[1])}</a>` : ''}</p></div>`,
  // en el celular, una tanda de tres o más se vuelve una fila que se desliza; --am es su alto según la forma de las piezas
  tanda(b, p) {
    const m = b.de.reduce((t, x) => t + proporcion(x), 0) / b.de.length;
    return `<section class="tanda${b.de.length > 2 ? ' larga' : ''}${b.junta ? ' junta' : ''}" style="--am:${m < 0.9 ? 112 : 80}vw">${b.de.map((x) => pieza(x, p)).join('')}</section>`;
  },
  riel(b, p) {
    const m = proporcion(b.de[0]);
    return `<section class="riel-vivo${b.junta ? ' junta' : ''}" data-al="${b.al || 1}" style="--alto:${m < 0.8 ? 'min(72svh, 118vw)' : 'min(58svh, 84vw)'}"><div class="via" tabindex="0" role="group" aria-label="${tx(p.titulo)}">${b.de.map((x) => pieza(x, p)).join('')}</div></section>`;
  },
  mosaico: (b, p) => `<section class="mosaico ${b.lado || ''}">${b.de.map((x) => pieza(x, p)).join('')}</section>`,
  cine: (b) => cineDe(b.de, true)
};
// Todo lo que se puede abrir en el visor, en el orden de la página.
function serieDe(p) {
  const l = p.bloques ? p.bloques.filter((b) => b.t !== 'cine' && b.de).flatMap((b) => b.de) : [];
  return l.map((x) => (esVideo(x) ? { video: x[0], titulo: tx(x[1]) } : { foto: x, alt: nombreDe(x, p) }));
}
function abrirProyecto(p) {
  cerrarProyecto();
  const sig = PROYECTOS[(PROYECTOS.indexOf(p) + 1) % PROYECTOS.length], caja = $('#proyecto');
  const total = (p.galeria || []).flat().length; let n = 1;
  const galeria = p.galeria ? `<section class="galeria">${p.galeria.map((f) => { const h = filaDe(p, f, total, n); n += f.length; return h; }).join('')}</section>` : '';
  const videos = cineDe(p.videos, p.videos?.length === 1 && !p.clips);
  const bloques = (p.bloques || []).map((b) => BLOQUES[b.t](b, p)).join('');
  const reels = cuadricula(p.clips, 'anchos', 1280, 720) + cuadricula(p.reels, '', 720, 1280), arriba = videos + momentosDe(p.momentos);
  caja.style.setProperty('--f', p.fondo); caja.style.setProperty('--t', p.tinta);
  caja.dataset.id = p.id;
  caja.innerHTML = `<header class="cabeza">${tituloEstirado(tx(p.titulo))}
      <div class="ficha"><p class="texto">${tx(p.texto)}</p><dl><div><dt>${T('hice')}</dt><dd>${tx(p.hice)}</dd></div>${p.ficha ? `<div><dt>${tx(p.ficha[0])}</dt><dd>${tx(p.ficha[1])}</dd></div>` : ''}${p.fecha ? `<div><dt>${T('cuando')}</dt><dd>${tx(p.fecha)}</dd></div>` : ''}<div><dt>${T('grupo')}</dt><dd><a href="#${p.grupo}">${tx(grupoDe(p.grupo).nombre)}</a></dd></div></dl></div>
      ${p.modulo === 'flash' ? `<p class="ayuda">${tx(p.ayuda)}</p>` : ''}</header>
    ${p.videosDespues ? '' : arriba}${p.despues ? galeria : ''}<div class="lugar"></div>${p.videosDespues === 'pieza' ? arriba : ''}${p.reelsAntes ? reels : ''}${p.despues ? '' : galeria}${p.reelsAntes ? '' : reels}${p.videosDespues === true ? arriba : ''}${bloques}
    <a class="siguiente" href="#${sig.id}" style="--f:${sig.fondo};--t:${sig.tinta}"><span class="dicho"><small>${T('siguiente')}</small><strong>${tx(sig.titulo)}</strong></span><span class="rendija">${sig.rendija.loop ? `<img src="media/poster/loop-${sig.rendija.loop}.webp" alt="" width="1280" height="640" loading="lazy" style="object-position:50% ${sig.rendija.y}%">` : foto(sig.rendija.foto).replace('style="', `style="object-position:50% ${sig.rendija.y}%;`)}</span></a>`;
  caja.hidden = false; $('#portada').hidden = true; $('#reel video')?.pause();
  document.body.classList.add('en-proyecto');
  document.title = `${tx(p.titulo)}, Carlos Peláez`;
  if (PIEZAS[p.modulo]) { const pieza = PIEZAS[p.modulo](p); $('.lugar', caja).replaceWith(pieza); if (pieza.apagar) apagar.push(pieza.apagar); } else $('.lugar', caja).remove();
  if (p.modulo === 'franja') apagar.push(franjas(caja));
  apagar.push(enVivo(caja), ...$$('.riel-vivo', caja).map(rielVivo));
  estirarTodo();
}
function cerrarProyecto() {
  apagar.forEach((f) => f()); apagar = [];
  $('#proyecto').hidden = true; $('#proyecto').innerHTML = '';
}

// En obra: una franja a color cruza cada foto a la altura del centro de la pantalla, o donde esté el cursor.
function franjas(caja) {
  const bs = $$('.con-franja', caja); let sobre = null, y = 0, turno = 0;
  const pintar = () => {
    turno = 0; const alto = innerHeight, medio = alto * 0.5;
    for (const b of bs) {
      const r = b.getBoundingClientRect(); if (r.bottom < -80 || r.top > alto + 80) continue;
      const g = limitar(r.height * 0.24, 46, 150), c = (b === sobre ? y : medio) - r.top;
      $('.color', b).style.clipPath = `inset(${limitar(c - g / 2, 0, r.height)}px 0 ${limitar(r.height - c - g / 2, 0, r.height)}px 0)`;
    }
  };
  const pedir = () => { turno ||= requestAnimationFrame(pintar); };
  const raton = (e) => { if (e.pointerType === 'touch') return; sobre = e.target.closest('.con-franja'); y = e.clientY; pedir(); };
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); caja.addEventListener('pointermove', raton); pedir();
  return () => { removeEventListener('scroll', pedir); removeEventListener('resize', pedir); caja.removeEventListener('pointermove', raton); cancelAnimationFrame(turno); };
}
// Las vistas ruedan solo mientras están en pantalla, y se detienen cuando el visor está abierto.
let dormir = () => {}, despertar = () => {};
function enVivo(caja) {
  const vs = $$('video[data-vista]', caja); if (!vs.length || REDUCIR || navigator.connection?.saveData) return () => {};
  const visibles = new Set();
  const rodar = (v) => {
    if (!v.src) {
      v.src = v.dataset.vista; v.addEventListener('playing', () => v.classList.add('anda'), { once: true });
      if (v.dataset.desde) { // es el video completo: rueda un pedazo de doce segundos y vuelve
        const d = +v.dataset.desde, volver = () => { v.currentTime = d; };
        v.addEventListener('loadedmetadata', volver, { once: true });
        v.addEventListener('timeupdate', () => { if (v.currentTime > d + 12) volver(); });
        v.addEventListener('ended', () => { volver(); v.play().catch(() => {}); });
      }
    }
    v.play().catch(() => {});
  };
  const io = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting: si }) => {
    if (si) { visibles.add(v); if (!visor.open) rodar(v); } else { visibles.delete(v); v.pause(); }
  }), { threshold: 0.15 });
  vs.forEach((v) => io.observe(v));
  dormir = () => visibles.forEach((v) => v.pause()); despertar = () => visibles.forEach(rodar);
  return () => { io.disconnect(); dormir = despertar = () => {}; };
}
// Riel: una fila que se corre sola al bajar la página. Apenas alguien la arrastra, queda en sus manos.
function rielVivo(sec) {
  const via = $('.via', sec), al = +sec.dataset.al; let suelta = REDUCIR, turno = 0, x0 = null, s0 = 0, arrastro = false, tx0 = 0, ty0 = 0;
  const pintar = () => {
    turno = 0; if (suelta) return;
    const r = sec.getBoundingClientRect(), alto = innerHeight; if (r.bottom < -40 || r.top > alto + 40) return;
    const max = via.scrollWidth - via.clientWidth, viaje = Math.min(max, (alto + r.height) * 0.85), t = limitar((alto - r.top) / (alto + r.height), 0, 1);
    via.scrollLeft = (max - viaje) / 2 + viaje * (al > 0 ? t : 1 - t);
  };
  const pedir = () => { turno ||= requestAnimationFrame(pintar); };
  const soltar = () => { suelta = true; };
  via.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) soltar(); }, { passive: true });
  via.addEventListener('keydown', (e) => { if (e.key.startsWith('Arrow') || e.key === 'Tab') soltar(); });
  via.addEventListener('touchstart', (e) => { tx0 = e.touches[0].clientX; ty0 = e.touches[0].clientY; }, { passive: true });
  via.addEventListener('touchmove', (e) => { if (Math.abs(e.touches[0].clientX - tx0) > Math.abs(e.touches[0].clientY - ty0)) soltar(); }, { passive: true });
  via.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; x0 = e.clientX; s0 = via.scrollLeft; arrastro = false; });
  const mover = (e) => { if (x0 == null) return; const d = e.clientX - x0; if (Math.abs(d) > 5) { arrastro = true; soltar(); via.classList.add('arrastra'); } if (arrastro) via.scrollLeft = s0 - d; };
  const alzar = () => { x0 = null; via.classList.remove('arrastra'); };
  via.addEventListener('click', (e) => { if (arrastro) { e.preventDefault(); e.stopPropagation(); arrastro = false; } }, true);
  via.addEventListener('dragstart', (e) => e.preventDefault());
  addEventListener('pointermove', mover); addEventListener('pointerup', alzar); addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); pedir();
  return () => { removeEventListener('pointermove', mover); removeEventListener('pointerup', alzar); removeEventListener('scroll', pedir); removeEventListener('resize', pedir); cancelAnimationFrame(turno); };
}

// ---------- visor ----------
const visor = $('#visor'); let serie = [], cual = 0, conFlash = false;
function ver(lista, i, flash) { serie = lista; cual = i; conFlash = flash; pintarVisor(); if (!visor.open) visor.showModal(); dormir(); }
function pintarVisor() {
  const it = serie[cual], marco = $('.marco', visor), pie = $('.pie', visor);
  if (it.video) { marco.innerHTML = `<video src="media/video/${it.video}.mp4" poster="media/poster/${it.video}.webp" controls autoplay playsinline></video>`; pie.textContent = it.titulo; }
  else {
    const f = FOTOS[it.foto];
    marco.innerHTML = foto(it.foto, { alt: it.alt || '', ya: true }).replace(/ style="[^"]*"/, ` style="--r:${(f.w / f.h).toFixed(4)}"`);
    pie.textContent = datosDe(it.foto);
    if (conFlash && !REDUCIR) $('img', marco).classList.add('flash');
  }
  $$('.ant,.sig', visor).forEach((b) => { b.hidden = serie.length < 2; });
}
const pasarVisor = (s) => { if (serie.length < 2) return; cual = (cual + s + serie.length) % serie.length; pintarVisor(); };
$('.ant', visor).addEventListener('click', () => pasarVisor(-1));
$('.sig', visor).addEventListener('click', () => pasarVisor(1));
$('.cerrar', visor).addEventListener('click', () => visor.close());
visor.addEventListener('close', () => { $('.marco', visor).innerHTML = ''; despertar(); });
visor.addEventListener('click', (e) => { if (e.target === visor || e.target.classList.contains('marco')) visor.close(); });
visor.addEventListener('keydown', (e) => { if (e.target.tagName === 'VIDEO') return; if (e.key === 'ArrowRight') pasarVisor(1); if (e.key === 'ArrowLeft') pasarVisor(-1); });
let toque = null;
visor.addEventListener('touchstart', (e) => { toque = e.touches[0].clientX; }, { passive: true });
visor.addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - toque; if (Math.abs(d) > 60 && e.target.tagName !== 'VIDEO') pasarVisor(d < 0 ? 1 : -1); }, { passive: true });

$('#proyecto').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const p = PROYECTOS.find((x) => x.id === $('#proyecto').dataset.id);
  if (p.bloques && (b.dataset.ver || b.dataset.reel)) {
    const l = serieDe(p);
    ver(l, l.findIndex((x) => (b.dataset.ver ? x.foto === b.dataset.ver : x.video === b.dataset.reel)));
  } else if (b.dataset.ver) {
    const l = [p.formacion?.flatMap((x) => [x[0], x[3]]), p.galeria?.flat()].find((x) => x?.includes(b.dataset.ver));
    ver(l.map((k, i) => ({ foto: k, alt: `${tx(p.titulo)}, ${i + 1}` })), l.indexOf(b.dataset.ver), p.modulo === 'flash');
  } else if (b.dataset.reel) {
    const l = [...(p.clips || []), ...(p.reels || [])];
    ver(l.map(([k, t]) => ({ video: k, titulo: tx(t) })), l.findIndex((r) => r[0] === b.dataset.reel));
  } else if (b.dataset.salto) {
    if (!$('.cine video[controls]')) $('.cine button').click();
    const v = $('.cine video[controls]'), saltar = () => { v.currentTime = +b.dataset.salto; };
    if (v.readyState) saltar(); else v.addEventListener('loadedmetadata', saltar, { once: true });
    v.play().catch(() => {}); v.scrollIntoView({ block: 'center', behavior: REDUCIR ? 'auto' : 'smooth' });
  } else if (b.dataset.cine) {
    $('video', b)?.pause();
    const v = nodo(`<video src="media/video/${b.dataset.cine}.mp4" poster="media/poster/${b.dataset.cine}.webp" controls autoplay playsinline width="${$('img', b).width}" height="${$('img', b).height}"></video>`);
    b.replaceWith(v); v.focus(); v.play().catch(() => {});
  }
});

// ---------- navegación ----------
// Algunos proyectos cambiaron de nombre; sus enlaces viejos siguen sirviendo.
const ANTES = { cxancy: 'semitono', contraplano: 'encaje-y-denim', 'fashion-film': 'ballroom', retrato: 'alvaro-uribe-velez', cumpleanos: 'los-22', collage: 'sonrie', letra: 'tipografia-cinetica', 'cada-quien-en-su-cuadro': 'transeuntes' };
const ponerAlDia = () => { const n = ANTES[location.hash.slice(1)]; if (n) history.replaceState(null, '', '#' + n); };
const SECCIONES = ['inicio', 'reel', 'trabajos', 'revelado', 'sobre-mi', 'contacto'];
const TITULO = document.title;
let guardado = null, guardadoEn = '', quieto = false, actual = null, cara = null;
const enPortada = () => !$('#portada').hidden;
function telon(color, cambiar) {
  if (REDUCIR) { cambiar(); return; }
  const t = $('#telon'); t.style.setProperty('--c', color); t.className = 'cierra';
  setTimeout(() => { cambiar(); t.className = 'abre'; setTimeout(() => { t.className = ''; }, 620); }, 470);
}
function ir(primera) {
  ponerAlDia();
  const id = decodeURIComponent(location.hash.slice(1)), p = PROYECTOS.find((x) => x.id === id);
  if (visor.open) visor.close();
  if (p) {
    if (actual === p.id) return;
    if (enPortada() && !primera) { guardado = scrollY; guardadoEn = filtro; }
    actual = p.id;
    const abrir = () => { abrirProyecto(p); scrollTo(0, 0); $('#proyecto').focus({ preventScroll: true }); };
    if (primera) abrir(); else telon(p.fondo, abrir);
    return;
  }
  // el enlace de un grupo abre la lista ya filtrada; cualquier otro la deja completa
  const grupo = grupoDe(id), destino = grupo ? $('#trabajos') : SECCIONES.includes(id) ? $('#' + id) : null;
  if (grupo || id === 'trabajos') filtrar(grupo ? id : 'todo');
  if (!enPortada()) {
    actual = null;
    telon('#fff', () => {
      cerrarProyecto(); $('#portada').hidden = false; document.body.classList.remove('en-proyecto'); document.title = TITULO;
      cara?.medir(); estirarTodo();
      // se vuelve a la misma altura solo si la lista quedó con el mismo filtro
      const igual = !id || (grupo ? id === guardadoEn : id === 'trabajos' && guardadoEn === 'todo');
      if (guardado != null && igual) scrollTo(0, guardado); else if (destino) destino.scrollIntoView();
      guardado = null;
    });
  } else if (quieto) quieto = false;
  else if (destino) destino.scrollIntoView({ behavior: REDUCIR || primera ? 'auto' : 'smooth' });
}
addEventListener('hashchange', () => ir(false));
// Tocar dos veces el mismo enlace del menú también debe llevar a la sección.
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (a && a.getAttribute('href') === location.hash && enPortada()) { e.preventDefault(); $(location.hash)?.scrollIntoView({ behavior: REDUCIR ? 'auto' : 'smooth' }); }
});

// ---------- reel ----------
// Debajo de la portada rueda en silencio un pedazo corto. Al tocarlo arranca completo, desde el principio y con sonido.
enVivo($('#reel'));
$('#reel button').addEventListener('click', (e) => {
  $('video', e.currentTarget).pause();
  const v = nodo('<video src="media/video/reel.mp4" poster="media/poster/reel.webp" controls autoplay playsinline width="1280" height="720" aria-label="Reel"></video>');
  e.currentTarget.replaceWith(v); v.focus({ preventScroll: true }); v.play().catch(() => {});
});

// ---------- textos fijos ----------
let comparadores = [], figura = null;
function pintarTextos() {
  document.documentElement.lang = L ? 'en' : 'es';
  $$('[data-t]').forEach((n) => { n.textContent = T(n.dataset.t); });
  $('#idioma').textContent = T('idioma'); $('#idioma').lang = L ? 'es' : 'en';
  $('#hablemos').innerHTML = tituloEstirado(T('hablemos'), 'h2');
  $('#bio').innerHTML = TEXTOS.bio[L].map((t) => `<p>${t}</p>`).join('');
  $('#datos').innerHTML = TEXTOS.datos[L].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  figura?.apagar(); figura = cuerpo(); $('#cuerpo').replaceChildren(figura);
  comparadores.forEach((c) => c.apagar());
  comparadores = ['video', 'foto'].map((t) => comparador(t));
  $('#comp-color').replaceChildren(comparadores[0]); $('#comp-duo').replaceChildren(comparadores[1]);
  filaAbierta = null; armarFiltros(); armarLista(); cara?.nombres();
}
$('#idioma').addEventListener('click', () => {
  L = L ? 0 : 1;
  try { localStorage.setItem('idioma', L ? 'en' : 'es'); } catch { /* sigue igual sin guardarlo */ }
  pintarTextos();
  const p = PROYECTOS.find((x) => x.id === actual);
  if (p) { const y = scrollY; abrirProyecto(p); scrollTo(0, y); } else estirarTodo();
});
$('#filtros').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b || b.dataset.f === filtro) return;
  quieto = true; location.hash = b.dataset.f === 'todo' ? 'trabajos' : b.dataset.f;
});
$('#barajar').addEventListener('click', () => cara?.barajar());

// Nombre y apellido se reparten el ancho según lo que mide cada uno, para que los dos llenen su lado.
function estirarNombre() {
  const h = $('#nombre'), dos = innerWidth > 560;
  h.style.gridTemplateColumns = dos ? $$('.renglon', h).map((r) => {
    r.style.fontSize = '100px'; r.style.fontStretch = '125%';
    return `minmax(0, ${r.getBoundingClientRect().width.toFixed(1)}fr)`;
  }).join(' ') : '';
  estirar(h, innerHeight * (dos ? 0.27 : 0.13));
}
function estirarTodo() {
  if (enPortada()) { estirarNombre(); estirarTitulo($('#hablemos .estirado'), innerHeight * 0.6); }
  const h = $('#proyecto h1'); if (h) estirarTitulo(h, innerHeight * 0.5);
}

// ---------- arranque ----------
history.scrollRestoration = 'manual';
pintarTextos();
estirarTodo();
ponerAlDia();
const enProyecto = PROYECTOS.some((p) => '#' + p.id === location.hash);
ir(true);
cara = new Cara($('#lamina'), { reducir: REDUCIR, sinEntrada: enProyecto });
let espera; addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(estirarTodo, 80); });
document.fonts?.ready.then(estirarTodo);
document.fonts?.addEventListener('loadingdone', estirarTodo);
addEventListener('scroll', () => document.body.classList.toggle('bajando', scrollY > innerHeight * 0.7), { passive: true });
