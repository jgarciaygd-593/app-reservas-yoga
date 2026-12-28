const CORREO_ESCUELA = 'j.garcia.ygd@gmail.com';

const SUPABASE_URL = 'https://ppsgicxsjgyugkqlvjir.supabase.co';
const SUPABASE_KEY = 'sb_publishable_h66xf4Fz9KckLofN-wslwQ_ONocEoPS';

const contenedorHorario = document.getElementById('horario-grid');
const botonesFiltro = document.querySelectorAll('.filtro-btn');

// Verificar que la librería de Supabase cargó bien
if (!window.supabase) {
  contenedorHorario.innerHTML = '<p class="sin-resultados">Error: No se cargó la librería de Supabase en index.html.</p>';
  throw new Error('Librería @supabase/supabase-js no cargada.');
}

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let perfilesProfesores = {};
let horarioSemanal = [];
let conteoReservas = {};
let claseActiva = null;

// Referencias a modales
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

const modalConfirmacion = document.getElementById('modal-confirmacion');
const btnCerrarConfirmacion = document.getElementById('cerrar-confirmacion');
const btnVolverHorario = document.getElementById('btn-volver-horario');
const btnAgregarCalendario = document.getElementById('btn-agregar-calendario');
const ticketClase = document.getElementById('ticket-clase');
const ticketProfesor = document.getElementById('ticket-profesor');
const ticketPill = document.getElementById('ticket-pill');
const ticketFechaHora = document.getElementById('ticket-fecha-hora');
const ticketModalidad = document.getElementById('ticket-modalidad');
const ticketCodigo = document.getElementById('ticket-codigo');

const modalProfesor = document.getElementById('modal-profesor');
const btnCerrarProfesor = document.getElementById('cerrar-profesor');
const btnCerrarProfInferior = document.getElementById('btn-cerrar-prof-inferior');
const profAvatar = document.getElementById('prof-avatar');
const profNombre = document.getElementById('prof-nombre');
const profEspecialidad = document.getElementById('prof-especialidad');
const profBio = document.getElementById('prof-bio');

function estaCerradaPorHorario(diaNum, horaInicio, minInicio) {
  const ahora = new Date();
  if (ahora.getDay() !== diaNum) return false;
  const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();
  const minutosClase = horaInicio * 60 + minInicio;
  return (minutosClase - minutosActuales) <= 120;
}

function generarCodigoReserva() {
  const num = Math.floor(10000 + Math.random() * 90000);
  return `QLC-${num}`;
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
  modalInfo.textContent = `${datos.diaNombre} · ${datos.clase.hora} · ${datos.clase.profesor}`;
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

function mostrarConfirmacion(reserva) {
  ticketClase.textContent = reserva.clase.nombre;
  ticketProfesor.textContent = reserva.clase.profesor;
  ticketPill.textContent = `${reserva.dia} · ${reserva.clase.hora.split(' - ')[0]}`;
  ticketFechaHora.textContent = `${reserva.diaNombre}, Enero 2027 · ${reserva.clase.hora}`;
  ticketModalidad.textContent = reserva.clase.online
    ? 'Presencial + Online · Semi-personalizado (1 a 8 personas)'
    : 'Presencial · Semi-personalizado (1 a 8 personas)';
  ticketCodigo.textContent = reserva.codigo;

  const telefonoEscuela = '593984772620';
  const mensajeWA = `¡Hola Quito Life Center! Confirmo mi reserva:\n\n` +
    `• Código: ${reserva.codigo}\n` +
    `• Nombre: ${reserva.nombre}\n` +
    `• WhatsApp: ${reserva.whatsapp}\n` +
    `• Clase: ${reserva.clase.nombre}\n` +
    `• Día y hora: ${reserva.diaNombre}, ${reserva.clase.hora}\n` +
    `• Profesor: ${reserva.clase.profesor}`;
  btnWhatsappConfirmar.href = `https://wa.me/${telefonoEscuela}?text=${encodeURIComponent(mensajeWA)}`;

  const ahora = new Date();
  const inicio = new Date(ahora);
  let diff = reserva.diaNum - ahora.getDay();
  if (diff < 0) diff += 7;
  inicio.setDate(ahora.getDate() + diff);
  inicio.setHours(reserva.clase.horaInicio, reserva.clase.minInicio, 0, 0);
  const fin = new Date(inicio.getTime() + 60 * 60 * 1000);
  const formatoGoogleCal = (f) => f.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const tituloEvento = encodeURIComponent(`Clase ${reserva.clase.nombre} - Quito Life Center`);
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
btnCerrarConfirmacion.addEventListener('click', cerrarConfirmacion);
btnVolverHorario.addEventListener('click', cerrarConfirmacion);
modalConfirmacion.addEventListener('click', (e) => { if (e.target === modalConfirmacion) cerrarConfirmacion(); });
btnCerrarProfesor.addEventListener('click', cerrarPerfilProfesor);
btnCerrarProfInferior.addEventListener('click', cerrarPerfilProfesor);
modalProfesor.addEventListener('click', (e) => { if (e.target === modalProfesor) cerrarPerfilProfesor(); });

async function cargarDatosDesdeSupabase() {
  contenedorHorario.innerHTML = '<p class="sin-resultados">Conectando con Supabase...</p>';

  const [resProfes, resClases, resReservas] = await Promise.all([
    supabaseClient.from('profesores').select('*'),
    supabaseClient.from('clases').select('*').order('orden', { ascending: true }),
    supabaseClient.from('reservas').select('clase_id')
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
    conteoReservas[r.clase_id] = (conteoReservas[r.clase_id] || 0) + 1;
  });

  const diasMap = new Map();
  resClases.data.forEach((c) => {
    if (!diasMap.has(c.dia)) {
      diasMap.set(c.dia, {
        dia: c.dia,
        diaNombre: c.dia_nombre,
        diaNum: c.dia_num,
        clases: []
      });
    }
    diasMap.get(c.dia).clases.push({
      id: c.id,
      nombre: c.nombre,
      hora: c.hora,
      horaInicio: c.hora_inicio,
      minInicio: c.min_inicio,
      profesor: c.profesor,
      online: c.online,
      cupoMax: c.cupo_max
    });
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

    const celdaDia = document.createElement('div');
    celdaDia.className = 'celda-dia';
    celdaDia.textContent = bloque.dia;
    fila.appendChild(celdaDia);

    for (let i = 0; i < 3; i++) {
      const clase = clasesFiltradas[i];
      if (!clase) {
        const vacia = document.createElement('div');
        vacia.className = 'celda-vacia';
        fila.appendChild(vacia);
        continue;
      }

      const reservadas = conteoReservas[clase.id] || 0;
      const cuposIniciales = Math.max(0, clase.cupoMax - reservadas);
      const cerradaPorTiempo = estaCerradaPorHorario(bloque.diaNum, clase.horaInicio, clase.minInicio);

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

formReserva.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!claseActiva) return;

  const nombre = inputNombre.value.trim();
  const correo = inputCorreo.value.trim();
  const whatsapp = inputWhatsapp.value.trim();
  const codigo = generarCodigoReserva();
  const esArchivoLocal = window.location.protocol === 'file:';

  btnConfirmarModal.disabled = true;
  btnConfirmarModal.textContent = 'Confirmando...';

  try {
    const { error } = await supabaseClient.from('reservas').insert({
      codigo: codigo,
      clase_id: claseActiva.clase.id,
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
          _subject: `Nueva reserva QLC (${codigo}): ${claseActiva.clase.nombre} (${claseActiva.dia})`,
          Codigo: codigo,
          Clase: claseActiva.clase.nombre,
          Dia: claseActiva.diaNombre,
          Horario: claseActiva.clase.hora,
          Profesor: claseActiva.clase.profesor,
          Alumno: nombre,
          Correo_Alumno: correo,
          WhatsApp_Alumno: whatsapp,
          Fecha_Registro: new Date().toLocaleString()
        })
      }).catch((err) => console.warn('Aviso FormSubmit:', err));
    }

    conteoReservas[claseActiva.clase.id] = (conteoReservas[claseActiva.clase.id] || 0) + 1;
    let actuales = parseInt(claseActiva.cuposEl.textContent, 10);
    if (actuales > 0) {
      actuales -= 1;
      claseActiva.cuposEl.textContent = actuales;
      claseActiva.actualizarBoton(actuales);
    }

    const reservaConfirmada = { ...claseActiva, nombre, correo, whatsapp, codigo };
    cerrarModal();
    mostrarConfirmacion(reservaConfirmada);
  } catch (error) {
    console.error('Error al reservar:', error);
    alert(`Error al guardar la reserva: ${error.message}`);
    btnConfirmarModal.disabled = false;
    btnConfirmarModal.textContent = 'Confirmar espacio';
  }
});

cargarDatosDesdeSupabase();