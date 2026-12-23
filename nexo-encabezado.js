(() => {
  const barra = document.querySelector('.nexo-barra');
  if (!barra) return;
  const boton = barra.querySelector('[aria-controls="nexo-barra-panel"]');
  const panel = barra.querySelector('#nexo-barra-panel');
  function abrir(activo) {
    panel.hidden = !activo;
    boton.setAttribute('aria-expanded', String(activo));
    boton.setAttribute('aria-label', activo ? 'Cerrar menú' : 'Abrir menú');
  }
  boton.addEventListener('click', () => abrir(panel.hidden));
  document.addEventListener('click', ({ target }) => {
    if (!panel.contains(target) && !boton.contains(target)) abrir(false);
  });
  document.addEventListener('keydown', ({ key }) => {
    if (key === 'Escape' && !panel.hidden) { abrir(false); boton.focus(); }
  });

  const cuenta = barra.querySelector('[data-nexo-barra-cuenta]');
  migrarFavoritos();
  document.querySelectorAll('[data-nexo-favorito]').forEach(activarFavoritoDeFicha);
  const enlaceFavoritos = barra.querySelector('[data-nexo-barra-favoritos]');
  if (enlaceFavoritos && !barra.querySelector('#nexo-favoritos-inicio')) {
    activarFavoritos(barra, enlaceFavoritos);
  }
  activarBuscador(barra, document.currentScript.src);
  const cliente = window.supabase?.createClient(
    'https://bbszahuoeclszmivgnyy.supabase.co',
    'sb_publishable_VLTfpjdin94_xmYSA-Y-yg_-q8_e_Ii'
  );
  if (!cliente) return;
  const rutaLogin = cuenta.href;
  if (panel.querySelector('[data-nexo-cerrar-sesion-propio]')) {
    cliente.auth.onAuthStateChange((_evento, sesion) => {
      cuenta.textContent = sesion ? 'Mi cuenta' : 'Iniciar sesión';
      cuenta.href = sesion ? cuenta.dataset.nexoBarraCuenta : rutaLogin;
    });
    return;
  }
  const salir = document.createElement('button');
  salir.type = 'button';
  salir.hidden = true;
  salir.textContent = 'Cerrar sesión';
  salir.style.cssText = 'width:100%;padding:10px;border:0;background:none;color:#17151f;font:inherit;text-align:left;cursor:pointer';
  panel.append(salir);

  cliente.auth.onAuthStateChange((_evento, sesion) => {
    cuenta.textContent = sesion ? 'Mi cuenta' : 'Iniciar sesión';
    cuenta.href = sesion ? cuenta.dataset.nexoBarraCuenta : rutaLogin;
    salir.hidden = !sesion;
  });

  salir.addEventListener('click', async () => {
    salir.disabled = true;
    salir.textContent = 'Cerrando sesión…';
    try {
      const { error } = await cliente.auth.signOut({ scope: 'local' });
      if (error) throw error;
      window.location.replace(rutaLogin);
    } catch {
      window.alert('No se pudo cerrar sesión. Intenta nuevamente.');
      salir.disabled = false;
      salir.textContent = 'Cerrar sesión';
    }
  });
})();

function leerFavoritos() {
  try {
    const datos = JSON.parse(localStorage.getItem('nexoFavoritos') || '[]');
    return Array.isArray(datos) ? datos.filter(nombre => typeof nombre === 'string' && nombre.trim()) : [];
  } catch {
    return [];
  }
}

function migrarFavoritos() {
  const perfiles = { trendline: 'Trendline', 'mr-loxley': 'Mr. Loxley', 'two-souls': 'Two Souls' };
  try {
    const anteriores = Object.entries(perfiles).filter(([slug]) => localStorage.getItem('nexo-favorito-' + slug) !== null);
    if (!anteriores.length) return;
    const favoritos = new Set(leerFavoritos());
    for (const [slug, nombre] of anteriores) {
      if (localStorage.getItem('nexo-favorito-' + slug) === 'true') favoritos.add(nombre);
    }
    localStorage.setItem('nexoFavoritos', JSON.stringify([...favoritos]));
    anteriores.forEach(([slug]) => localStorage.removeItem('nexo-favorito-' + slug));
  } catch {
    // El almacenamiento puede estar deshabilitado.
  }
}

function activarFavoritoDeFicha(boton) {
  const nombre = boton.dataset.nexoFavorito;
  function pintar() {
    const guardado = leerFavoritos().includes(nombre);
    boton.setAttribute('aria-pressed', String(guardado));
    boton.textContent = guardado ? '♥ Agregado a favoritos' : '♡ Agregar a favoritos';
  }
  pintar();
  boton.addEventListener('click', () => {
    const favoritos = new Set(leerFavoritos());
    if (!favoritos.delete(nombre)) favoritos.add(nombre);
    try {
      localStorage.setItem('nexoFavoritos', JSON.stringify([...favoritos]));
      pintar();
    } catch {
      window.alert('No se pudo guardar el cambio en favoritos.');
    }
  });
  window.addEventListener('storage', evento => {
    if (evento.key === 'nexoFavoritos' || evento.key === null) pintar();
  });
}

function activarFavoritos(barra, enlace) {
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = enlace.className;
  boton.setAttribute('aria-label', 'Favoritos');
  boton.setAttribute('aria-expanded', 'false');
  boton.setAttribute('aria-controls', 'nexo-favoritos-panel');
  boton.append(...enlace.childNodes);
  enlace.replaceWith(boton);

  const panel = document.createElement('section');
  panel.className = 'nexo-barra-panel';
  panel.id = 'nexo-favoritos-panel';
  panel.style.color = '#17151f';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'nexo-favoritos-titulo');

  const titulo = document.createElement('h2');
  titulo.id = 'nexo-favoritos-titulo';
  titulo.textContent = 'Favoritos';
  titulo.style.cssText = 'margin:0 10px 8px;font-size:18px';

  const vacio = document.createElement('p');
  vacio.textContent = 'Todavía no tienes talentos guardados.';
  vacio.style.cssText = 'margin:0;padding:10px;color:#514d5c';

  const lista = document.createElement('ul');
  lista.style.cssText = 'list-style:none;margin:0;padding:0';
  panel.append(titulo, vacio, lista);
  barra.append(panel);

  function abrir(activo) {
    panel.hidden = !activo;
    boton.setAttribute('aria-expanded', String(activo));
  }

  boton.addEventListener('click', () => {
    if (!panel.hidden) {
      abrir(false);
      return;
    }

    const guardados = leerFavoritos();
    lista.replaceChildren();
    for (const nombre of new Set(guardados)) {
      const item = document.createElement('li');
      item.style.cssText = 'padding:10px;overflow-wrap:anywhere';
      item.textContent = nombre;
      lista.append(item);
    }
    lista.hidden = guardados.length === 0;
    vacio.hidden = guardados.length > 0;
    abrir(true);
  });

  document.addEventListener('click', ({ target }) => {
    if (!panel.hidden && !panel.contains(target) && !boton.contains(target)) abrir(false);
  });
  document.addEventListener('keydown', ({ key }) => {
    if (key === 'Escape' && !panel.hidden) {
      abrir(false);
      boton.focus();
    }
  });
}

function activarBuscador(barra, rutaScript) {
  const anterior = barra.querySelector('.nexo-header-buscador');
  if (!anterior) return;
  // El encabezado común gestiona este formulario. Los buscadores del contenido
  // conservan los controladores propios de sus páginas.
  const formulario = anterior.cloneNode(false);
  formulario.className = 'nexo-barra-buscador';
  formulario.removeAttribute('data-nexo-autocomplete');
  const entrada = anterior.querySelector('input[name="q"]').cloneNode(false);
  entrada.id = 'nexo-barra-busqueda';
  entrada.setAttribute('aria-controls', 'nexo-barra-sugerencias');
  entrada.setAttribute('aria-expanded', 'false');
  entrada.setAttribute('aria-autocomplete', 'list');
  const enviar = anterior.querySelector('button[type="submit"]').cloneNode(true);
  const lista = document.createElement('div');
  lista.className = 'nexo-barra-sugerencias';
  lista.id = 'nexo-barra-sugerencias';
  lista.setAttribute('role', 'group');
  lista.setAttribute('aria-label', 'Sugerencias de búsqueda');
  lista.hidden = true;
formulario.append(entrada, enviar);
document.body.append(lista);
const capaSuperior = typeof lista.showPopover === 'function';
if (capaSuperior) lista.setAttribute('popover', 'manual');
function ubicarLista() {
  const rect = formulario.getBoundingClientRect();
  lista.style.left = rect.left + 'px';
  lista.style.top = rect.bottom + 6 + 'px';
  lista.style.width = rect.width + 'px';
}
  anterior.replaceWith(formulario);

  const talento = {
        "Cantantes y solistas": ["Solista femenino", "Solista masculino", "Dúos vocales", "Cantantes con banda", "Cantantes de música versátil"],
        "Bandas y grupos musicales": ["Grupos de covers", "Grupos versátiles", "Bandas de rock", "Grupos pop", "Bandas de música original", "Grupos de música regional"],
        "Música tradicional y ensambles": ["Mariachis", "Tríos románticos", "Norteños", "Bandas sinaloenses", "Rondallas", "Orquestas", "Big Bands", "Cuartetos", "Ensambles"],
        "Músicos e instrumental": ["Pianistas y tecladistas", "Violinistas", "Saxofonistas", "Guitarristas", "Bajistas", "Bateristas y percusionistas", "Trompetistas", "Flautistas", "Violonchelistas", "Arpistas", "Música clásica e instrumental"],
        "DJ y experiencias musicales": ["DJ para bodas", "DJ para eventos corporativos", "DJ para fiestas privadas", "DJ con performance", "Música electrónica", "Música versátil"],
        "Comedia y humor": ["Stand-up comedy", "Comediantes", "Improvisación", "Comedia musical", "Shows de humor"],
        "Magia y espectáculos": ["Magos", "Ilusionistas", "Mentalistas", "Hipnotistas", "Imitadores", "Shows temáticos"],
        "Danza y performance": ["Bailarines profesionales", "Compañías de danza", "Shows coreográficos", "Performance artístico", "Espectáculos circenses"],
        "Conferencistas": ["Motivacionales", "Empresariales", "Liderazgo", "Desarrollo personal", "Tecnología e innovación", "Bienestar"],
        "Conductores y presentadores": ["Maestros de ceremonias", "Conductoras", "Conductores", "Presentadores corporativos", "Animadores de eventos"],
        "Entretenimiento infantil": ["Shows infantiles", "Payasos", "Magos infantiles", "Personajes temáticos", "Cuentacuentos", "Animadores infantiles"],
        "Actores y talento escénico": ["Actrices", "Actores", "Talento para eventos", "Personajes caracterizados", "Teatro en vivo"]
      };
      const produccion = ["Audio profesional", "Iluminación profesional", "Pantallas LED", "Escenarios", "Backline", "Producción integral", "Montaje de escenarios"];
      const artistas = [
        ["Trendline", "Bandas y grupos musicales"], ["Mr. Loxley", "DJ y experiencias musicales"],
        ["Two Souls", "Cantantes y solistas"], ["Andreas Zanetti", "Músicos e instrumental"],
        ["Michelle Rodríguez", "Comedia y humor"], ["Tr3mens", "Músicos e instrumental"],
        ["Percy", "Cantantes y solistas"]
      ];
      
  const normalizar = texto => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const carpetaPaginas = new URL('./', formulario.action);
  const catalogo = new Map();
  function agregar(nombre, categoria, ruta) {
    catalogo.set(normalizar(nombre), { nombre, categoria, ruta });
  }

  const perfiles = ['trendline', 'mr-loxley', 'two-souls', 'andreas-zanetti', 'michelle-rodriguez', 'tr3mens', 'percy'];
  artistas.forEach(([nombre, categoria], indice) => agregar(nombre, categoria, perfiles[indice] + '.html'));
  for (const [categoria, opciones] of Object.entries(talento)) {
    agregar(categoria, 'Categoría de talento');
    opciones.forEach(nombre => agregar(nombre, categoria));
  }
  produccion.forEach(nombre => agregar(nombre, 'Producción y servicios'));

  function cerrar() {
    if (capaSuperior && lista.matches(':popover-open')) lista.hidePopover();
    lista.hidden = true;
    entrada.setAttribute('aria-expanded', 'false');
  }

  function mostrar() {
    const consulta = normalizar(entrada.value);
    lista.replaceChildren();
    if (!consulta) { cerrar(); return; }
    const puntaje = ({ nombre, categoria }) => {
      const texto = normalizar(nombre);
      if (texto === consulta) return 0;
      if (texto.startsWith(consulta)) return 1;
      if (texto.includes(consulta)) return 2;
      return normalizar(categoria).includes(consulta) ? 3 : Infinity;
    };
    const coincidencias = [...catalogo.values()].filter(item => Number.isFinite(puntaje(item)));
    coincidencias.sort((a, b) => puntaje(a) - puntaje(b));
    function opcion(titulo, detalle, destino) {
      const enlace = document.createElement('a');
      enlace.href = destino.href;
      enlace.textContent = titulo;
      if (detalle) {
        const etiqueta = document.createElement('small');
        etiqueta.textContent = detalle;
        enlace.append(etiqueta);
      }
      lista.append(enlace);
    }
    function resultados(termino) {
      const destino = new URL(formulario.action);
      destino.searchParams.set(entrada.name, termino);
      return destino;
    }

    coincidencias.slice(0, 7).forEach(({ nombre, categoria, ruta }) => {
      opcion(nombre, categoria, ruta ? new URL(ruta, carpetaPaginas) : resultados(nombre));
    });
    const termino = entrada.value.trim();
    opcion('Ver resultados para “' + termino + '” →', '', resultados(termino));
    ubicarLista();
    lista.hidden = false;
    if (capaSuperior && !lista.matches(':popover-open')) lista.showPopover();
    entrada.setAttribute('aria-expanded', 'true');
  }

  entrada.addEventListener('input', mostrar);
  entrada.addEventListener('focus', mostrar);
  formulario.addEventListener('submit', cerrar);
  document.addEventListener('click', evento => {
    if (!formulario.contains(evento.target) && !lista.contains(evento.target)) cerrar();
  });
  function navegarOpciones(evento) {
    if (evento.key === 'Escape' && !lista.hidden) {
      entrada.focus();
      cerrar();
    }
    if (lista.hidden || !['ArrowDown', 'ArrowUp'].includes(evento.key)) return;
    const opciones = [entrada, ...lista.querySelectorAll('a[href]')];
    const indice = opciones.indexOf(document.activeElement);
    if (indice === -1) return;
    evento.preventDefault();
    const paso = evento.key === 'ArrowDown' ? 1 : -1;
    opciones[(indice + paso + opciones.length) % opciones.length].focus();
}
formulario.addEventListener('keydown', navegarOpciones);
lista.addEventListener('keydown', navegarOpciones);
window.addEventListener('resize', () => { if (!lista.hidden) ubicarLista(); });
window.addEventListener('scroll', () => { if (!lista.hidden) ubicarLista(); }, { passive: true });
lista.addEventListener('click', evento => {
  const enlace = evento.target.closest('a[href]');
  if (!enlace || evento.button !== 0 || evento.metaKey || evento.ctrlKey ||
      evento.shiftKey || evento.altKey) return;
  evento.preventDefault();
  evento.stopPropagation();
  window.location.assign(enlace.href);
});

async function cargarPublicados() {
    if (!window.supabase) return;
    if (!window.NexoTalentos) {
      await new Promise((resolver, rechazar) => {
        const script = document.createElement('script');
        script.src = new URL('talentos-publicos.js', rutaScript);
        script.onload = resolver;
        script.onerror = rechazar;
        document.head.append(script);
      });
    }
    const publicados = await window.NexoTalentos.opcionesExplorar({ conFotos: false });
    for (const perfil of publicados) {
      const existente = catalogo.get(normalizar(perfil.nombre));
      if (existente?.ruta) continue;
      agregar(perfil.nombre, perfil.categoria, perfil.url);
    }
  }

  cargarPublicados().catch(error => console.warn('No se cargaron los perfiles publicados para el buscador.', error));
}
