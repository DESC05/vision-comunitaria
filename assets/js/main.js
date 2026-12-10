// Sitio: lupa en la portada, colección que cambia con el scroll, anatomía que se acerca a cada pieza,
// comparador de tratamientos de lunas, tipos de lunas, menú y navegación por capítulos.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const gsap = window.gsap;
const ST = window.ScrollTrigger;
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const movil = matchMedia('(max-width: 860px)');
const limitar = (v, a, b) => Math.min(b, Math.max(a, v));

// ---------- Portada: la lupa enfoca la foto borrosa ----------
const heroFoto = $('#heroFoto');
const lupa = $('.lupa');
const lupaIn = $('.lupa-in');
const REPOSO = { x: 0.5, y: 0.309 }; // centro de los lentes en la foto
const ZOOM = 1.6;
const L = { x: REPOSO.x, y: REPOSO.y, tx: REPOSO.x, ty: REPOSO.y, s: reducido || !gsap ? 1 : 0, sc: 1, W: 0, H: 0, D: 0, ultimo: '' };
const medirLupa = () => {
  L.W = heroFoto.clientWidth; L.H = heroFoto.clientHeight;
  L.D = Math.round(limitar(L.W * 0.44, 120, 250));
  lupa.style.setProperty('--d', `${L.D}px`);
  lupaIn.style.width = `${L.W}px`;
  lupaIn.style.height = `${L.H}px`;
  L.ultimo = '';
};
const pintarLupa = () => {
  const cx = L.x * L.W, cy = L.y * L.H, r = L.D / 2;
  const t = `translate3d(${(cx - r).toFixed(1)}px, ${(cy - r).toFixed(1)}px, 0) scale(${(L.s * L.sc).toFixed(3)})`;
  if (t === L.ultimo) return;
  L.ultimo = t;
  lupa.style.transform = t;
  lupaIn.style.transform = `translate3d(${(r - ZOOM * cx).toFixed(1)}px, ${(r - ZOOM * cy).toFixed(1)}px, 0) scale(${ZOOM})`;
};
medirLupa();
pintarLupa();
new ResizeObserver(() => { medirLupa(); pintarLupa(); }).observe(heroFoto);
if (!reducido) {
  const apuntar = (e) => {
    const r = heroFoto.getBoundingClientRect();
    L.tx = limitar((e.clientX - r.left) / r.width, 0.08, 0.92);
    L.ty = limitar((e.clientY - r.top) / r.height, 0.06, 0.94);
  };
  heroFoto.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') apuntar(e); });
  heroFoto.addEventListener('pointerdown', apuntar); // en pantalla táctil, un toque mueve la lupa
  heroFoto.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { L.tx = REPOSO.x; L.ty = REPOSO.y; } });
}

// ---------- Fotos con marco: telón al entrar ----------
const marcos = $$('.marco-foto');

// ---------- Colección ----------
const MARCOS = [
  { nombre: 'Redondo', frase: 'Un diseño clásico de líneas suaves que aporta un aire intelectual.', material: 'Acetato negro', cara: 'Caras cuadradas y de corazón' },
  { nombre: 'Cat-eye', frase: 'Esquinas elevadas que realzan la mirada con elegancia.', material: 'Acetato fucsia', cara: 'Caras redondas, cuadradas y ovaladas' },
  { nombre: 'Rectangular', frase: 'Líneas definidas para un estilo sobrio y profesional.', material: 'Acetato negro grueso', cara: 'Caras redondas y ovaladas' },
  { nombre: 'Browline', frase: 'Ceja marcada en la parte superior y metal fino en la inferior: un clásico atemporal.', material: 'Acetato y metal', cara: 'Caras redondas y ovaladas' },
  { nombre: 'Geométrico', frase: 'Formas de varios lados para un estilo moderno y con carácter.', material: 'Acetato celeste', cara: 'Caras ovaladas y de corazón' },
  { nombre: 'Transparente', frase: 'Montura cristalina, ligera y discreta, que combina con todo.', material: 'Acetato cristal', cara: 'Todo tipo de rostro' },
];
const tabsM = $$('.col-lista [role="tab"]');
const fotosM = $$('.col-foto');
let marco = 0;
let colST = null; // en escritorio el scroll manda; en celular, los botones
let capa = 10;
const pintarMarco = (i) => {
  const m = MARCOS[i];
  tabsM.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
  $('#colPanel').setAttribute('aria-labelledby', tabsM[i].id);
  $('#colCuenta').textContent = String(i + 1).padStart(2, '0');
  $('#colNombre').textContent = m.nombre;
  $('#colFrase').textContent = m.frase;
  $('#colMaterial').textContent = m.material;
  $('#colCara').textContent = m.cara;
};
const mostrarFoto = (i) => { // celular: el arco sube y descubre la foto nueva
  const el = fotosM[i];
  const dentro = $('.col-foto-in', el);
  if (!gsap || reducido) {
    fotosM.forEach((f, j) => { f.style.transform = `translateY(${j === i ? -23.08 : 100}%)`; });
    return;
  }
  gsap.set(el, { zIndex: ++capa });
  gsap.fromTo(el, { y: 0, yPercent: 100 }, { yPercent: -23.08, duration: 0.95, ease: 'power3.inOut', overwrite: true,
    onComplete: () => fotosM.forEach((f) => f !== el && gsap.set(f, { y: 0, yPercent: 100 })) });
  gsap.fromTo(dentro, { y: 0, yPercent: -128, scale: 1.15 }, { yPercent: 0, scale: 1, duration: 0.95, ease: 'power3.inOut', overwrite: true });
};
const elegirMarco = (i, foco) => {
  i = (i + MARCOS.length) % MARCOS.length;
  if (foco) tabsM[i].focus();
  if (colST) { // escritorio: se lleva el scroll al estilo elegido y la foto llega sola
    const y = colST.start + (colST.end - colST.start) * (i / (MARCOS.length - 1));
    if (lenis) lenis.scrollTo(y, { duration: 1.2 });
    else scrollTo({ top: y, behavior: 'auto' });
    return;
  }
  if (i === marco) return;
  marco = i;
  pintarMarco(i);
  mostrarFoto(i);
  if (gsap && !reducido) gsap.fromTo('.col-info > *', { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.04, ease: 'power2.out', overwrite: true });
};
tabsM.forEach((t, i) => {
  t.addEventListener('click', () => elegirMarco(i));
  t.addEventListener('keydown', (e) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); elegirMarco(marco + d, true); }
  });
});
$('#colPrev').addEventListener('click', () => elegirMarco(marco - 1));
$('#colNext').addEventListener('click', () => elegirMarco(marco + 1));
// deslizar la foto con el dedo
let toqueX = null;
$('#colFotos').addEventListener('pointerdown', (e) => { toqueX = e.clientX; });
$('#colFotos').addEventListener('pointerup', (e) => {
  if (toqueX === null) return;
  const dx = e.clientX - toqueX;
  toqueX = null;
  if (Math.abs(dx) > 40) elegirMarco(marco + (dx < 0 ? 1 : -1));
});
pintarMarco(0);

// ---------- Anatomía: puntos sobre la foto ----------
const lienzo = $('#lienzo');
const puntos = $$('.punto');
const partesLi = $$('#partes li');
const PARTES = puntos.map((p) => ({ x: parseFloat(p.style.left) / 100, y: parseFloat(p.style.top) / 100 }));
const ZOOM_PIEZA = [1.9, 2.3, 2.4, 2.6, 2.3, 2.2];
puntos.forEach((p, i) => { if (PARTES[i].x > 0.6) p.classList.add('izq'); });
let pieza = -2;
const marcarPieza = (k) => { // k: -1 vista general
  if (k === pieza) return;
  pieza = k;
  puntos.forEach((p, i) => p.classList.toggle('activa', i === k));
  partesLi.forEach((li, i) => li.classList.toggle('activa', i === Math.max(0, k)));
};
marcarPieza(-1);

// ---------- Tecnologías: comparador sin / con ----------
const visor = $('#visor');
const pares = $$('.par');
const divisor = $('#divisor');
const NOMBRE_TEC = { ar: 'antirreflejo', azul: 'filtro de luz azul', foto: 'luna fotocromática', pol: 'luna polarizada' };
const C = { x: 0.5, luna: 'ar', manual: false };
const pintarCorte = () => {
  const x = limitar(C.x, 0, 1);
  pares.forEach((p) => {
    $('.par-con', p).style.transform = `translate3d(${(x * 100).toFixed(2)}%, 0, 0)`;
    $('.par-con-in', p).style.transform = `translate3d(${(-x * 100).toFixed(2)}%, 0, 0)`;
  });
  divisor.style.transform = `translate3d(${(x * visor.clientWidth).toFixed(1)}px, 0, 0)`;
  const pct = Math.round((1 - x) * 100);
  divisor.setAttribute('aria-valuenow', pct);
  divisor.setAttribute('aria-valuetext', `${pct} % de la foto con ${NOMBRE_TEC[C.luna]}`);
};
const verLuna = (luna) => {
  if (luna === C.luna && pares.some((p) => p.classList.contains('activo'))) return false;
  C.luna = luna;
  C.manual = false;
  pares.forEach((p) => p.classList.toggle('activo', p.dataset.luna === luna));
  return true;
};
verLuna('ar');
pintarCorte();
new ResizeObserver(pintarCorte).observe(visor);
let barrido = null;
const barrer = () => { // al cambiar de tratamiento la línea recorre la foto y se queda al medio
  barrido?.kill();
  if (!gsap || reducido) { C.x = 0.5; pintarCorte(); return; }
  barrido = gsap.fromTo(C, { x: 0.96 }, { x: 0.5, duration: 1.1, ease: 'power3.inOut', onUpdate: pintarCorte });
};
let arrastrando = false;
const xDe = (e) => { const r = visor.getBoundingClientRect(); return (e.clientX - r.left) / r.width; };
visor.addEventListener('pointerdown', (e) => {
  arrastrando = true; C.manual = true; barrido?.kill();
  visor.setPointerCapture(e.pointerId);
  C.x = limitar(xDe(e), 0.02, 0.98); pintarCorte();
});
visor.addEventListener('pointermove', (e) => { if (arrastrando) { C.x = limitar(xDe(e), 0.02, 0.98); pintarCorte(); } });
const soltarCorte = () => { arrastrando = false; };
visor.addEventListener('pointerup', soltarCorte);
visor.addEventListener('pointercancel', soltarCorte);
divisor.addEventListener('keydown', (e) => {
  const d = { ArrowLeft: -0.05, ArrowRight: 0.05, Home: -1, End: 1 }[e.key];
  if (d === undefined) return;
  e.preventDefault(); C.manual = true; barrido?.kill();
  C.x = limitar(C.x + d, 0.02, 0.98); pintarCorte();
});

// Pestañas de tecnologías (celular)
const tabsL = $$('.tec-tabs [role="tab"]');
const elegirTec = (tab, foco) => {
  const luna = tab.dataset.luna;
  tabsL.forEach((t) => { const s = t === tab; t.setAttribute('aria-selected', s); t.tabIndex = s ? 0 : -1; });
  $$('.tec').forEach((a) => a.classList.toggle('activa', a.id === `tec-${luna}`));
  if (foco) tab.focus();
  if (verLuna(luna)) barrer();
};
tabsL.forEach((t, i) => {
  t.addEventListener('click', () => elegirTec(t));
  t.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) elegirTec(tabsL[(i + d + tabsL.length) % tabsL.length], true);
  });
});

// ---------- Tipos de lunas ----------
const TIPOS = {
  mono: { txt: 'Una sola graduación en toda la luna. Corrige una distancia: lejos o cerca.', zonas: ['lejos'], ideal: 'Miopía, hipermetropía, astigmatismo o lentes de lectura.' },
  bi: { txt: 'Dos zonas separadas por una línea visible: la superior para lejos y un segmento inferior para cerca.', zonas: ['lejos', 'cerca'], ideal: 'Quienes necesitan ver de lejos y de cerca con un cambio directo.' },
  pro: { txt: 'Transición gradual de lejos a cerca, sin líneas visibles, con una zona intermedia para la computadora. Requiere unos días de adaptación.', zonas: ['lejos', 'inter', 'cerca'], ideal: 'La presbicia (vista cansada): todas las distancias en una sola luna.' },
  ocu: { txt: 'Diseñada para el trabajo: zona amplia para la pantalla y zona inferior para lectura. No apta para conducir.', zonas: ['inter', 'cerca'], ideal: 'Oficina, uso de computadora y lectura prolongada.' },
};
const tabsT = $$('.tabs [role="tab"]');
const elegirTipo = (tab, foco) => {
  tabsT.forEach((t) => { const s = t === tab; t.setAttribute('aria-selected', s); t.tabIndex = s ? 0 : -1; });
  if (foco) tab.focus();
  const d = TIPOS[tab.dataset.tipo];
  $('#tipoPanel').setAttribute('aria-labelledby', tab.id);
  $('#tipoTxt').textContent = d.txt;
  $('#tipoIdeal').textContent = d.ideal;
  $$('#tipoZonas li').forEach((li) => {
    const si = d.zonas.includes(li.dataset.z);
    li.classList.toggle('si', si);
    li.classList.toggle('no', !si);
    $('.zona-e', li).textContent = si ? 'Nítido' : '—';
  });
};
tabsT.forEach((t, i) => {
  t.addEventListener('click', () => elegirTipo(t));
  t.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) elegirTipo(tabsT[(i + d + tabsT.length) % tabsT.length], true);
  });
});
elegirTipo(tabsT[0]);

// ---------- Menú ----------
const menu = $('#menu');
const menuBtn = $('#menuBtn');
const abrirMenu = (abrir) => {
  menu.hidden = !abrir;
  menuBtn.setAttribute('aria-expanded', abrir);
  document.body.classList.toggle('menu-abierto', abrir);
  if (abrir) $('a', menu).focus();
};
menuBtn.addEventListener('click', () => abrirMenu(menu.hidden));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { abrirMenu(false); menuBtn.focus(); } });

// ---------- Scroll ----------
let lenis = null;
const irA = (hash) => {
  const destino = $(hash);
  if (!destino) return;
  if (lenis) lenis.scrollTo(destino, { duration: 1.4 });
  else destino.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth' });
};
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.getAttribute('href') === '#') return;
  e.preventDefault();
  if (!menu.hidden) abrirMenu(false);
  irA(a.getAttribute('href'));
});

const capitulos = $$('.capitulos a');
const activar = (sec) => {
  document.body.dataset.tono = sec.id === 'contacto' ? 'oscuro' : 'claro';
  capitulos.forEach((a) => a.setAttribute('aria-current', a.dataset.cap === sec.id));
};

const iniciar = () => {
  if (!gsap || !ST) {
    marcos.forEach((m) => m.classList.add('visto'));
    return;
  }
  gsap.registerPlugin(ST);
  if (!reducido && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.09 });
    lenis.on('scroll', ST.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('[data-sec]').forEach((sec) => ST.create({
    trigger: sec, start: 'top 55%', end: 'bottom 55%',
    onToggle: (s) => s.isActive && activar(sec),
  }));

  // Fotos con marco: el telón se abre al llegar
  marcos.forEach((m) => ST.create({ trigger: m, start: 'top 85%', once: true, onEnter: () => m.classList.add('visto') }));

  if (!reducido) {
    // la lupa sigue al cursor con un poco de retraso
    gsap.ticker.add(() => {
      L.x += (L.tx - L.x) * 0.14;
      L.y += (L.ty - L.y) * 0.14;
      pintarLupa();
    });
    // al bajar, toda la foto termina de enfocarse y la lupa se retira
    gsap.timeline({ scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom 30%', scrub: 0.6 } })
      .to('.hero-nitida', { opacity: 1, ease: 'none' }, 0)
      .fromTo(L, { sc: 1 }, { sc: 0, ease: 'power1.in', onUpdate: pintarLupa }, 0);
    // las fotos con marco avanzan un poco más lento que la página
    marcos.forEach((m) => gsap.fromTo($('.marco-in', m), { yPercent: -6 }, {
      yPercent: 6, ease: 'none', scrollTrigger: { trigger: m, start: 'top bottom', end: 'bottom top', scrub: true },
    }));
  }

  const mm = gsap.matchMedia();
  // Colección en escritorio: fija, y el scroll pasa de un estilo al siguiente
  mm.add('(min-width: 861px)', () => {
    if (reducido) { colST = ST.create({ trigger: '#marcos', start: 'top top', end: 'bottom bottom', onUpdate: (s) => mostrarFija(Math.round(s.progress * 5)) }); return () => { colST = null; }; }
    gsap.set(fotosM, { y: 0, yPercent: (i) => (i ? 100 : -23.08) });
    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut', duration: 0.6 },
      onUpdate() {
        const k = limitar(Math.round(this.time()), 0, 5);
        if (k !== marco) { marco = k; pintarMarco(k); }
      },
    });
    fotosM.forEach((f, i) => {
      if (!i) return;
      const t = i - 1 + 0.2;
      tl.fromTo(f, { yPercent: 100 }, { yPercent: -23.08 }, t)
        .fromTo($('.col-foto-in', f), { yPercent: -128, scale: 1.15 }, { yPercent: 0, scale: 1 }, t)
        .to($('.col-foto-in', fotosM[i - 1]), { scale: 1.06, yPercent: -8 }, t);
    });
    tl.to({}, { duration: 0.2 }, 4.8);
    colST = ST.create({ trigger: '#marcos', start: 'top top', end: 'bottom bottom', scrub: 0.5, animation: tl });
    return () => { colST = null; };
  });
  mm.add('(max-width: 860px)', () => {
    gsap.set(fotosM, { y: 0, zIndex: 'auto', yPercent: (i) => (i === marco ? -23.08 : 100) });
    gsap.set($$('.col-foto-in'), { y: 0, yPercent: 0, scale: 1 });
  });

  // Anatomía: la foto se acerca a cada pieza y vuelve a la vista general
  if (!reducido) {
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
    const mitades = [];
    tl.set(lienzo, { transformOrigin: '0 0', xPercent: 0, yPercent: 0, scale: 1 }).to({}, { duration: 0.5 });
    PARTES.forEach((p, i) => {
      const s = ZOOM_PIEZA[i];
      mitades.push(tl.duration() + 0.5);
      tl.to(lienzo, {
        scale: s, duration: 1,
        xPercent: limitar(50 - s * p.x * 100, 100 - 100 * s, 0),
        yPercent: limitar(50 - s * p.y * 100, 100 - 100 * s, 0),
      }).to({}, { duration: 0.7 });
    });
    mitades.push(tl.duration() + 0.5);
    tl.to(lienzo, { scale: 1, xPercent: 0, yPercent: 0, duration: 1 }).to({}, { duration: 0.4 });
    tl.eventCallback('onUpdate', () => {
      lienzo.style.setProperty('--inv', (1 / gsap.getProperty(lienzo, 'scale')).toFixed(3));
      const t = tl.time();
      let k = -1;
      mitades.forEach((m, i) => { if (t >= m) k = i < PARTES.length ? i : -1; });
      marcarPieza(k);
    });
    ST.create({ trigger: '#piezas', start: 'top top', end: 'bottom bottom', scrub: 0.8, animation: tl });
  } else {
    partesLi.forEach((li) => li.classList.add('activa'));
  }

  // Tecnologías en escritorio: el tratamiento cambia al pasar por cada texto y la línea avanza con el scroll
  mm.add('(min-width: 861px)', () => {
    $$('.lunas-cab, .tec').forEach((el) => {
      const luna = el.dataset.luna || 'ar';
      ST.create({
        trigger: el, start: 'top 60%', end: 'bottom 40%',
        onToggle: (s) => { if (s.isActive && verLuna(luna)) { C.x = 0.5; pintarCorte(); } },
        onUpdate: (s) => {
          if (!el.dataset.luna || C.manual || reducido || C.luna !== luna) return;
          C.x = 0.92 - 0.84 * s.progress;
          pintarCorte();
        },
      });
    });
  });

  if (!reducido) revelar();
  ST.refresh();
};

// Colección con movimiento reducido: la foto cambia sin animación
function mostrarFija(k) {
  if (k === marco) return;
  marco = k;
  pintarMarco(k);
  fotosM.forEach((f, j) => { f.style.transform = `translateY(${j === k ? -23.08 : 100}%)`; });
}

// Títulos que suben palabra por palabra, como detrás de una máscara
function revelar() {
  $$('[data-split]').forEach((h) => {
    const palabras = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = palabras.map((p) => `<span class="w" aria-hidden="true"><span>${p}</span></span>`).join(' ');
    gsap.from($$('.w > span', h), {
      yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.035,
      scrollTrigger: { trigger: h, start: 'top 85%', once: true },
    });
  });
  // en celular las fichas de tecnologías se muestran con pestañas: sin animación de entrada
  $$(`.texto, ${movil.matches ? '' : '.tec p, '}.divisiones li, .tipo-panel, .boton, .datos`).forEach((el) => {
    gsap.from(el, { y: 24, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from('.hero-logo > *', { y: 26, opacity: 0, duration: 1.3, stagger: 0.09 }, 0.15)
    .from('.hero-foto', { y: 40, opacity: 0, duration: 1.4 }, 0.1)
    .to(L, { s: 1, duration: 1.1, ease: 'back.out(1.6)', onUpdate: pintarLupa }, 0.75)
    .from('.barra, .desliza, .capitulos, .hero-pista', { opacity: 0, duration: 1 }, 0.5);
}

activar($('#inicio'));
if (window.vcListo) iniciar();
else document.addEventListener('vc:listo', iniciar, { once: true });
