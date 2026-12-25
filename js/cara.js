// La portada: una cara hecha de tiras.
//
// Cada tira es una ventana sobre un retrato distinto. Todos los retratos están alineados por los ojos,
// así que la cara sigue siendo una cara aunque las ventanas crezcan o cambien de dueño.
// Lo que queda a los lados se estira desde el borde de la cara, igual que en la serie Espectro.

// Dónde se corta la cara, en distancias entre ojos medidas desde la línea de los ojos.
const CORTES = [-0.8, -0.36, 0.22, 0.74, 1.32, 1.95];
// Medidas de las texturas de media/caras, en la misma unidad.
const TEXTURA = { ancho: 6, alto: 6.5, ojos: 2.6 };

const VERTICE = `
attribute vec2 a;
uniform vec2 tam, y;
varying vec2 p;
void main() {
  p = vec2(a.x * tam.x, mix(y.x, y.y, a.y));
  gl_Position = vec4(p.x / tam.x * 2. - 1., 1. - p.y / tam.y * 2., 0., 1.);
}`;

const FRAGMENTO = `
precision highp float;
varying vec2 p;
uniform sampler2D nueva, vieja;
uniform vec4 mapa;   // escala x, centro x, escala y, línea de los ojos
uniform vec4 corte;  // borde izquierdo, borde derecho, desorden, alto de renglón
uniform vec4 paso;   // borde del cambio, ancho del cambio, alcance del estirado, semilla
uniform vec2 luz;    // altura de la luz del escáner, grosor
float azar(float n) { return fract(sin(n * 12.9898 + paso.w * 7.13) * 43758.5453); }
vec3 foto(sampler2D t, float x) {
  return texture2D(t, vec2(.5 + (x - mapa.y) * mapa.x, .4 + (p.y - mapa.w) * mapa.z)).rgb;
}
void main() {
  float r = floor(p.y / corte.w);
  float grueso = floor(r / 5.);
  float a = azar(r), b = azar(grueso + 91.), c = azar(r + 173.), d = azar(grueso + 311.);
  float izq = corte.x - (a * a * a * a * .55 + b * b * b * .45) * corte.z;
  float der = corte.y + (c * c * c * c * .55 + d * d * d * .45) * corte.z;
  float borde = paso.x + (b - .5) * paso.y;
  vec3 color = p.x < borde + paso.y
    ? foto(nueva, clamp(min(p.x, borde), izq, der))
    : foto(vieja, clamp(p.x, izq, der));
  // al entrar, el papel está en blanco y el color sale disparado desde la cara
  float alcance = paso.z * (.72 + .56 * a);
  color = mix(vec3(1.), color, step(abs(p.x - mapa.y), alcance));
  // luz del escáner
  float q = p.y - luz.x;
  color = mix(color, vec3(1.), step(0., q));
  float brillo = exp(-abs(q) / luz.y);
  color = mix(color, vec3(.80, 1., .90), brillo * step(q, 0.) * .85);
  color = mix(color, vec3(1., .30, .42), exp(-abs(q - luz.y * .6) / (luz.y * .35)) * step(0., q) * .9);
  gl_FragColor = vec4(color, 1.);
}`;

class Cara {
  constructor(lamina, { reducir, sinEntrada }) {
    this.lamina = lamina;
    this.lienzo = lamina.querySelector('canvas');
    this.lista = lamina.querySelector('.tiras');
    this.reducir = reducir;
    this.tiras = [];
    this.texturas = new Map();
    this.abierta = -1;
    this.raton = 0;
    this.ratonSuave = 0;
    this.rodado = 0;
    this.visible = true;
    this.inicio = null;
    this.entrada = reducir || sinEntrada ? 1 : 0;
    this.gl = this.lienzo.getContext('webgl2', { antialias: false, alpha: false }) ||
              this.lienzo.getContext('webgl', { antialias: false, alpha: false });
    if (this.gl) this.preparar();
    this.medir();
    this.escuchar();
  }

  // ---------- WebGL ----------
  preparar() {
    const gl = this.gl;
    const compilar = (tipo, codigo) => {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, codigo); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VERTICE));
    gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, FRAGMENTO));
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    this.u = {};
    for (const n of ['tam', 'y', 'nueva', 'vieja', 'mapa', 'corte', 'paso', 'luz']) this.u[n] = gl.getUniformLocation(prog, n);
    gl.uniform1i(this.u.nueva, 0); gl.uniform1i(this.u.vieja, 1);
    gl.clearColor(1, 1, 1, 1);
    this.lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.gl = null; this.respaldo(); });
  }

  async textura(cara, tam) {
    const clave = `${cara}-${tam}`;
    if (this.texturas.has(clave)) { const t = this.texturas.get(clave); this.texturas.delete(clave); this.texturas.set(clave, t); return t; }
    const img = new Image();
    img.src = `media/caras/${clave}.webp`;
    await img.decode();
    const gl = this.gl;
    if (!gl) return null;
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (gl.generateMipmap && typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) {
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    this.texturas.set(clave, t);
    // las nítidas pesan: solo se guardan las que están en pantalla, y hasta catorce de las livianas
    for (const [c, tex] of this.texturas) {
      if (tex === t || this.tiras.some((s) => s.tex === tex || s.vieja === tex)) continue;
      if (c.endsWith('-s') && this.texturas.size <= 14) continue;
      gl.deleteTexture(tex); this.texturas.delete(c);
    }
    return t;
  }

  // ---------- medidas ----------
  medir() {
    const { width: W, height: H } = this.lamina.getBoundingClientRect();
    if (!W || !H) return;
    this.W = W; this.H = H;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.I = Math.min(W * 0.42, H * 0.3);
    this.cx = W / 2;
    this.ojos = Math.min(H * 0.42, this.I * 1.62);
    this.lienzo.width = Math.round(W * this.dpr);
    this.lienzo.height = Math.round(H * this.dpr);
    const base = [0];
    for (const c of CORTES) {
      const y = this.ojos + c * this.I;
      if (y - base[base.length - 1] > 40 && H - y > 72) base.push(y);
    }
    base.push(H);
    this.base = base;
    this.limites = [...base];
    this.ajustarTiras(base.length - 1);
    this.pedir();
  }

  ajustarTiras(n) {
    while (this.tiras.length > n) this.tiras.pop().enlace.remove();
    while (this.tiras.length < n) {
      const i = this.tiras.length;
      const enlace = document.createElement('a');
      enlace.className = 'tira';
      enlace.innerHTML = '<span class="etq"></span>';
      enlace.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') this.abrir(i); });
      enlace.addEventListener('focus', () => { if (enlace.matches(':focus-visible')) this.abrir(i); });
      enlace.addEventListener('blur', () => this.abrir(-1));
      this.lista.append(enlace);
      this.tiras.push({ enlace, cara: null, tex: null, vieja: null, paso: 1, abre: 0, semilla: Math.random() * 50, lado: i % 2 ? 1 : -1 });
      this.poner(i, (this.armada && this.elegir(i)) || CARA_INICIAL[i], true);
    }
    this.armada = true;
  }

  // ---------- cambios de cara ----------
  proyecto(cara) { return CARAS.find((c) => c[0] === cara)[1]; }

  elegir(i) {
    const usados = new Set(this.tiras.filter((s, k) => k !== i && s.cara).map((s) => this.proyecto(s.cara)));
    const libres = CARAS.filter((c) => c[2].includes(i) && !usados.has(c[1]) && c[0] !== this.tiras[i].cara);
    return libres.length ? libres[Math.floor(Math.random() * libres.length)][0] : null;
  }

  async poner(i, cara, deUna) {
    const s = this.tiras[i];
    if (!s || !cara) return;
    s.cara = cara;
    this.nombrar(s);
    if (!this.gl) return this.respaldo();
    // primero la versión liviana, para que la cara aparezca rápido; la nítida entra encima cuando llega
    const tex = await this.textura(cara, 's').catch(() => null);
    if (!tex || s.cara !== cara) return;
    s.vieja = s.tex || tex;
    s.tex = tex;
    s.paso = deUna || this.reducir ? 1 : 0;
    this.pedir();
    if (this.I * this.dpr < 185) return;
    const fina = await this.textura(cara, 'l').catch(() => null);
    if (!fina || s.tex !== tex) return;
    if (s.vieja === tex) s.vieja = fina;
    s.tex = fina;
    this.pedir();
  }

  nombrar(s) {
    const p = PROYECTOS.find((x) => x.id === this.proyecto(s.cara));
    s.enlace.href = '#' + p.id;
    s.enlace.querySelector('.etq').textContent = tx(p.corto || p.titulo);
  }

  nombres() { this.tiras.forEach((s) => s.cara && this.nombrar(s)); }

  barajar() {
    this.tiras.forEach((s, i) => setTimeout(() => this.poner(i, this.elegir(i)), this.reducir ? 0 : i * 70));
    this.tregua = performance.now() + 5000;
  }

  abrir(i) {
    if (this.abierta === i) return;
    this.abierta = i;
    this.tiras.forEach((s, k) => s.enlace.classList.toggle('abierta', k === i));
    this.pedir();
  }

  // ---------- eventos ----------
  escuchar() {
    this.lamina.addEventListener('pointerleave', () => { this.abrir(-1); this.raton = 0; this.pedir(); });
    this.lamina.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' || this.reducir) return;
      this.raton = (e.clientX - this.cx) / this.W; this.pedir();
    });
    new ResizeObserver(() => this.medir()).observe(this.lamina);
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.pedir(); }).observe(this.lamina);
    if (!this.reducir) {
      addEventListener('scroll', () => { if (this.visible) { this.rodado = scrollY; this.pedir(); } }, { passive: true });
      setInterval(() => {
        const ahora = performance.now();
        if (!this.visible || document.hidden || this.abierta >= 0 || this.entrada < 1 || ahora < (this.tregua || 0) || this.rodado > 60) return;
        const i = Math.floor(Math.random() * this.tiras.length);
        this.poner(i, this.elegir(i));
      }, 3200);
    }
  }

  // ---------- dibujo ----------
  pedir() { if (!this.turno) this.turno = requestAnimationFrame((t) => { this.turno = 0; this.cuadro(t); }); }

  cuadro(t) {
    if (!this.W) return;
    const dt = Math.min(0.05, (t - (this.antes || t)) / 1000 || 0.016);
    this.antes = t;
    this.nacio ??= t;
    const listas = this.tiras.every((s) => s.tex) || !this.gl || t - this.nacio > 5000;
    let vivo = false;

    // entrada: la luz baja una sola vez y va soltando el color de cada tira
    if (this.entrada < 1) {
      if (listas) { this.inicio ??= t; this.entrada = Math.min(1, (t - this.inicio) / 2300); }
      vivo = true;
    }
    const seg = this.entrada * 2.3;
    const luzY = this.entrada === 1 ? this.H * 3 : this.H * (-0.04 + 1.12 * Math.min(1, seg / 1.45));

    // ventanas
    const n = this.tiras.length, meta = [...this.base];
    if (this.abierta >= 0 && this.abierta < n) {
      const i = this.abierta, alto = this.base[i + 1] - this.base[i];
      const nuevo = Math.max(alto * 1.6, this.H * 0.46), k = (this.H - nuevo) / (this.H - alto);
      for (let j = 0; j <= i; j++) meta[j] = this.base[j] * k;
      for (let j = i + 1; j <= n; j++) meta[j] = this.H - (this.H - this.base[j]) * k;
    }
    const f = this.reducir ? 1 : 1 - Math.exp(-dt * 10);
    for (let j = 0; j <= n; j++) {
      const d = meta[j] - this.limites[j];
      if (Math.abs(d) > 0.2) { this.limites[j] += d * f; vivo = true; } else this.limites[j] = meta[j];
    }
    const dr = this.raton - this.ratonSuave;
    if (Math.abs(dr) > 0.001) { this.ratonSuave += dr * f; vivo = true; }

    this.tiras.forEach((s, i) => {
      const a = (i === this.abierta ? 1 : 0) - s.abre;
      if (Math.abs(a) > 0.002) { s.abre += a * f; vivo = true; } else s.abre = i === this.abierta ? 1 : 0;
      if (s.paso < 1) { s.paso = Math.min(1, s.paso + dt / 0.85); vivo = true; } else s.vieja = null;
      const y0 = this.limites[i], y1 = this.limites[i + 1];
      s.enlace.style.transform = `translateY(${y0.toFixed(1)}px)`;
      s.enlace.style.height = (y1 - y0).toFixed(1) + 'px';
      if (!this.gl && s.img) s.img.style.top = `${this.ojos - TEXTURA.ojos * this.I - y0}px`;
    });

    if (this.gl) this.pintar(seg, luzY);
    if (vivo && this.visible) this.pedir();
  }

  pintar(seg, luzY) {
    const gl = this.gl, d = this.dpr, { W, H, I, cx, ojos, u } = this;
    gl.viewport(0, 0, this.lienzo.width, this.lienzo.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.tam, W * d, H * d);
    gl.uniform2f(u.luz, luzY * d, 14 * d);
    this.tiras.forEach((s, i) => {
      if (!s.tex) return;
      const y0 = this.limites[i], y1 = this.limites[i + 1], medio = (this.base[i] + this.base[i + 1]) / 2 / H;
      // al bajar la página la cara se desarma; con el cursor las tiras quedan apenas sueltas
      const corre = s.lado * (this.rodado * (0.28 + (i % 3) * 0.16)) + this.ratonSuave * s.lado * (6 + i * 2.5) * (1 - s.abre);
      const c = cx + corre, ab = s.abre;
      const izq = c - I * 1.24 - ab * (W + I), der = c + I * 1.24 + ab * (W + I);
      const e = s.paso < 0.5 ? 2 * s.paso * s.paso : 1 - Math.pow(-2 * s.paso + 2, 2) / 2;
      const ancho = s.paso < 1 ? I * 1.1 * Math.sin(Math.PI * Math.min(1, s.paso * 1.02)) + 2 : 0;
      const borde = s.paso < 1 ? -I * 1.2 + e * (W + I * 2.4) : W * 4;
      const q = Math.max(0, Math.min(1, (seg - medio * 1.38) / 0.85));
      const alcance = this.entrada === 1 ? W * 4 : (I * 1.24 * Math.min(1, q * 6) + (1 - Math.pow(1 - q, 3)) * W);
      gl.uniform2f(u.y, y0 * d, y1 * d);
      gl.uniform4f(u.mapa, 1 / (TEXTURA.ancho * I * d), c * d, 1 / (TEXTURA.alto * I * d), ojos * d);
      gl.uniform4f(u.corte, izq * d, der * d, I * 0.55 * d, 2 * d);
      gl.uniform4f(u.paso, borde * d, ancho * d, alcance * d, s.semilla);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.tex);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, s.vieja || s.tex);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
  }

  // Sin WebGL: las mismas ventanas con imágenes normales.
  respaldo() {
    this.lamina.classList.add('sin-gl');
    this.entrada = 1;
    for (const s of this.tiras) {
      if (!s.cara) continue;
      if (!s.img) { s.img = new Image(); s.img.alt = ''; s.enlace.prepend(s.img); }
      s.img.src = `media/caras/${s.cara}-s.webp`;
      s.img.style.width = `${TEXTURA.ancho * this.I}px`;
      s.img.style.left = `${this.cx - TEXTURA.ancho / 2 * this.I}px`;
    }
    this.pedir();
  }
}
