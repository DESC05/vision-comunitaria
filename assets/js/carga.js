// Carga de Óptica Visión Comunitaria: un foróptero gradúa la vista de −3.00 a 0.00,
// el logo pasa de borroso a nítido y la pantalla parpadea para abrir el sitio.
// Se muestra una vez por sesión; al terminar marca window.vcListo y lanza «vc:listo».
(() => {
  const $ = (s) => document.querySelector(s);
  const carga = $('#carga');
  const sitio = $('#sitio');
  const parpados = document.querySelectorAll('.parpado');

  const listo = () => {
    document.body.classList.remove('cargando');
    sitio.inert = false;
    try { sessionStorage.setItem('vc-carga', '1'); } catch (e) { /* modo privado: se repite, no pasa nada */ }
    window.vcListo = true;
    document.dispatchEvent(new Event('vc:listo'));
  };

  let vista = false;
  try { vista = sessionStorage.getItem('vc-carga') === '1'; } catch (e) {}
  if (vista) {
    carga.remove();
    parpados.forEach((p) => p.remove());
    listo();
    return;
  }

  document.body.classList.add('cargando');
  sitio.inert = true;

  const estado = $('#estado');
  const valor = $('#valor');
  const carril = $('#carril');
  const cristales = [...document.querySelectorAll('.cristal')];

  // Capas del logo con desenfoque fijo (en cqi); se cruzan solo con opacity.
  const BLUR = [3.2, 1.5, 0.6, 0];
  const molde = $('#logo').content.firstElementChild;
  const capas = BLUR.map((b, i) => {
    const capa = molde.cloneNode(true);
    capa.style.setProperty('--b', b);
    capa.style.opacity = i ? 0 : 1;
    $('#capas').append(capa);
    return capa;
  });
  const pupila = capas[3].querySelector('.pupila');

  const cargada = Promise.all([
    document.fonts ? document.fonts.ready : null,
    // «load» incluye las fotos de la portada (son las únicas sin carga diferida); como mucho se esperan 8 s
    new Promise((r) => {
      if (document.readyState === 'complete') r();
      else addEventListener('load', r, { once: true });
      setTimeout(r, 8000);
    }),
  ]);

  const fmt = (v) => (v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
  const pintar = (v) => {
    v = Math.round(v * 4) / 4; // el foróptero salta de 0.25 en 0.25
    valor.textContent = fmt(v);
    carril.style.transform = `translateX(${((v + 3) / 3) * 100}%)`;
  };

  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducido || !window.gsap) {
    capas.forEach((c, i) => (c.style.opacity = i === 3 ? 1 : 0));
    pintar(0);
    carga.classList.add('quieta');
    cargada.then(() => {
      estado.textContent = 'Bienvenido';
      setTimeout(() => {
        carga.classList.add('saliendo');
        setTimeout(() => { carga.remove(); parpados.forEach((p) => p.remove()); listo(); }, 400);
      }, 700);
    });
    return;
  }

  const dio = { v: -3 };
  const ROT = [-2.5, 3, 0];

  // Un cambio de lente: entra el cristal, baja la graduación y el logo se enfoca un paso.
  const paso = (i, hasta) => {
    const lado = i % 2 ? 1 : -1;
    return gsap.timeline()
      .fromTo(cristales[i],
        { xPercent: 115 * lado, rotate: 14 * lado, opacity: 0 },
        { xPercent: 0, rotate: ROT[i], opacity: 1, duration: 0.7, ease: 'power3.inOut' })
      .to(dio, { v: hasta, duration: 0.7, ease: 'power2.inOut', onUpdate: () => pintar(dio.v) }, '<')
      .to(capas[i + 1], { opacity: 1, duration: 0.4, ease: 'power1.inOut' }, '-=0.28')
      .to(capas[i], { opacity: 0, duration: 0.4, ease: 'power1.inOut' }, '<');
  };

  gsap.set('.arriba', { y: 0, yPercent: -101 });
  gsap.set('.abajo', { y: 0, yPercent: 101 });

  const inicio = gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from('.fondo', { scale: 0.9, opacity: 0, duration: 0.9 })
    .from(capas[0], { opacity: 0, duration: 0.6 }, '<0.1')
    .from('.lectura', { y: 12, opacity: 0, duration: 0.6 }, '<0.2')
    .add(paso(0, -2), '-=0.2')
    .add(paso(1, -1), '+=0.2');

  // La última lente espera a que la página haya cargado de verdad.
  Promise.all([inicio, cargada]).then(() => {
    gsap.timeline()
      .add(paso(2, 0))
      .to(cristales[2], { opacity: 0, scale: 1.05, duration: 0.5, ease: 'power2.out' }, '+=0.1')
      .to('.brillo', { opacity: 0, duration: 0.5, ease: 'power2.out' }, '<')
      .to(cristales[1], { scale: 1.025, duration: 0.5, ease: 'power2.out' }, '<')
      .add(() => { estado.textContent = 'Bienvenido'; }, '<')
      // la pupila se contrae al «ver claro»
      .to(pupila, { scale: 0.72, transformOrigin: '50% 50%', duration: 0.3, ease: 'power2.out' }, '-=0.25')
      .to(pupila, { scale: 0.86, duration: 0.5, ease: 'power2.inOut' })
      // parpadeo: cierra rápido y, al abrir, ya está el sitio
      .to('.arriba', { yPercent: 0, duration: 0.2, ease: 'power2.in' }, '-=0.2')
      .to('.abajo', { yPercent: 0, duration: 0.2, ease: 'power2.in' }, '<')
      .add(() => { carga.remove(); listo(); })
      .to('.arriba', { yPercent: -101, duration: 0.55, ease: 'power3.out' }, '+=0.1')
      .to('.abajo', { yPercent: 101, duration: 0.55, ease: 'power3.out' }, '<')
      .add(() => parpados.forEach((p) => p.remove()));
  });
})();
