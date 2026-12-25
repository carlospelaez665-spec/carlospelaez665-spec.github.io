// Las piezas interactivas de los proyectos. Cada función recibe el proyecto y devuelve un nodo;
// si necesita limpiar algo al salir, lo deja en nodo.apagar.

const REDUCIR = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TACTIL = matchMedia('(hover: none)').matches;

const nodo = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
const cargar = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
const ayudaDe = (p) => { const a = (TACTIL && p.ayudaTactil) || p.ayuda; return a ? `<p class="ayuda">${tx(a)}</p>` : ''; };

// Repite un dibujo mientras el nodo esté a la vista.
function mientrasSeVe(el, dibujar) {
  let turno = 0, a = 0, visto = false;
  const paso = (t) => { turno = 0; dibujar(Math.min(0.05, (t - a) / 1000), t); a = t; if (visto) turno = requestAnimationFrame(paso); };
  const io = new IntersectionObserver(([e]) => {
    visto = e.isIntersecting;
    if (visto && !turno) { a = performance.now(); turno = requestAnimationFrame(paso); }
  });
  io.observe(el);
  return () => { visto = false; io.disconnect(); cancelAnimationFrame(turno); };
}

// Prepara un lienzo del ancho del nodo y avisa cuando cambia de tamaño.
function lienzoDe(el, alCambiar) {
  const c = el.querySelector('canvas'), x = c.getContext('2d');
  const medir = () => {
    const d = Math.min(devicePixelRatio || 1, 2), r = c.getBoundingClientRect();
    if (!r.width) return;
    c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
    alCambiar(c.width, c.height, d);
  };
  const ro = new ResizeObserver(medir); ro.observe(c);
  return { c, x, medir, soltar: () => ro.disconnect() };
}

const PIEZAS = {

  // Escáner: la luz baja una vez; cada renglón se copia donde esté el cursor en ese momento.
  escaneo(p) {
    const f = FOTOS[p.pieza];
    const el = nodo(`<section class="pieza escaneo"><div class="vidrio" style="--r:${f.w}/${f.h}"><canvas role="img" aria-label="${tx(p.titulo)}"></canvas><i class="luz"></i></div>
      <div class="mandos">${ayudaDe(p)}<button class="boton" type="button">${T('otraVez')}</button></div></section>`);
    const luz = el.querySelector('.luz'), vidrio = el.querySelector('.vidrio');
    let img, y = 0, W = 0, H = 0, x = 0, suave = 0, listo = false;
    const L = lienzoDe(el, (w, h) => { W = w; H = h; y = 0; L.x.fillStyle = '#000'; L.x.fillRect(0, 0, W, H); listo = true; });
    cargar(`media/${p.pieza}.webp`).then((i) => { img = i; });
    vidrio.addEventListener('pointermove', (e) => { const r = vidrio.getBoundingClientRect(); x = limitar((e.clientX - r.left) / r.width - 0.5, -0.8, 0.8); });
    vidrio.addEventListener('pointerleave', () => { x = 0; });
    el.querySelector('button').addEventListener('click', () => { y = 0; L.x.fillStyle = '#000'; L.x.fillRect(0, 0, W, H); });
    const parar = mientrasSeVe(vidrio, (dt) => {
      if (!img || !listo) return;
      suave += (x - suave) * (1 - Math.exp(-dt * 9));
      if (y < H) {
        const hasta = REDUCIR ? H : Math.min(H, y + (H / 6.5) * dt);
        for (let r = Math.floor(y); r < Math.ceil(hasta); r++) {
          const s = (r / H) * img.height, dx = -suave * W * 0.55;
          // lo que se sale del vidrio se repite desde el borde, para que la fila nunca quede vacía
          L.x.drawImage(img, 0, s, 1, 1, 0, r, W, 1);
          L.x.drawImage(img, 0, s, img.width, 1, dx, r, W, 1);
        }
        y = hasta;
      }
      luz.style.transform = `translateY(${(y / H) * vidrio.clientHeight}px)`;
      luz.style.opacity = y >= H ? 0 : 1;
    });
    el.apagar = () => { parar(); L.soltar(); };
    return el;
  },

  // Una serie de fotos con el encuadre quieto: el cursor pasa de una a otra y los lados se estiran para llenar la pantalla.
  // La usa Bembé, con la bandeja que se va sirviendo.
  sesion(p) {
    const { carpeta, n: N, pausa = 0 } = p.pasos;
    const el = nodo(`<section class="pieza sesion"><div class="ancho"><canvas role="img" aria-label="${tx(p.linea)}"></canvas></div>
      <div class="mandos">${ayudaDe(p)}<input type="range" min="0" max="${N - 1}" step="1" value="0" aria-label="${p.rango ? tx(p.rango) : T('momento')}"></div></section>`);
    const zona = el.querySelector('.ancho'), rango = el.querySelector('input');
    const hojas = [], POR = 8; let W = 0, H = 0, i = 0, pintada = -1, solo = !REDUCIR, reloj = 0;
    const L = lienzoDe(el, (w, h) => { W = w; H = h; pintada = -1; });
    // los cuadros vienen de a ocho por archivo, cuatro en cada fila
    for (let k = 0; k < N / POR; k++) cargar(`media/${carpeta}/hoja-${k}.webp`).then((im) => { hojas[k] = im; });
    const mover = (e) => { const r = zona.getBoundingClientRect(); solo = false; i = limitar(Math.floor(((e.clientX - r.left) / r.width) * N), 0, N - 1); rango.value = i; };
    zona.addEventListener('pointermove', mover); zona.addEventListener('pointerdown', mover);
    zona.addEventListener('pointerleave', () => { solo = !REDUCIR; });
    rango.addEventListener('input', () => { solo = false; i = +rango.value; });
    const parar = mientrasSeVe(zona, (dt) => {
      if (solo) { reloj += dt; if (reloj > (i === N - 1 ? 0.26 + pausa : 0.26)) { reloj = 0; i = (i + 1) % N; rango.value = i; } }
      const im = hojas[Math.floor(i / POR)];
      if (!im || pintada === i || !W) return;
      pintada = i;
      const lado = H, x0 = Math.round((W - lado) / 2), y0 = 0, n = im.width / 4, sx = (i % 4) * n, sy = Math.floor((i % POR) / 4) * n;
      L.x.drawImage(im, sx, sy, 2, n, 0, y0, x0 + 2, lado);
      L.x.drawImage(im, sx + n - 2, sy, 2, n, x0 + lado - 2, y0, W - x0 - lado + 2, lado);
      L.x.drawImage(im, sx, sy, n, n, x0, y0, lado, lado);
    });
    el.apagar = () => { parar(); L.soltar(); };
    return el;
  },

  // La ciudad se repite: la torre del video crece un piso por clic. El piso siempre es el mismo recorte.
  crecer(p) {
    const el = nodo(`<section class="pieza crecer"><div class="ancho"><canvas role="img" aria-label="${tx(p.linea)}"></canvas></div>
      <div class="mandos">${ayudaDe(p)}<span class="cuenta"></span><button class="boton mas" type="button">${T('otroPiso')}</button><button class="boton cero" type="button">${T('limpiar')}</button></div></section>`);
    const zona = el.querySelector('.ancho'), cuenta = el.querySelector('.cuenta');
    // medidas sobre media/ciudad/fondo.webp: tamaño, esquina de la cima, renglón del corte y alto de un piso
    const A = 1920, B = 1080, X = 880, CIMA = 246, CORTE = 579, PISO = 62, CENTRO = 1085;
    let partes, W = 0, H = 0, pisos = 0, meta = 0, vel = 0, hundido = -1, visto = false;
    Promise.all(['fondo', 'cima', 'piso', 'cielo'].map((k) => cargar(`media/ciudad/${k}.webp`))).then((r) => { partes = r; });
    const L = lienzoDe(el, (w, h) => { W = w; H = h; });
    const subir = (n) => { visto = true; meta = Math.max(0, meta + n); };
    zona.addEventListener('pointerdown', (e) => { if (e.button) return; subir(1); hundido = 0; });
    for (const s of ['pointerup', 'pointercancel', 'pointerleave']) zona.addEventListener(s, () => { hundido = -1; });
    zona.addEventListener('contextmenu', (e) => e.preventDefault());
    el.querySelector('.mas').addEventListener('click', () => subir(1));
    el.querySelector('.cero').addEventListener('click', () => { visto = true; meta = 0; });
    const parar = mientrasSeVe(zona, (dt) => {
      if (!partes || !W) return;
      if (!visto) subir(3); // tres pisos de muestra apenas se ve, para que se entienda qué hace
      if (hundido >= 0) { hundido += dt; if (hundido > 0.35) meta += dt * 9; }
      if (REDUCIR) pisos = Math.round(meta);
      else { vel += ((meta - pisos) * 120 - vel * 15) * dt; pisos = Math.max(0, pisos + vel * dt); }
      const [fondo, cima, piso, cielo] = partes, x = L.x, k = Math.max(W / A, H / B), vw = W / k, vh = H / k;
      const x0 = limitar(CENTRO - vw / 2, 0, A - vw), y0 = (B - vh) * 0.45, alto = pisos * PISO;
      const sube = Math.max(0, y0 + vh * 0.13 - (CIMA - alto)), arriba = y0 - sube; // la vista sigue a la cima
      x.setTransform(k, 0, 0, k, -x0 * k, -arriba * k);
      // más cielo: el mismo pedazo hacia arriba, uno derecho y otro al revés para que empaten
      for (let j = Math.max(0, Math.floor((-arriba - vh) / cielo.height)); -j * cielo.height > arriba; j++) {
        const y = -(j + 1) * cielo.height;
        if (j % 2) { x.save(); x.translate(0, 2 * y + cielo.height); x.scale(1, -1); }
        x.drawImage(cielo, 0, y);
        if (j % 2) x.restore();
      }
      x.drawImage(fondo, 0, 0);
      for (let i = 0; i * PISO < alto; i++) {
        const y = CORTE - (i + 1) * PISO;
        if (y < arriba + vh && y + PISO > arriba) x.drawImage(piso, X, y);
      }
      x.drawImage(cima, X, CIMA - alto);
      const n = Math.round(meta), t = n ? `${n} ${TEXTOS.pisos[L_()][n > 1 ? 1 : 0]}` : '';
      if (cuenta.textContent !== t) cuenta.textContent = t;
    });
    el.apagar = () => { parar(); L.soltar(); };
    return el;
  },

  // Ventanas: un edificio de noche. El video es una ventana más, la más grande. Las otras se prenden solas,
  // al pasar el cursor y en una onda al tocar el muro.
  fachada(p) {
    const el = nodo(`<section class="pieza fachada"><div class="muro"><canvas aria-hidden="true"></canvas>${cineDe([p.ventana], true)}</div>${ayudaDe(p)}</section>`);
    const muro = el.querySelector('.muro'), hueco = el.querySelector('.cine'), c = el.querySelector('canvas'), x = c.getContext('2d');
    const LUCES = [...Array(8).fill('#ffc94d'), ...Array(6).fill('#ffe3a3'), ...Array(5).fill('#ff8f3d'), '#e2f0c8', '#e2f0c8', '#9cc9ff', '#b9a2ff'];
    const MURO = '#0f0b07', VIDRIO = '#1b150d', azar = Math.random, uno = (l) => l[Math.floor(azar() * l.length)];
    let v = [], fondo, halos = {}, ondas = [], raton = null, W = 0, H = 0, d = 1, a = 0, b = 0, antes = 0;
    const halo = (color) => {
      if (halos[color]) return halos[color];
      const h = document.createElement('canvas'); h.width = h.height = 96;
      const g = h.getContext('2d'), r = g.createRadialGradient(48, 48, 0, 48, 48, 48);
      r.addColorStop(0, color + '55'); r.addColorStop(0.45, color + '18'); r.addColorStop(1, color + '00');
      g.fillStyle = r; g.fillRect(0, 0, 96, 96);
      return (halos[color] = h);
    };
    const prender = (w, seg, t) => {
      if (w.hasta < t) { w.luz = uno(LUCES); w.tipo = Math.floor(azar() * 6); w.gente = azar() < 0.13 ? 0 : -1; }
      w.hasta = Math.max(w.hasta, t + seg * 1000);
    };
    const armar = () => {
      const ancho = muro.clientWidth; if (!ancho || ancho === antes) return; antes = ancho;
      const chico = ancho < 620, paso = chico ? 27 : limitar(ancho / 34, 32, 58), piso = paso * 1.24, orilla = chico ? 5 : 3;
      const col = Math.floor(ancho / paso), x0 = (ancho - col * paso) / 2;
      a = paso * 0.56; b = piso * 0.6;
      // el video ocupa un número exacto de ventanas, para que quede alineado con las demás
      let n = Math.round((chico ? ancho - paso * 1.4 : Math.min(ancho * 0.66, 1040)) / paso); n = Math.min(n, col); if ((col - n) % 2) n--;
      const hw = n * paso - (paso - a), hh = hw * 480 / 852, filas = Math.ceil((hh + piso * 0.4) / piso), i0 = (col - n) / 2;
      W = ancho; H = (filas + orilla * 2) * piso; d = Math.min(devicePixelRatio || 1, 2);
      muro.style.height = `${H}px`; c.width = Math.round(W * d); c.height = Math.round(H * d);
      Object.assign(hueco.style, { left: `${x0 + i0 * paso + (paso - a) / 2}px`, width: `${hw}px`, height: `${hh}px`, top: `${orilla * piso + (filas * piso - hh) / 2}px` });
      v = [];
      for (let j = 0; j < filas + orilla * 2; j++) for (let i = 0; i < col; i++) {
        if (i >= i0 && i < i0 + n && j >= orilla && j < orilla + filas) continue;
        v.push({ x: x0 + i * paso + (paso - a) / 2, y: j * piso + (piso - b) / 2, v: 0, hasta: 0, luz: LUCES[0], tipo: 0, gente: -1 });
      }
      fondo = document.createElement('canvas'); fondo.width = c.width; fondo.height = c.height;
      const f = fondo.getContext('2d'); f.scale(d, d); f.fillStyle = MURO; f.fillRect(0, 0, W, H);
      f.fillStyle = 'rgb(255 214 150 / .035)'; for (let j = 0; j <= filas + orilla * 2; j++) f.fillRect(0, j * piso - 1, W, 2);
      for (const w of v) { f.fillStyle = '#251c11'; f.fillRect(w.x - 1.5, w.y - 1.5, a + 3, b + 3); f.fillStyle = VIDRIO; f.fillRect(w.x, w.y, a, b); }
      const t = performance.now();
      for (const w of v) if (azar() < 0.26) prender(w, REDUCIR ? 1e6 : 2 + azar() * 9, t);
      if (REDUCIR) { for (const w of v) w.v = w.hasta > t ? 1 : 0; pintar(0, t); }
    };
    const pintar = (dt, t) => {
      if (!fondo) return;
      if (!REDUCIR) {
        if (azar() < dt * v.length / 34) prender(uno(v), 3 + azar() * 8, t);
        if (raton) for (const w of v) if (Math.hypot(w.x + a / 2 - raton.x, w.y + b / 2 - raton.y) < a * 3.4) prender(w, 0.9 + azar() * 2.6, t);
        for (const o of ondas) {
          o.r += dt * 1100;
          for (const w of v) { const l = Math.hypot(w.x - o.x, w.y - o.y); if (l < o.r && l > o.r - 1100 * dt - 2) prender(w, 0.8 + azar() * 2.4, t); }
        }
        ondas = ondas.filter((o) => o.r < W + H);
      }
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.drawImage(fondo, 0, 0); x.setTransform(d, 0, 0, d, 0, 0);
      for (const w of v) { if (!REDUCIR) { const si = t < w.hasta; w.v += ((si ? 1 : 0) - w.v) * (1 - Math.exp(-dt * (si ? 16 : 3.4))); } }
      x.globalCompositeOperation = 'lighter';
      for (const w of v) if (w.v > 0.02) { x.globalAlpha = w.v; x.drawImage(halo(w.luz), w.x + a / 2 - a * 2.1, w.y + b / 2 - a * 2.1, a * 4.2, a * 4.2); }
      x.globalCompositeOperation = 'source-over';
      for (const w of v) {
        if (w.v < 0.02) continue;
        x.globalAlpha = w.v * (w.luz === '#9cc9ff' ? 0.78 + 0.22 * Math.sin(t / 90 + w.x) * Math.sin(t / 37 + w.y) : 1);
        x.fillStyle = w.luz; x.fillRect(w.x, w.y, a, b);
        x.fillStyle = 'rgb(20 12 4 / .42)';
        if (w.tipo === 1) for (let k = 0; k < b * 0.62; k += 3.4) x.fillRect(w.x, w.y + k, a, 1.5); // persiana
        if (w.tipo === 2) { x.fillRect(w.x, w.y, a * 0.2, b); x.fillRect(w.x + a * 0.8, w.y, a * 0.2, b); } // cortina
        if (w.tipo === 3) x.fillRect(w.x, w.y, a, b * 0.38); // lámpara de mesa
        if (w.gente >= 0 && w.gente < 1) { // alguien pasa
          w.gente += dt / 2.8; const cx = w.x + a * (w.gente * 1.5 - 0.25);
          x.save(); x.beginPath(); x.rect(w.x, w.y, a, b); x.clip(); x.fillStyle = MURO; x.beginPath();
          x.arc(cx, w.y + b * 0.42, a * 0.15, 0, 7); x.ellipse(cx, w.y + b * 1.02, a * 0.27, b * 0.42, 0, 0, 7); x.fill(); x.restore();
        }
        x.fillStyle = MURO; x.fillRect(w.x + a / 2 - 0.8, w.y, 1.6, b);
      }
      x.globalAlpha = 1;
    };
    const punto = (e) => { const r = muro.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    muro.addEventListener('pointermove', (e) => { raton = punto(e); });
    muro.addEventListener('pointerleave', () => { raton = null; });
    muro.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') raton = null; });
    muro.addEventListener('click', (e) => { if (!e.target.closest('.cine')) ondas.push({ ...punto(e), r: 0 }); });
    const ro = new ResizeObserver(armar); ro.observe(muro);
    const parar = REDUCIR ? () => {} : mientrasSeVe(muro, pintar);
    el.apagar = () => { parar(); ro.disconnect(); };
    return el;
  },

  // Semitono: el video del modelo pasa por una trama de imprenta en vivo. De lado a lado cambia el tamaño del punto.
  trama(p) {
    const el = nodo(`<section class="pieza trama"><div class="ancho"><canvas role="img" aria-label="${tx(p.linea)}"></canvas><video src="media/video/trama.mp4" muted loop playsinline preload="metadata" tabindex="-1" aria-hidden="true"></video></div>
      <div class="mandos">${ayudaDe(p)}<input type="range" min="0" max="100" value="30" aria-label="${T('punto')}"></div></section>`);
    const zona = el.querySelector('.ancho'), video = el.querySelector('video'), rango = el.querySelector('input');
    const m = document.createElement('canvas'), mx = m.getContext('2d', { willReadFrequently: true });
    let W = 0, H = 0, d = 1, v = 0.3, meta = 0.3, solo = !REDUCIR, poster, cuadro = -1, luz = 0;
    cargar(`media/poster/trama.webp`).then((i) => { poster = i; });
    const L = lienzoDe(el, (w, h, dd) => { W = w; H = h; d = dd; cuadro = -1; });
    const mover = (e) => { const r = zona.getBoundingClientRect(); solo = false; meta = limitar((e.clientX - r.left) / r.width, 0, 1); rango.value = meta * 100; };
    zona.addEventListener('pointermove', mover); zona.addEventListener('pointerdown', mover);
    zona.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') solo = !REDUCIR; });
    rango.addEventListener('input', () => { solo = false; meta = rango.value / 100; });
    const parar = mientrasSeVe(zona, (dt, t) => {
      if (solo) { meta = 0.27 + 0.2 * Math.sin(t / 1900); rango.value = meta * 100; }
      const va = v; v += (meta - v) * (1 - Math.exp(-dt * 8));
      if (video.paused && !REDUCIR) video.play().catch(() => {});
      const f = video.readyState >= 2 && !REDUCIR ? video : poster; if (!f || !W) return;
      const ahora = f === video ? video.currentTime : 0; if (ahora === cuadro && Math.abs(v - va) < 0.0006) return; cuadro = ahora;
      const ancho = W / d, paso = Math.max(5.4, ancho / 165) * d * (1 + 3.6 * Math.pow(v, 1.7)), C = Math.ceil(W / paso) + 1, R = Math.ceil(H / (paso / 2)) + 1, mw = C * 2;
      if (m.width !== mw || m.height !== R) { m.width = mw; m.height = R; }
      const fw = f.videoWidth || f.width, fh = f.videoHeight || f.height, k = Math.max((C * paso) / fw, (R * paso) / 2 / fh), sw = (C * paso) / k, sh = (R * paso) / 2 / k;
      mx.drawImage(f, (fw - sw) / 2, (fh - sh) * 0.06, sw, sh, 0, 0, mw, R);
      const q = mx.getImageData(0, 0, mw, R).data, negro = new Path2D(), rojo = new Path2D();
      let suma = 0; for (let n = 0; n < q.length; n += 28) suma += q[n] * 0.3 + q[n + 1] * 0.59 + q[n + 2] * 0.11;
      luz += (limitar(0.5 / (suma / (q.length / 28) / 255), 0.95, 2.1) - luz) * (luz ? 0.12 : 1); // si el plano es oscuro, se aclara para que no se vuelva una mancha
      // cada punto mide según lo oscuro que esté ahí la imagen; lo rojo va en su propia tinta, como en las portadas
      for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
        const n = (j * mw + i * 2 + (j & 1)) * 4, r = q[n], g = q[n + 1], b = q[n + 2], roja = r > 80 && r > g * 2.3 && r > b * 1.4;
        const tinta = roja ? 0.62 + 0.38 * (1 - r / 255) : limitar(1.04 - Math.pow(((r * 0.3 + g * 0.59 + b * 0.11) / 255) * luz, 0.9) * 1.16, 0, 1); if (tinta < 0.03) continue;
        const rad = paso * 0.52 * Math.sqrt(tinta), cx = (i + (j & 1) / 2) * paso, cy = (j * paso) / 2, P = roja ? rojo : negro;
        P.moveTo(cx + rad, cy); P.arc(cx, cy, rad, 0, 6.2832);
      }
      const x = L.x; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#0a0a0a'; x.fill(negro); x.fillStyle = '#d5132f'; x.fill(rojo);
    });
    el.apagar = () => { parar(); L.soltar(); video.pause(); };
    return el;
  },

  // Bacalao Beer: la misma mano con cinco cervezas, como en el reel. El nombre va detrás de la botella y llena el ancho.
  cervezas(p) {
    const l = p.cervezas;
    const el = nodo(`<section class="pieza cervezas"><div class="mesa"><div class="estilo" aria-hidden="true"></div>${l.map(([k]) => `<img src="media/cervezas/${k}.webp" alt="" width="807" height="1500" decoding="sync">`).join('')}
      <div class="carta" role="group" aria-label="${tx(p.titulo)}">${l.map(([, n]) => `<button class="etq" type="button">${n.join(' ')}</button>`).join('')}</div></div>${ayudaDe(p)}</section>`);
    const mesa = el.querySelector('.mesa'), estilo = el.querySelector('.estilo'), fotos = [...mesa.querySelectorAll('img')], bs = [...mesa.querySelectorAll('button')], carta = el.querySelector('.carta');
    let i = -1, reloj = 0, visible = false, solo = !REDUCIR;
    const servir = (n) => {
      if (n === i) return; i = n;
      fotos.forEach((f, k) => { f.style.visibility = k === n ? '' : 'hidden'; }); bs.forEach((b, k) => b.setAttribute('aria-pressed', k === n));
      // en el celular la carta no cabe entera: la que está servida siempre queda a la vista
      if (carta.scrollWidth > carta.clientWidth) carta.scrollTo({ left: bs[n].offsetLeft - (carta.clientWidth - bs[n].offsetWidth) / 2, behavior: REDUCIR ? 'auto' : 'smooth' });
      mesa.style.setProperty('--f2', l[n][2]); mesa.style.setProperty('--t2', l[n][3]);
      estilo.innerHTML = l[n][1].map((t) => `<span class="renglon">${t}</span>`).join(''); ajustar();
    };
    const ajustar = () => { if (estilo.clientWidth) estirar(estilo, mesa.clientHeight * 0.44); };
    const seguir = () => { clearInterval(reloj); if (visible && solo) reloj = setInterval(() => servir((i + 1) % l.length), 1500); };
    mesa.addEventListener('pointermove', (e) => {
      if (e.target.closest('.carta')) return;
      const r = mesa.getBoundingClientRect(); solo = false; seguir(); servir(limitar(Math.floor(((e.clientX - r.left) / r.width) * l.length), 0, l.length - 1));
    });
    mesa.addEventListener('pointerleave', () => { solo = !REDUCIR; seguir(); });
    bs.forEach((b, k) => b.addEventListener('click', () => { solo = false; seguir(); servir(k); }));
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; seguir(); }, { threshold: 0.3 }); io.observe(mesa);
    const ro = new ResizeObserver(ajustar); ro.observe(mesa); document.fonts?.ready.then(ajustar);
    servir(0);
    el.apagar = () => { clearInterval(reloj); io.disconnect(); ro.disconnect(); };
    return el;
  },

  // Sonríe: la silueta del video y sus pedazos de cara, que se siguen moviendo y se pueden arrastrar.
  rompecara(p) {
    // archivo, ancho y alto dentro del cuadro de 1920 por 1080, dónde arranca y, si no cabe en una pantalla angosta, dónde arranca ahí
    const PZ = [['ojo-3', 278, 328, 1506, 236, 548, 776], ['boca-2', 528, 222, 66, 706, 872, 832], ['ojo-1', 278, 328, 641, 205], ['ojo-2', 468, 178, 941, 354], ['boca-1', 528, 222, 730, 536]];
    const el = nodo(`<section class="pieza rompecara"><div class="tablero"><img src="media/sonrie/fondo.webp" alt="" width="1920" height="1080" decoding="async">${PZ.map(([k]) => `<button type="button" aria-label="${T('pedazo')}"><video src="media/sonrie/${k}.mp4#t=0.01" muted loop playsinline preload="auto" tabindex="-1"></video></button>`).join('')}</div>
      <div class="mandos">${ayudaDe(p)}<button class="boton" type="button">${T('limpiar')}</button></div></section>`);
    const tablero = el.querySelector('.tablero'), bs = [...tablero.querySelectorAll('button')], vs = bs.map((b) => b.querySelector('video'));
    let pos = PZ.map(([, w, h, x, y]) => [x < 700 ? x - 900 : x + 900, y]), k = 1, dx = 0, dy = 0, z = 1, puesto = REDUCIR;
    const poner = (i) => { bs[i].style.transform = `translate(${pos[i][0] * k + dx}px, ${pos[i][1] * k + dy}px)`; };
    const inicio = () => { const angosto = tablero.clientWidth < tablero.clientHeight * 1.2; pos = PZ.map((q) => (angosto && q[5] ? [q[5], q[6]] : [q[3], q[4]])); bs.forEach((b, i) => { b.style.zIndex = ''; poner(i); }); };
    const medir = () => {
      const w = tablero.clientWidth, h = tablero.clientHeight; if (!w) return;
      k = Math.max(w / 1920, h / 1080); dx = (w - 1920 * k) / 2; dy = (h - 1080 * k) / 2;
      bs.forEach((b, i) => { b.style.width = `${PZ[i][1] * k}px`; b.style.height = `${PZ[i][2] * k}px`; });
      if (puesto) inicio(); else bs.forEach((_, i) => poner(i));
    };
    bs.forEach((b, i) => {
      let ant = null;
      const correr = (x, y) => {
        const w = tablero.clientWidth, h = tablero.clientHeight, [, pw, ph] = PZ[i];
        pos[i] = [limitar(pos[i][0] + x, -dx / k - pw * 0.6, (w - dx) / k - pw * 0.4), limitar(pos[i][1] + y, -dy / k - ph * 0.6, (h - dy) / k - ph * 0.4)]; poner(i);
      };
      b.addEventListener('pointerdown', (e) => { if (e.button) return; ant = [e.clientX, e.clientY]; b.setPointerCapture(e.pointerId); b.style.zIndex = ++z; tablero.classList.remove('suave'); puesto = false; });
      b.addEventListener('pointermove', (e) => { if (!ant) return; correr((e.clientX - ant[0]) / k, (e.clientY - ant[1]) / k); ant = [e.clientX, e.clientY]; });
      for (const s of ['pointerup', 'pointercancel']) b.addEventListener(s, () => { ant = null; });
      b.addEventListener('keydown', (e) => {
        const q = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, -30], ArrowDown: [0, 30] }[e.key]; if (!q) return;
        e.preventDefault(); b.style.zIndex = ++z; puesto = false; correr(...q);
      });
    });
    el.querySelector('.boton').addEventListener('click', () => { tablero.classList.add('suave'); puesto = true; inicio(); });
    // los pedazos llegan volando la primera vez que se ve
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!REDUCIR) vs.forEach((v) => v.play().catch(() => {})); if (!el.llego) { el.llego = true; tablero.classList.add('suave'); puesto = true; inicio(); } } else vs.forEach((v) => v.pause());
    }, { threshold: 0.35 });
    const ro = new ResizeObserver(medir); ro.observe(tablero); requestAnimationFrame(() => { medir(); io.observe(tablero); });
    el.apagar = () => { io.disconnect(); ro.disconnect(); };
    return el;
  },

  // Tipografía cinética: la palabra que se escriba cae en columnas. El cursor cambia la velocidad y la dirección.
  caida(p) {
    const el = nodo(`<section class="pieza caida"><div class="lluvia" aria-hidden="true"></div><div class="mandos"><label class="ayuda"><span>${tx(p.ayuda)}</span><input type="text" maxlength="12" value="${p.palabra}" autocomplete="off" spellcheck="false" enterkeyhint="done"></label></div></section>`);
    const zona = el.querySelector('.lluvia'), campo = el.querySelector('input');
    let cols = [], alto = 0, meta = 1, vel = 1;
    const armar = () => {
      const w = zona.clientWidth, h = zona.clientHeight; if (!w) return;
      const n = w < 620 ? 3 : 5, palabra = (campo.value.trim() || p.palabra).toUpperCase();
      zona.classList.toggle('tilde', /[ÁÉÍÓÚÜÑ]/.test(palabra)); // con tilde, los renglones se separan un poco
      zona.innerHTML = Array.from({ length: n }, () => '<div></div>').join(''); cols = [...zona.children];
      const muestra = nodo('<span class="renglon"></span>'); muestra.textContent = palabra; cols[0].append(muestra);
      estirar(cols[0], h * 0.46); alto = muestra.getBoundingClientRect().height;
      const filas = Math.ceil(h / alto) + 2;
      cols.forEach((c, i) => { c.innerHTML = ''; for (let k = 0; k < filas; k++) c.append(muestra.cloneNode(true)); c.y = (i * alto * 0.37) % alto; });
      if (REDUCIR) pintar(0);
    };
    const pintar = (dt) => {
      vel += (meta - vel) * (1 - Math.exp(-dt * 5));
      cols.forEach((c, i) => { c.y = (((c.y + dt * vel * (i % 2 ? -1 : 1) * (150 + (i * 37) % 90)) % alto) + alto) % alto; c.style.transform = `translateY(${c.y - alto}px)`; });
    };
    zona.addEventListener('pointermove', (e) => { const r = zona.getBoundingClientRect(); meta = ((e.clientX - r.left) / r.width - 0.5) * 7; });
    zona.addEventListener('pointerleave', () => { meta = 1; });
    campo.addEventListener('input', armar); campo.addEventListener('focus', () => campo.select());
    campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') campo.blur(); });
    const ro = new ResizeObserver(armar); ro.observe(zona); document.fonts?.ready.then(armar);
    const parar = REDUCIR ? () => {} : mientrasSeVe(zona, pintar);
    el.apagar = () => { parar(); ro.disconnect(); };
    return el;
  },

  // Espectro: los píxeles se pegan al dedo.
  dedo(p) {
    const el = nodo(`<section class="pieza dedo"><div class="ancho"><canvas role="img" aria-label="${tx(p.linea)}"></canvas></div>
      <div class="mandos">${ayudaDe(p)}<button class="boton" type="button">${T('limpiar')}</button></div></section>`);
    const zona = el.querySelector('.ancho');
    let img, W = 0, H = 0, d = 1, ant = null, demo = 0;
    const base = () => {
      if (!img || !W) return;
      const w = H * img.width / img.height, x0 = Math.round((W - w) / 2);
      if (x0 > 0) {
        L.x.drawImage(img, 0, 0, 1, img.height, 0, 0, x0 + 1, H);
        L.x.drawImage(img, img.width - 1, 0, 1, img.height, x0 + w - 1, 0, x0 + 2, H);
      }
      L.x.drawImage(img, x0, 0, w, H);
    };
    const L = lienzoDe(el, (w, h, dd) => { W = w; H = h; d = dd; base(); });
    cargar(`media/${p.pieza}.webp`).then((i) => { img = i; base(); });
    const azar = (n) => { const s = Math.sin(n * 91.7) * 43758.5; return s - Math.floor(s); };
    // cada renglón recuerda dónde lo tocaron y hasta dónde va; los del centro del dedo llegan más lejos
    let hilos = new Map();
    const pasar = (x0, x1, yc) => {
      const radio = 92 * d, alto = Math.max(2, Math.round(2 * d));
      for (let y = Math.max(0, Math.floor((yc - radio) / alto) * alto); y < Math.min(H, yc + radio); y += alto) {
        const q = Math.abs(y - yc) / radio; if (q >= 1) continue;
        const peso = Math.pow(1 - q * q, 0.8) * (0.66 + 0.34 * azar(Math.floor(y / (alto * 3)))) * (0.9 + 0.1 * azar(y));
        const h = hilos.get(y) || { ini: x0, fin: x0, peso: 0 };
        h.peso = Math.max(h.peso, peso);
        const fin = limitar(h.ini + (x1 - h.ini) * h.peso, 1, W - 2), dir = Math.sign(fin - h.fin);
        const largo = Math.round(Math.abs(fin - h.fin));
        if (largo >= 1) {
          const de = Math.round(h.fin);
          L.x.drawImage(L.c, de, y, 1, alto, dir > 0 ? de : de - largo, y, largo + 1, alto);
          h.fin = de + dir * largo;
        }
        hilos.set(y, h);
      }
    };
    const punto = (e) => { const r = L.c.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    zona.addEventListener('pointerdown', (e) => { ant = punto(e); hilos = new Map(); demo = -1; if (e.pointerType === 'mouse') zona.setPointerCapture(e.pointerId); });
    zona.addEventListener('pointermove', (e) => { if (!ant) return; const q = punto(e); pasar(ant[0], q[0], q[1]); ant = q; });
    for (const s of ['pointerup', 'pointercancel', 'pointerleave']) zona.addEventListener(s, () => { ant = null; });
    el.querySelector('button').addEventListener('click', () => { demo = -1; base(); });
    // una pasada de muestra, para que se entienda qué hace
    const parar = mientrasSeVe(zona, (dt) => {
      if (demo < 0 || !img || REDUCIR) return;
      const antes = demo; demo += dt / 1.5;
      if (demo < 0.35) return;
      const x = (t) => W * 0.5 + H * (-0.14 + 0.62 * Math.pow(limitar((t - 0.35) / 0.65, 0, 1), 0.7));
      pasar(x(antes), x(demo), H * 0.5);
      if (demo >= 1) { demo = -1; hilos = new Map(); }
    });
    el.apagar = () => { parar(); L.soltar(); };
    return el;
  },

  // Doble exposición: al bajar, cada foto se queda un momento encima de la siguiente.
  vagon(p) {
    const fotos = p.galeria.flat();
    const el = nodo(`<section class="pieza vagon" style="--n:${fotos.length}"><div class="escena">${fotos.map((k) => foto(k, { alt: '', ya: true })).join('')}${ayudaDe(p)}</div></section>`);
    if (REDUCIR) { el.classList.add('quieto'); return el; }
    const imgs = [...el.querySelectorAll('img')], escena = el.querySelector('.escena');
    const pintar = () => {
      const r = el.getBoundingClientRect(), largo = r.height - escena.clientHeight;
      const t = limitar(-(r.top - parseFloat(getComputedStyle(escena).top || 0)) / largo, 0, 1) * (imgs.length - 1);
      imgs.forEach((im, i) => { im.style.opacity = limitar(1.42 - Math.abs(t - i) * 1.42, 0, 1); });
    };
    addEventListener('scroll', pintar, { passive: true }); addEventListener('resize', pintar);
    requestAnimationFrame(pintar);
    el.apagar = () => { removeEventListener('scroll', pintar); removeEventListener('resize', pintar); };
    return el;
  },

  // Buena Vista: la misma casa en cinco lugares. Cada tira es un video cuadrado; la abierta se ve completa y las demás, por el centro.
  // El techo punteado de arriba usa la misma línea de las piezas.
  lugares(p) {
    const el = nodo(`<section class="pieza lugares"><svg class="techo" viewBox="0 0 1440 150" preserveAspectRatio="none" aria-hidden="true"><path d="M0 149H96V92L452 28L668 66V84L934 46L1196 80V62L1376 98V149H1440"/></svg>
      <div class="abanico">${p.lugares.map(([k, n], i) => `<button type="button" aria-pressed="${!i}" aria-label="${tx(n)}"><img src="media/poster/${k}.webp" alt="" width="960" height="960" decoding="async"><video data-src="media/video/${k}.mp4" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video><img class="cerrada" src="media/poster/${k}-tira.webp" alt="" width="294" height="950" decoding="async"></button>`).join('')}</div>${ayudaDe(p)}</section>`);
    const abanico = el.querySelector('.abanico'), bs = [...abanico.children], vs = bs.map((b) => b.querySelector('video')), techo = el.querySelector('.techo');
    const angosto = matchMedia('(max-width: 760px)');
    let i = 0, reloj = 0, encima = false, visible = false;
    const rodar = (v) => { if (REDUCIR) return; if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', () => v.classList.add('anda'), { once: true }); } v.play().catch(() => {}); };
    const abrir = (n) => {
      i = n; bs.forEach((b, k) => { b.setAttribute('aria-pressed', k === n); if (k !== n && !angosto.matches) vs[k].pause(); });
      if (visible) rodar(vs[n]);
    };
    // sola va pasando de lugar en lugar, y en Buena Vista se queda más
    const seguir = () => { clearTimeout(reloj); if (visible && !encima && !REDUCIR && !angosto.matches) reloj = setTimeout(() => { abrir((i + 1) % bs.length); seguir(); }, i === bs.length - 1 ? 6500 : 3600); };
    bs.forEach((b, n) => { b.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') abrir(n); }); b.addEventListener('focus', () => abrir(n)); b.addEventListener('click', () => { abrir(n); seguir(); }); });
    abanico.addEventListener('pointerenter', () => { encima = true; clearTimeout(reloj); });
    abanico.addEventListener('pointerleave', () => { encima = false; seguir(); });
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { techo.classList.add('traza'); if (!angosto.matches) rodar(vs[i]); seguir(); } else { clearTimeout(reloj); vs.forEach((v) => v.pause()); } }, { threshold: 0.2 });
    io.observe(abanico);
    // en el celular las cinco van una al lado de la otra: rueda la que se está viendo
    const cada = new IntersectionObserver((es) => es.forEach((e) => { if (!angosto.matches) return; const v = vs[bs.indexOf(e.target)]; if (e.isIntersecting) rodar(v); else v.pause(); }), { threshold: 0.55 });
    bs.forEach((b) => cada.observe(b));
    el.apagar = () => { io.disconnect(); cada.disconnect(); clearTimeout(reloj); };
    return el;
  },

  // La Gran Estrofa: el registro en log contra el color final. El video trae las dos versiones en un solo archivo, así nunca se desfasan.
  revelado() { return comparador('video'); },

  // Once: ocho alumnas en fila, de uniforme. Al pasar por una, su tira se abre y se ve con qué posó.
  // Cada foto dice dónde está la cara, para que la tira cerrada siempre la deje a la vista.
  formacion(p) {
    const im = (k, x, y, clase) => foto(k, { clase }).replace('style="', `style="--r:${(FOTOS[k].w / FOTOS[k].h).toFixed(4)};--x:${x};--y:${y};`).replace('decoding="async"', 'decoding="sync"');
    const el = nodo(`<section class="pieza formacion"><div class="alineada">${p.formacion.map(([a, xa, ya, b, xb, yb, t]) => `<button type="button" data-ver="${b}" style="--ro:${(FOTOS[b].w / FOTOS[b].h).toFixed(4)}" aria-label="${T('ampliar')}: ${tx(p.titulo)}, ${tx(t)}">${im(a, xa, ya, 'una')}${im(b, xb, yb, 'otra')}</button>`).join('')}</div>${ayudaDe(p)}</section>`);
    const bs = [...el.querySelectorAll('button')], abrir = (b) => bs.forEach((x) => x.classList.toggle('abierta', x === b));
    bs.forEach((b) => {
      // se abre cuando el ratón se mueve de verdad, no cuando la fila se corre debajo de un ratón quieto
      b.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch' && !b.classList.contains('abierta')) abrir(b); });
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) abrir(b); });
      // con el dedo, el primer toque abre la tira y el segundo amplía la foto
      b.addEventListener('click', (e) => { if (!b.classList.contains('abierta')) { e.stopPropagation(); abrir(b); } });
    });
    abrir(bs[0]);
    return el;
  }
};

// Sobre mí: una figura hecha con tiras de distintos videos. Al pasar por una tira dice de qué proyecto sale, y al tocarla lo abre.
function cuerpo() {
  const el = nodo(`<div class="figura"><img src="media/poster/cuerpo.webp" alt="${T('altCuerpo')}" width="960" height="1280" loading="lazy" decoding="async">
    ${REDUCIR ? '' : '<video src="media/video/cuerpo.mp4" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>'}<span class="etq dice">${T('cuerpo')}</span>${REDUCIR ? '' : `<button class="etq pausa" type="button">${T('pausar')}</button>`}</div>`);
  const v = el.querySelector('video'), dice = el.querySelector('.dice'), pausa = el.querySelector('.pausa');
  let quieta = false, tira = null, sobre = null;
  // de un punto de la pantalla a la tira y al proyecto que se está viendo en ese momento
  const buscar = (e) => {
    const r = el.getBoundingClientRect(), k = Math.max(r.width / 960, r.height / 1280), corrido = (r.height - 1280 * k) / 2, y = (e.clientY - r.top - corrido) / k;
    const i = Math.max(0, CUERPO.findIndex((z) => y < z[0]));
    let t = (v ? v.currentTime : 0) + 0.01, p = CUERPO[i][1][0][0];
    for (const [id, d] of CUERPO[i][1]) { p = id; if (t < d) break; t -= d; }
    return { i, p, y: (i ? CUERPO[i - 1][0] : 0) * k + corrido };
  };
  const decir = () => {
    if (!sobre) return;
    const b = buscar(sobre), clave = b.i + b.p; if (clave === tira) return; tira = clave;
    dice.textContent = tx(PROYECTOS.find((x) => x.id === b.p).titulo); dice.style.top = `${Math.max(0, b.y)}px`; dice.style.bottom = 'auto';
  };
  el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { sobre = e.target === pausa ? null : e; if (sobre) decir(); } });
  el.addEventListener('pointerleave', () => { sobre = tira = null; dice.textContent = T('cuerpo'); dice.style.top = dice.style.bottom = ''; });
  el.addEventListener('click', (e) => { if (e.target !== pausa) location.hash = buscar(e).p; });
  const reloj = setInterval(decir, 200);
  pausa?.addEventListener('click', () => { quieta = !quieta; if (quieta) v.pause(); else v.play().catch(() => {}); pausa.textContent = T(quieta ? 'seguir' : 'pausar'); });
  const io = new IntersectionObserver(([e]) => { if (!v) return; if (e.isIntersecting && !quieta) v.play().catch(() => {}); else v.pause(); }, { rootMargin: '120px' });
  io.observe(el);
  el.apagar = () => { io.disconnect(); clearInterval(reloj); };
  return el;
}

// Comparador con línea. tipo 'video' usa el concierto; tipo 'foto' usa una foto de obra a color y en duotono.
function comparador(tipo) {
  const el = nodo(`<div class="comparador ${tipo}"><div class="cuadro" role="slider" tabindex="0" aria-label="${T('linea')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">
    ${tipo === 'video'
      ? `<canvas></canvas><video src="media/video/revelado-estrofa.mp4" muted loop playsinline preload="none"></video>`
      : `${foto('obra/02806c')}${foto('obra/02806')}`}
    <i class="corte"></i><span class="etq izq">${T(tipo === 'video' ? 'log' : 'original')}</span><span class="etq der">${T(tipo === 'video' ? 'final' : 'duotono')}</span></div></div>`);
  const cuadro = el.querySelector('.cuadro'), corte = el.querySelector('.corte');
  const video = el.querySelector('video'), lienzo = el.querySelector('canvas');
  let v = 0.5, meta = 0.5, tocado = false, parar = () => {};
  const aplicar = () => {
    corte.style.left = v * 100 + '%';
    cuadro.style.setProperty('--v', v * 100 + '%');
    cuadro.setAttribute('aria-valuenow', Math.round(v * 100));
  };
  const mover = (e) => { const r = cuadro.getBoundingClientRect(); meta = limitar((e.clientX - r.left) / r.width, 0, 1); tocado = true; if (tipo === 'foto' || REDUCIR) { v = meta; aplicar(); } };
  cuadro.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) mover(e); });
  cuadro.addEventListener('pointerdown', mover);
  cuadro.addEventListener('keydown', (e) => {
    const s = { ArrowLeft: -0.05, ArrowRight: 0.05 }[e.key]; if (!s) return;
    e.preventDefault(); tocado = true; meta = v = limitar(meta + s, 0, 1); aplicar();
  });
  if (tipo === 'video') {
    const x = lienzo.getContext('2d'); let poster, A = 1280, B = 720;
    // la imagen y el video se piden cuando el comparador está por aparecer, no al abrir la página
    const cerca = new IntersectionObserver(([e]) => { if (e.isIntersecting) { cerca.disconnect(); cargar('media/poster/revelado-estrofa.webp').then((i) => { poster = i; }); video.preload = 'auto'; } }, { rootMargin: '900px' });
    cerca.observe(cuadro);
    // el lienzo toma la forma del cuadro, para que el corte del video caiga justo debajo de la línea
    const forma = new ResizeObserver(() => { const r = cuadro.getBoundingClientRect(); if (r.width) { A = Math.round(B * r.width / r.height); lienzo.width = A; lienzo.height = B; } });
    forma.observe(cuadro);
    const quieto = mientrasSeVe(cuadro, (dt, t) => {
      // mientras nadie la toque, la línea respira para mostrar que se mueve
      if (!tocado && !REDUCIR) meta = 0.5 + 0.22 * Math.sin(t / 1400);
      v += (meta - v) * (1 - Math.exp(-dt * 12)); aplicar();
      if (video.paused && !REDUCIR) video.play().catch(() => {});
      const f = video.readyState >= 2 ? video : poster; if (!f) return;
      const w = f.videoWidth || f.width, h = (f.videoHeight || f.height) / 2, k = Math.min(w / A, h / B);
      const sw = A * k, sh = B * k, sx = (w - sw) / 2, sy = (h - sh) / 2, c = Math.round(v * A);
      if (c > 0) x.drawImage(f, sx, sy, sw * v, sh, 0, 0, c, B);
      if (c < A) x.drawImage(f, sx + sw * v, h + sy, sw * (1 - v), sh, c, 0, A - c, B);
    });
    parar = () => { quieto(); forma.disconnect(); cerca.disconnect(); };
  }
  aplicar();
  el.apagar = () => { parar(); if (video) { video.pause(); video.removeAttribute('src'); video.load(); } };
  return el;
}
