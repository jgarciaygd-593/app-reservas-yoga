const CORREO_ESCUELA = 'j.garcia.ygd@gmail.com';

const SUPABASE_URL = 'https://ppsgicxsjgyugkqlvjir.supabase.co';
const SUPABASE_KEY = 'sb_publishable_h66xf4Fz9KckLofN-wslwQ_ONocEoPS';

const contenedorHorario = document.getElementById('horario-grid');
const botonesFiltro = document.querySelectorAll('.filtro-btn');

if (!window.supabase) {
  contenedorHorario.innerHTML = '<p class="sin-resultados">Error: No se cargó la librería de Supabase en index.html.</p>';
  throw new Error('Librería @supabase/supabase-js no cargada.');
}

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let perfilesProfesores = {};
let horarioSemanal = [];
let conteoReservas = {};
let claseActiva = null;
let mapaClases = {};
let perfilAlumnoActual = null;

// Referencias a autenticación de alumnos
const btnCuentaAlumno = document.getElementById('btn-cuenta-alumno');
const btnSalirAlumno = document.getElementById('btn-salir-alumno');
const modalAuth = document.getElementById('modal-auth');
const btnCerrarAuth = document.getElementById('cerrar-modal-auth');
const tabLogin = document.getElementById('tab-login');
const tabRegistro = document.getElementById('tab-registro');
const formAuthLogin = document.getElementById('form-auth-login');
const formAuthRegistro = document.getElementById('form-auth-registro');
const authLoginError = document.getElementById('auth-login-error');
const authRegError = document.getElementById('auth-reg-error');
const btnAuthLogin = document.getElementById('btn-auth-login');
const btnAuthRegistro = document.getElementById('btn-auth-registro');

// Referencias a modales regulares
const modal = document.getElementById('modal-reserva');
const btnCerrarModal = document.getElementById('cerrar-modal');
const formReserva = document.getElementById('form-reserva');
const btnConfirmarModal = document.getElementById('btn-confirmar-modal');
const modalTitulo = document.getElementById('modal-titulo-clase');
const modalInfo = document.getElementById('modal-info-clase');
const inputNombre = document.getElementById('nombre-alumno');
const inputCorreo = document.getElementById('correo-alumno');
const inputWhatsapp = document.getElementById('whatsapp-alumno');
const btnWhatsappConfirmar = document.getElementById('btn-whatsapp-confirmar');

// Referencias al modal de clase de prueba
const btnAbrirPrueba = document.getElementById('btn-abrir-prueba');
const modalPrueba = document.getElementById('modal-prueba');
const btnCerrarPrueba = document.getElementById('cerrar-modal-prueba');
const formPrueba = document.getElementById('form-prueba');
const selectPruebaClase = document.getElementById('prueba-clase');
const inputPruebaNombre = document.getElementById('prueba-nombre');
const inputPruebaCorreo = document.getElementById('prueba-correo');
const inputPruebaWhatsapp = document.getElementById('prueba-whatsapp');
const chkPrimeraVez = document.getElementById('prueba-primera-vez');
const btnConfirmarPrueba = document.getElementById('btn-confirmar-prueba');

// Referencias al modal de confirmación
const modalConfirmacion = document.getElementById('modal-confirmacion');
const btnCerrarConfirmacion = document.getElementById('cerrar-confirmacion');
const btnVolverHorario = document.getElementById('btn-volver-horario');
const btnAgregarCalendario = document.getElementById('btn-agregar-calendario');
const confirmacionTitulo = document.getElementById('confirmacion-titulo');
const confirmacionSub = document.getElementById('confirmacion-sub');
const ticketClase = document.getElementById('ticket-clase');
const ticketProfesor = document.getElementById('ticket-profesor');
const ticketPill = document.getElementById('ticket-pill');
const ticketFechaHora = document.getElementById('ticket-fecha-hora');
const ticketModalidad = document.getElementById('ticket-modalidad');
const ticketCodigo = document.getElementById('ticket-codigo');
const ticketEstado = document.getElementById('ticket-estado');

// Referencias al modal de profesor
const modalProfesor = document.getElementById('modal-profesor');
const btnCerrarProfesor = document.getElementById('cerrar-profesor');
const btnCerrarProfInferior = document.getElementById('btn-cerrar-prof-inferior');
const profAvatar = document.getElementById('prof-avatar');
const profNombre = document.getElementById('prof-nombre');
const profEspecialidad = document.getElementById('prof-especialidad');
const profBio = document.getElementById('prof-bio');

// ===== GESTIÓN DE CUENTA DE ALUMNOS =====
function actualizarBarraCuenta() {
  if (perfilAlumnoActual) {
    const primerNombre = (perfilAlumnoActual.nombre || 'Alumno').split(' ')[0];
    btnCuentaAlumno.textContent = `Hola, ${primerNombre}`;
    btnSalirAlumno.classList.remove('oculto');
  } else {
    btnCuentaAlumno.textContent = 'Iniciar sesión';
    btnSalirAlumno.classList.add('oculto');
  }
}

async function cargarPerfilSesion(user) {
  if (!user) {
    perfilAlumnoActual = null;
    actualizarBarraCuenta();
    return;
  }

  const { data } = await supabaseClient
    .from('perfiles_alumnos')
    .select('nombre, correo, whatsapp')
    .eq('id', user.id)
    .maybeSingle();

  if (data) {
    perfilAlumnoActual = data;
  } else {
    perfilAlumnoActual = {
      nombre: user.user_metadata?.nombre || user.email.split('@')[0],
      correo: user.email,
      whatsapp: user.user_metadata?.whatsapp || ''
    };
  }
  actualizarBarraCuenta();
}

async function verificarSesionInicial() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  await cargarPerfilSesion(session?.user || null);
}

function abrirModalAuth(modo = 'login') {
  authLoginError.textContent = '';
  authRegError.textContent = '';
  if (modo === 'registro') {
    tabRegistro.classList.add('activo');
    tabLogin.classList.remove('activo');
    formAuthRegistro.classList.remove('oculto');
    formAuthLogin.classList.add('oculto');
  } else {
    tabLogin.classList.add('activo');
    tabRegistro.classList.remove('activo');
    formAuthLogin.classList.remove('oculto');
    formAuthRegistro.classList.add('oculto');
  }
  modalAuth.classList.remove('oculto');
}

function cerrarModalAuth() {
  modalAuth.classList.add('oculto');
  formAuthLogin.reset();
  formAuthRegistro.reset();
  authLoginError.textContent = '';
  authRegError.textContent = '';
}

btnCuentaAlumno.addEventListener('click', () => {
  if (!perfilAlumnoActual) abrirModalAuth('login');
});
btnCerrarAuth.addEventListener('click', cerrarModalAuth);
modalAuth.addEventListener('click', (e) => { if (e.target === modalAuth) cerrarModalAuth(); });
tabLogin.addEventListener('click', () => abrirModalAuth('login'));
tabRegistro.addEventListener('click', () => abrirModalAuth('registro'));

btnSalirAlumno.addEventListener('click', async () => {
  await supabaseClient.auth.signOut();
  perfilAlumnoActual = null;
  actualizarBarraCuenta();
});

formAuthLogin.addEventListener('submit', async (e) => {
  e.preventDefault();
  authLoginError.textContent = '';
  btnAuthLogin.disabled = true;
  btnAuthLogin.textContent = 'Entrando...';

  const email = document.getElementById('auth-login-correo').value.trim().toLowerCase();
  const password = document.getElementById('auth-login-pass').value;

  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  btnAuthLogin.disabled = false;
  btnAuthLogin.textContent = 'Entrar';

  if (error) {
    authLoginError.textContent = 'Correo o contraseña incorrectos.';
    return;
  }

  await cargarPerfilSesion(data.user);
  cerrarModalAuth();
});

formAuthRegistro.addEventListener('submit', async (e) => {
  e.preventDefault();
  authRegError.textContent = '';
  btnAuthRegistro.disabled = true;
  btnAuthRegistro.textContent = 'Creando cuenta...';

  const nombre = document.getElementById('auth-reg-nombre').value.trim();
  const whatsapp = document.getElementById('auth-reg-whatsapp').value.trim();
  const email = document.getElementById('auth-reg-correo').value.trim().toLowerCase();
  const password = document.getElementById('auth-reg-pass').value;

  const { data, error } = await supabaseClient.auth.signUp({
    email,
    password,
    options: { data: { nombre, whatsapp } }
  });

  if (error) {
    authRegError.textContent = error.message;
    btnAuthRegistro.disabled = false;
    btnAuthRegistro.textContent = 'Crear mi cuenta';
    return;
  }

  if (data.user) {
    await supabaseClient.from('perfiles_alumnos').upsert({
      id: data.user.id,
      nombre,
      correo: email,
      whatsapp
    });
    await cargarPerfilSesion(data.user);
  }

  btnAuthRegistro.disabled = false;
  btnAuthRegistro.textContent = 'Crear mi cuenta';
  cerrarModalAuth();
  alert(`¡Bienvenido/a, ${nombre}! Tu cuenta fue creada. Ahora puedes reservar tus clases directamente.`);
});

// ===== FUNCIONES DE FECHAS SEMANALES =====
function formatearISO(fecha) {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function obtenerProximaFechaClase(diaNum, horaInicio, minInicio) {
  const ahora = new Date();
  const fecha = new Date(ahora);
  fecha.setHours(0, 0, 0, 0);

  let diff = diaNum - ahora.getDay();
  if (diff < 0) diff += 7;

  if (diff === 0) {
    const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();
    const minutosClase = horaInicio * 60 + minInicio;
    if (minutosClase <= minutosActuales) {
      diff = 7;
    }
  }

  fecha.setDate(fecha.getDate() + diff);
  return {
    iso: formatearISO(fecha),
    corta: fecha.toLocaleDateString('es-EC', { day: 'numeric', month: 'short' }),
    larga: fecha.toLocaleDateString('es-EC', { day: 'numeric', month: 'long', year: 'numeric' }),
    fechaObj: fecha
  };
}

function claveCupo(claseId, fechaIso) {
  return `${claseId}__${fechaIso}`;
}

function estaCerradaPorHorario(diaNum, horaInicio, minInicio, fechaIso) {
  const ahora = new Date();
  if (formatearISO(ahora) !== fechaIso) return false;
  const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();
  const minutosClase = horaInicio * 60 + minInicio;
  return (minutosClase - minutosActuales) <= 120;
}

function generarCodigoReserva(esPrueba = false) {
  const num = Math.floor(10000 + Math.random() * 90000);
  return esPrueba ? `QLC-P-${num}` : `QLC-${num}`;
}

function abrirPerfilProfesor(nombreProfesor) {
  const perfil = perfilesProfesores[nombreProfesor] || {
    iniciales: 'QLC',
    especialidad: 'Instructor/a Quito Life Center',
    bio: 'Parte del equipo de instructores de Quito Life Center.'
  };
  profAvatar.textContent = perfil.iniciales;
  profNombre.textContent = nombreProfesor;
  profEspecialidad.textContent = perfil.especialidad;
  profBio.textContent = perfil.bio;
  modalProfesor.classList.remove('oculto');
}

function cerrarPerfilProfesor() {
  modalProfesor.classList.add('oculto');
}

function abrirModal(datos) {
  claseActiva = datos;
  modalTitulo.textContent = `Reservar: ${datos.clase.nombre}`;
  modalInfo.textContent = `${datos.diaNombre} ${datos.fechaInfo.larga} · ${datos.clase.hora} · ${datos.clase.profesor}`;
  if (perfilAlumnoActual) {
    inputNombre.value = perfilAlumnoActual.nombre || '';
    inputCorreo.value = perfilAlumnoActual.correo || '';
    inputWhatsapp.value = perfilAlumnoActual.whatsapp || '';
  }
  modal.classList.remove('oculto');
  inputNombre.focus();
}

function cerrarModal() {
  modal.classList.add('oculto');
  formReserva.reset();
  btnConfirmarModal.disabled = false;
  btnConfirmarModal.textContent = 'Confirmar espacio';
  claseActiva = null;
}

function llenarOpcionesPrueba() {
  selectPruebaClase.innerHTML = '';
  let disponibles = 0;

  horarioSemanal.forEach((bloque) => {
    bloque.clases.forEach((clase) => {
      const fechaInfo = obtenerProximaFechaClase(bloque.diaNum, clase.horaInicio, clase.minInicio);
      const reservadas = conteoReservas[claveCupo(clase.id, fechaInfo.iso)] || 0;
      const cupos = Math.max(0, clase.cupoMax - reservadas);
      const cerrada = estaCerradaPorHorario(bloque.diaNum, clase.horaInicio, clase.minInicio, fechaInfo.iso);

      if (cupos > 0 && !cerrada) {
        const opt = document.createElement('option');
        opt.value = `${clase.id}__${fechaInfo.iso}`;
        opt.textContent = `${bloque.diaNombre} ${fechaInfo.corta} · ${clase.hora} — ${clase.nombre} (${cupos} cupos)`;
        selectPruebaClase.appendChild(opt);
        disponibles++;
      }
    });
  });

  if (disponibles === 0) {
    selectPruebaClase.innerHTML = '<option value="">No hay clases disponibles en este momento</option>';
    btnConfirmarPrueba.disabled = true;
  } else {
    btnConfirmarPrueba.disabled = false;
  }
}

function abrirModalPrueba() {
  llenarOpcionesPrueba();
  if (perfilAlumnoActual) {
    inputPruebaNombre.value = perfilAlumnoActual.nombre || '';
    inputPruebaCorreo.value = perfilAlumnoActual.correo || '';
    inputPruebaWhatsapp.value = perfilAlumnoActual.whatsapp || '';
  }
  modalPrueba.classList.remove('oculto');
  inputPruebaNombre.focus();
}

function cerrarModalPrueba() {
  modalPrueba.classList.add('oculto');
  formPrueba.reset();
  btnConfirmarPrueba.disabled = false;
  btnConfirmarPrueba.textContent = 'Agendar mi clase gratis';
}

function mostrarConfirmacion(reserva) {
  const esPrueba = Boolean(reserva.esPrueba);
  const fechaLarga = reserva.fechaInfo ? reserva.fechaInfo.larga : '';

  confirmacionTitulo.textContent = esPrueba ? '¡Clase de Prueba Agendada!' : '¡Reserva Confirmada!';
  confirmacionSub.textContent = esPrueba
    ? 'Te esperamos para tu primera clase gratis en Quito Life Center'
    : 'Tu espacio ha sido reservado con éxito';

  ticketClase.textContent = esPrueba ? `${reserva.clase.nombre} (PRUEBA GRATIS)` : reserva.clase.nombre;
  ticketProfesor.textContent = reserva.clase.profesor;
  ticketPill.textContent = `${reserva.dia} · ${reserva.clase.hora.split(' - ')[0]}`;
  ticketFechaHora.textContent = `${reserva.diaNombre}, ${fechaLarga} · ${reserva.clase.hora}`;
  ticketModalidad.textContent = reserva.clase.online
    ? 'Presencial + Online · Semi-personalizado (1 a 8 personas)'
    : 'Presencial · Semi-personalizado (1 a 8 personas)';
  ticketCodigo.textContent = reserva.codigo;
  ticketEstado.textContent = esPrueba ? '● Prueba gratis' : '● Confirmada';

  const telefonoEscuela = '593984772620';
  const encabezadoWA = esPrueba
    ? '¡Hola Quito Life Center! Quiero confirmar mi CLASE DE PRUEBA GRATUITA:'
    : '¡Hola Quito Life Center! Confirmo mi reserva:';
  const mensajeWA = `${encabezadoWA}\n\n` +
    `• Código: ${reserva.codigo}\n` +
    `• Nombre: ${reserva.nombre}\n` +
    `• WhatsApp: ${reserva.whatsapp}\n` +
    `• Clase: ${reserva.clase.nombre}\n` +
    `• Fecha y hora: ${reserva.diaNombre} ${fechaLarga}, ${reserva.clase.hora}\n` +
    `• Profesor: ${reserva.clase.profesor}`;
  btnWhatsappConfirmar.href = `https://wa.me/${telefonoEscuela}?text=${encodeURIComponent(mensajeWA)}`;

  const inicio = new Date(reserva.fechaInfo.fechaObj);
  inicio.setHours(reserva.clase.horaInicio, reserva.clase.minInicio, 0, 0);
  const fin = new Date(inicio.getTime() + 60 * 60 * 1000);
  const formatoGoogleCal = (f) => f.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const tituloEvento = encodeURIComponent(
    `${esPrueba ? 'Clase de Prueba: ' : 'Clase '}${reserva.clase.nombre} - Quito Life Center`
  );
  const detallesEvento = encodeURIComponent(`${reserva.clase.profesor} | Código de reserva: ${reserva.codigo}`);
  const lugarEvento = encodeURIComponent('Quito Life Center');
  btnAgregarCalendario.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${tituloEvento}&dates=${formatoGoogleCal(inicio)}/${formatoGoogleCal(fin)}&details=${detallesEvento}&location=${lugarEvento}`;

  modalConfirmacion.classList.remove('oculto');
}

function cerrarConfirmacion() {
  modalConfirmacion.classList.add('oculto');
}

btnCerrarModal.addEventListener('click', cerrarModal);
modal.addEventListener('click', (e) => { if (e.target === modal) cerrarModal(); });
if (btnAbrirPrueba) btnAbrirPrueba.addEventListener('click', abrirModalPrueba);
btnCerrarPrueba.addEventListener('click', cerrarModalPrueba);
modalPrueba.addEventListener('click', (e) => { if (e.target === modalPrueba) cerrarModalPrueba(); });
btnCerrarConfirmacion.addEventListener('click', cerrarConfirmacion);
btnVolverHorario.addEventListener('click', cerrarConfirmacion);
modalConfirmacion.addEventListener('click', (e) => { if (e.target === modalConfirmacion) cerrarConfirmacion(); });
btnCerrarProfesor.addEventListener('click', cerrarPerfilProfesor);
btnCerrarProfInferior.addEventListener('click', cerrarPerfilProfesor);
modalProfesor.addEventListener('click', (e) => { if (e.target === modalProfesor) cerrarPerfilProfesor(); });

async function cargarDatosDesdeSupabase() {
  contenedorHorario.innerHTML = '<p class="sin-resultados">Conectando con Supabase...</p>';

  const hoyIso = formatearISO(new Date());

  const [resProfes, resClases, resReservas] = await Promise.all([
    supabaseClient.from('profesores').select('*'),
    supabaseClient.from('clases').select('*').order('orden', { ascending: true }),
    supabaseClient.from('reservas').select('clase_id, fecha_clase').gte('fecha_clase', hoyIso)
  ]);

  if (resProfes.error || resClases.error || resReservas.error) {
    const err = resClases.error || resProfes.error || resReservas.error;
    contenedorHorario.innerHTML = `<p class="sin-resultados">Error de Supabase: ${err.message}</p>`;
    console.error('Detalle error Supabase:', err);
    return;
  }

  if (!resClases.data || resClases.data.length === 0) {
    contenedorHorario.innerHTML = '<p class="sin-resultados">Supabase conectó, pero la tabla clases devolvió 0 filas.</p>';
    return;
  }

  perfilesProfesores = {};
  (resProfes.data || []).forEach((p) => {
    perfilesProfesores[p.nombre] = {
      iniciales: p.iniciales,
      especialidad: p.especialidad,
      bio: p.bio
    };
  });

  conteoReservas = {};
  (resReservas.data || []).forEach((r) => {
    if (!r.fecha_clase) return;
    const key = claveCupo(r.clase_id, r.fecha_clase);
    conteoReservas[key] = (conteoReservas[key] || 0) + 1;
  });

  const diasMap = new Map();
  mapaClases = {};
  resClases.data.forEach((c) => {
    if (!diasMap.has(c.dia)) {
      diasMap.set(c.dia, {
        dia: c.dia,
        diaNombre: c.dia_nombre,
        diaNum: c.dia_num,
        clases: []
      });
    }
    const claseObj = {
      id: c.id,
      nombre: c.nombre,
      hora: c.hora,
      horaInicio: c.hora_inicio,
      minInicio: c.min_inicio,
      profesor: c.profesor,
      online: c.online,
      cupoMax: c.cupo_max
    };
    diasMap.get(c.dia).clases.push(claseObj);
    mapaClases[c.id] = {
      dia: c.dia,
      diaNombre: c.dia_nombre,
      diaNum: c.dia_num,
      clase: claseObj
    };
  });

  horarioSemanal = Array.from(diasMap.values());
  renderizarHorario('todas');
}

function renderizarHorario(filtro = 'todas') {
  contenedorHorario.innerHTML = '';
  let totalMostradas = 0;

  horarioSemanal.forEach((bloque) => {
    const clasesFiltradas = bloque.clases.filter((clase) => {
      if (filtro === 'todas') return true;
      if (filtro === 'online') return clase.online === true;
      if (filtro === 'presencial') return clase.online === false;
      return clase.nombre === filtro;
    });

    if (clasesFiltradas.length === 0) return;
    totalMostradas += clasesFiltradas.length;

    const fila = document.createElement('div');
    fila.className = 'fila-dia';

    const primeraClase = clasesFiltradas[0];
    const fechaDia = obtenerProximaFechaClase(bloque.diaNum, primeraClase.horaInicio, primeraClase.minInicio);

    const celdaDia = document.createElement('div');
    celdaDia.className = 'celda-dia';
    celdaDia.innerHTML = `<div style="display:flex; flex-direction:column; align-items:center; gap:0.15rem;"><span>${bloque.dia}</span><small style="font-size:0.65rem; font-weight:500; opacity:0.8; letter-spacing:0.04em;">${fechaDia.corta}</small></div>`;
    fila.appendChild(celdaDia);

    for (let i = 0; i < 3; i++) {
      const clase = clasesFiltradas[i];
      if (!clase) {
        const vacia = document.createElement('div');
        vacia.className = 'celda-vacia';
        fila.appendChild(vacia);
        continue;
      }

      const fechaInfo = obtenerProximaFechaClase(bloque.diaNum, clase.horaInicio, clase.minInicio);
      const reservadas = conteoReservas[claveCupo(clase.id, fechaInfo.iso)] || 0;
      const cuposIniciales = Math.max(0, clase.cupoMax - reservadas);
      const cerradaPorTiempo = estaCerradaPorHorario(bloque.diaNum, clase.horaInicio, clase.minInicio, fechaInfo.iso);

      const tarjeta = document.createElement('article');
      tarjeta.className = 'tarjeta-clase';
      tarjeta.innerHTML = `
        ${clase.online ? '<span class="badge-online">Online</span>' : ''}
        <h2>${clase.nombre}</h2>
        <p class="hora">${clase.hora}</p>
        <button class="btn-profesor" type="button" title="Ver perfil del profesor">${clase.profesor}</button>
        <p class="cupos">Cupos: <strong>${cuposIniciales}</strong> / ${clase.cupoMax}</p>
        <div class="acciones">
          <button class="btn-reservar" type="button">Reservar</button>
        </div>
        ${cerradaPorTiempo ? '<p class="aviso-cierre">Cierra 2h antes de la clase</p>' : ''}
      `;

      const cuposEl = tarjeta.querySelector('.cupos strong');
      const btnReservar = tarjeta.querySelector('.btn-reservar');
      const btnProfesor = tarjeta.querySelector('.btn-profesor');

      btnProfesor.addEventListener('click', () => abrirPerfilProfesor(clase.profesor));

      function actualizarBoton(cantidad) {
        if (cerradaPorTiempo) {
          btnReservar.textContent = 'Inscripciones cerradas';
          btnReservar.disabled = true;
        } else if (cantidad <= 0) {
          btnReservar.textContent = 'Sin cupos';
          btnReservar.disabled = true;
        } else {
          btnReservar.textContent = 'Reservar';
          btnReservar.disabled = false;
        }
      }

      actualizarBoton(cuposIniciales);

      btnReservar.addEventListener('click', () => {
        const actuales = parseInt(cuposEl.textContent, 10);
        if (!cerradaPorTiempo && actuales > 0) {
          abrirModal({
            dia: bloque.dia,
            diaNombre: bloque.diaNombre,
            diaNum: bloque.diaNum,
            fechaInfo,
            clase,
            cuposEl,
            actualizarBoton
          });
        }
      });

      fila.appendChild(tarjeta);
    }

    contenedorHorario.appendChild(fila);
  });

  if (totalMostradas === 0) {
    contenedorHorario.innerHTML = '<p class="sin-resultados">No hay clases para este filtro en este momento.</p>';
  }
}

botonesFiltro.forEach((btn) => {
  btn.addEventListener('click', () => {
    botonesFiltro.forEach((b) => b.classList.remove('activo'));
    btn.classList.add('activo');
    renderizarHorario(btn.dataset.filtro);
  });
});

// ===== ENVÍO: RESERVA REGULAR =====
formReserva.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!claseActiva) return;

  const nombre = inputNombre.value.trim();
  const correo = inputCorreo.value.trim().toLowerCase();
  const whatsapp = inputWhatsapp.value.trim();
  const waSoloDigitos = whatsapp.replace(/\D/g, '');
  const codigo = generarCodigoReserva(false);
  const fechaIso = claseActiva.fechaInfo.iso;
  const esArchivoLocal = window.location.protocol === 'file:';

  btnConfirmarModal.disabled = true;
  btnConfirmarModal.textContent = 'Confirmando...';

  try {
    const { data: existentes, error: errCheck } = await supabaseClient
      .from('reservas')
      .select('id, codigo, correo_alumno, whatsapp_alumno')
      .eq('clase_id', claseActiva.clase.id)
      .eq('fecha_clase', fechaIso);

    if (errCheck) throw errCheck;

    const yaReservado = (existentes || []).find((r) =>
      (r.correo_alumno || '').trim().toLowerCase() === correo ||
      (r.whatsapp_alumno || '').replace(/\D/g, '') === waSoloDigitos
    );

    if (yaReservado) {
      alert(`Ya tienes una reserva registrada para esta fecha (Código: ${yaReservado.codigo}). Si necesitas hacer un cambio, escríbenos por WhatsApp.`);
      btnConfirmarModal.disabled = false;
      btnConfirmarModal.textContent = 'Confirmar espacio';
      return;
    }

    const { error } = await supabaseClient.from('reservas').insert({
      codigo: codigo,
      clase_id: claseActiva.clase.id,
      fecha_clase: fechaIso,
      nombre_alumno: nombre,
      correo_alumno: correo,
      whatsapp_alumno: whatsapp
    });

    if (error) throw error;

    if (!esArchivoLocal) {
      fetch(`https://formsubmit.co/ajax/${CORREO_ESCUELA}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          _subject: `Nueva reserva QLC (${codigo}): ${claseActiva.clase.nombre} (${claseActiva.dia} ${claseActiva.fechaInfo.corta})`,
          Tipo: 'Reserva regular',
          Codigo: codigo,
          Fecha_Clase: `${claseActiva.diaNombre} ${claseActiva.fechaInfo.larga}`,
          Clase: claseActiva.clase.nombre,
          Horario: claseActiva.clase.hora,
          Profesor: claseActiva.clase.profesor,
          Alumno: nombre,
          Correo_Alumno: correo,
          WhatsApp_Alumno: whatsapp,
          Fecha_Registro: new Date().toLocaleString()
        })
      }).catch((err) => console.warn('Aviso FormSubmit:', err));
    }

    const key = claveCupo(claseActiva.clase.id, fechaIso);
    conteoReservas[key] = (conteoReservas[key] || 0) + 1;
    let actuales = parseInt(claseActiva.cuposEl.textContent, 10);
    if (actuales > 0) {
      actuales -= 1;
      claseActiva.cuposEl.textContent = actuales;
      claseActiva.actualizarBoton(actuales);
    }

    const reservaConfirmada = { ...claseActiva, nombre, correo, whatsapp, codigo, esPrueba: false };
    cerrarModal();
    mostrarConfirmacion(reservaConfirmada);
  } catch (error) {
    console.error('Error al reservar:', error);
    alert(`Error al guardar la reserva: ${error.message}`);
    btnConfirmarModal.disabled = false;
    btnConfirmarModal.textContent = 'Confirmar espacio';
  }
});

// ===== ENVÍO: CLASE DE PRUEBA GRATIS =====
formPrueba.addEventListener('submit', async (e) => {
  e.preventDefault();
  const [claseId, fechaIso] = (selectPruebaClase.value || '').split('__');
  const infoClase = mapaClases[claseId];
  if (!infoClase || !fechaIso) return;
  if (!chkPrimeraVez.checked) {
    alert('Por favor confirma que es tu primera vez en Quito Life Center.');
    return;
  }

  const fechaInfo = obtenerProximaFechaClase(infoClase.diaNum, infoClase.clase.horaInicio, infoClase.clase.minInicio);
  const nombre = inputPruebaNombre.value.trim();
  const correo = inputPruebaCorreo.value.trim().toLowerCase();
  const whatsapp = inputPruebaWhatsapp.value.trim();
  const waSoloDigitos = whatsapp.replace(/\D/g, '');
  const codigo = generarCodigoReserva(true);
  const esArchivoLocal = window.location.protocol === 'file:';

  btnConfirmarPrueba.disabled = true;
  btnConfirmarPrueba.textContent = 'Agendando...';

  try {
    const { data: todasReservas, error: errCheck } = await supabaseClient
      .from('reservas')
      .select('id, codigo, clase_id, fecha_clase, correo_alumno, whatsapp_alumno');

    if (errCheck) throw errCheck;

    const yaUsoPrueba = (todasReservas || []).find((r) => {
      const mismoUsuario =
        (r.correo_alumno || '').trim().toLowerCase() === correo ||
        (r.whatsapp_alumno || '').replace(/\D/g, '') === waSoloDigitos;
      return mismoUsuario && (r.codigo || '').startsWith('QLC-P-');
    });

    if (yaUsoPrueba) {
      alert(`Ya registraste una clase de prueba gratuita anteriormente (Código: ${yaUsoPrueba.codigo}). ¡Nos encantará recibirte como alumno/a regular desde el horario principal o por WhatsApp!`);
      btnConfirmarPrueba.disabled = false;
      btnConfirmarPrueba.textContent = 'Agendar mi clase gratis';
      return;
    }

    const yaEnClase = (todasReservas || []).find((r) => {
      const mismoUsuario =
        (r.correo_alumno || '').trim().toLowerCase() === correo ||
        (r.whatsapp_alumno || '').replace(/\D/g, '') === waSoloDigitos;
      return mismoUsuario && r.clase_id === claseId && r.fecha_clase === fechaIso;
    });

    if (yaEnClase) {
      alert(`Ya tienes una reserva registrada para esta fecha (Código: ${yaEnClase.codigo}).`);
      btnConfirmarPrueba.disabled = false;
      btnConfirmarPrueba.textContent = 'Agendar mi clase gratis';
      return;
    }

    const { error } = await supabaseClient.from('reservas').insert({
      codigo,
      clase_id: claseId,
      fecha_clase: fechaIso,
      nombre_alumno: nombre,
      correo_alumno: correo,
      whatsapp_alumno: whatsapp
    });

    if (error) throw error;

    if (!esArchivoLocal) {
      fetch(`https://formsubmit.co/ajax/${CORREO_ESCUELA}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          _subject: `Nueva CLASE DE PRUEBA (${codigo}): ${infoClase.clase.nombre} (${infoClase.dia} ${fechaInfo.corta})`,
          Tipo: 'CLASE DE PRUEBA GRATIS (Alumno nuevo)',
          Codigo: codigo,
          Fecha_Clase: `${infoClase.diaNombre} ${fechaInfo.larga}`,
          Clase: infoClase.clase.nombre,
          Horario: infoClase.clase.hora,
          Profesor: infoClase.clase.profesor,
          Alumno: nombre,
          Correo_Alumno: correo,
          WhatsApp_Alumno: whatsapp,
          Fecha_Registro: new Date().toLocaleString()
        })
      }).catch((err) => console.warn('Aviso FormSubmit:', err));
    }

    const key = claveCupo(claseId, fechaIso);
    conteoReservas[key] = (conteoReservas[key] || 0) + 1;
    const filtroActivo = document.querySelector('.filtro-btn.activo')?.dataset.filtro || 'todas';
    renderizarHorario(filtroActivo);

    cerrarModalPrueba();
    mostrarConfirmacion({
      ...infoClase,
      fechaInfo,
      nombre,
      correo,
      whatsapp,
      codigo,
      esPrueba: true
    });
  } catch (error) {
    console.error('Error al agendar clase de prueba:', error);
    alert(`Error al agendar la clase de prueba: ${error.message}`);
    btnConfirmarPrueba.disabled = false;
    btnConfirmarPrueba.textContent = 'Agendar mi clase gratis';
  }
});

verificarSesionInicial();
cargarDatosDesdeSupabase();