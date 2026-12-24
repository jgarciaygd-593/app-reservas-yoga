const CORREO_ESCUELA = 'J.GARCIA@GMAIL.COM';

// Mini bios de los profesores (puedes editar estos textos libremente)
const perfilesProfesores = {
  'Prof. Yadu': {
    iniciales: 'YJ',
    especialidad: 'Hatha · Power Vinyasa · Filosofía & Meditación',
    bio: 'Maestro de yoga y mentor de profesores en formación. Su enseñanza integra biomecánica, respiración consciente y un enfoque post-linaje cercano, claro y libre de dogmas.'
  },
  'Prof. Isa Ch.': {
    iniciales: 'IC',
    especialidad: 'Vinyasa Yoga',
    bio: 'Instructora de Quito Life Center enfocada en secuencias fluidas, presencia y acompañamiento cercano para que cada practicante avance a su propio ritmo.'
  },
  'Prof. Naty': {
    iniciales: 'NB',
    especialidad: 'Vinyasa Yoga',
    bio: 'Guía prácticas dinámicas y conscientes que combinan fuerza, movilidad y respiración, creando un espacio seguro tanto presencial como online.'
  },
  'Prof. Maria Elissa': {
    iniciales: 'ME',
    especialidad: 'Vinyasa Yoga',
    bio: 'Combina su práctica de yoga con una mirada humana y estructurada, acompañando sesiones de movimiento consciente adaptadas al grupo.'
  },
  'Prof. Mariale C.': {
    iniciales: 'MC',
    especialidad: 'Vinyasa Yoga',
    bio: 'Instructora enfocada en la fluidez del movimiento y la atención plena, guiando clases accesibles y retadoras para grupos semi-personalizados.'
  },
  'Prof. Priscila': {
    iniciales: 'PO',
    especialidad: 'Breathwork & Coaching',
    bio: 'Co-fundadora de Quito Life Center y facilitadora certificada de Breathwork. Acompaña sesiones de respiración consciente orientadas a la calma, claridad y bienestar integral.'
  }
};

const horarioSemanal = [
  {
    dia: 'LUN',
    diaNombre: 'Lunes',
    diaNum: 1,
    clases: [
      { id: 'lun-1', nombre: 'VINYASA', hora: '6:15 - 7:15 PM', horaInicio: 18, minInicio: 15, profesor: 'Prof. Isa Ch.', online: false, cupoMax: 8 },
      { id: 'lun-2', nombre: 'VINYASA', hora: '7:30 - 8:30 PM', horaInicio: 19, minInicio: 30, profesor: 'Prof. Yadu', online: true, cupoMax: 8 }
    ]
  },
  {
    dia: 'MAR',
    diaNombre: 'Martes',
    diaNum: 2,
    clases: [
      { id: 'mar-1', nombre: 'VINYASA', hora: '6:15 - 7:15 PM', horaInicio: 18, minInicio: 15, profesor: 'Prof. Naty', online: true, cupoMax: 8 },
      { id: 'mar-2', nombre: 'VINYASA', hora: '7:30 - 8:30 PM', horaInicio: 19, minInicio: 30, profesor: 'Prof. Maria Elissa', online: true, cupoMax: 8 }
    ]
  },
  {
    dia: 'MIE',
    diaNombre: 'Miércoles',
    diaNum: 3,
    clases: [
      { id: 'mie-1', nombre: 'YOGA SUAVE', hora: '9:00 - 10:00 AM', horaInicio: 9, minInicio: 0, profesor: 'Prof. Yadu', online: true, cupoMax: 8 },
      { id: 'mie-2', nombre: 'VINYASA', hora: '6:15 - 7:15 PM', horaInicio: 18, minInicio: 15, profesor: 'Prof. Yadu', online: true, cupoMax: 8 },
      { id: 'mie-3', nombre: 'VINYASA', hora: '7:30 - 8:30 PM', horaInicio: 19, minInicio: 30, profesor: 'Prof. Yadu', online: true, cupoMax: 8 }
    ]
  },
  {
    dia: 'JUE',
    diaNombre: 'Jueves',
    diaNum: 4,
    clases: [
      { id: 'jue-1', nombre: 'VINYASA', hora: '6:15 - 7:15 PM', horaInicio: 18, minInicio: 15, profesor: 'Prof. Mariale C.', online: true, cupoMax: 8 },
      { id: 'jue-2', nombre: 'VINYASA', hora: '7:30 - 8:30 PM', horaInicio: 19, minInicio: 30, profesor: 'Prof. Yadu', online: true, cupoMax: 8 }
    ]
  },
  {
    dia: 'VIE',
    diaNombre: 'Viernes',
    diaNum: 5,
    clases: [
      { id: 'vie-1', nombre: 'VINYASA', hora: '6:15 - 7:30 PM', horaInicio: 18, minInicio: 15, profesor: 'Prof. Yadu', online: true, cupoMax: 8 }
    ]
  },
  {
    dia: 'SAB',
    diaNombre: 'Sábado',
    diaNum: 6,
    clases: [
      { id: 'sab-1', nombre: 'BREATHWORK', hora: '8:00 - 9:00 AM', horaInicio: 8, minInicio: 0, profesor: 'Prof. Priscila', online: true, cupoMax: 8 },
      { id: 'sab-2', nombre: 'VINYASA', hora: '9:00 - 10:00 AM', horaInicio: 9, minInicio: 0, profesor: 'Prof. Yadu', online: true, cupoMax: 8 }
    ]
  }
];

const contenedorHorario = document.getElementById('horario-grid');
const botonesFiltro = document.querySelectorAll('.filtro-btn');

// Modal de formulario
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

// Modal de confirmación (Ticket)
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

// Modal de perfil del profesor
const modalProfesor = document.getElementById('modal-profesor');
const btnCerrarProfesor = document.getElementById('cerrar-profesor');
const btnCerrarProfInferior = document.getElementById('btn-cerrar-prof-inferior');
const profAvatar = document.getElementById('prof-avatar');
const profNombre = document.getElementById('prof-nombre');
const profEspecialidad = document.getElementById('prof-especialidad');
const profBio = document.getElementById('prof-bio');

let claseActiva = null;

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

  // 1. Enlace directo a WhatsApp
  const telefonoEscuela = '593984772620';
  const mensajeWA = `¡Hola Quito Life Center! Confirmo mi reserva:\n\n` +
    `• Código: ${reserva.codigo}\n` +
    `• Nombre: ${reserva.nombre}\n` +
    `• WhatsApp: ${reserva.whatsapp}\n` +
    `• Clase: ${reserva.clase.nombre}\n` +
    `• Día y hora: ${reserva.diaNombre}, ${reserva.clase.hora}\n` +
    `• Profesor: ${reserva.clase.profesor}`;

  btnWhatsappConfirmar.href = `https://wa.me/${telefonoEscuela}?text=${encodeURIComponent(mensajeWA)}`;

  // 2. Enlace directo a Google Calendar
  const ahora = new Date();
  const inicio = new Date(ahora);
  let diff = reserva.diaNum - ahora.getDay();
  if (diff < 0) diff += 7;
  inicio.setDate(ahora.getDate() + diff);
  inicio.setHours(reserva.clase.horaInicio, reserva.clase.minInicio, 0, 0);

  const fin = new Date(inicio.getTime() + 60 * 60 * 1000);
  const formatoGoogleCal = (f) => f.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  const tituloEvento = encodeURIComponent(`Clase ${reserva.clase.nombre} - Quito Life Center`);
  const detallesEvento = encodeURIComponent(
    `${reserva.clase.profesor} | Código de reserva: ${reserva.codigo}\nModalidad: ${reserva.clase.online ? 'Presencial + Online' : 'Presencial'}`
  );
  const lugarEvento = encodeURIComponent('Quito Life Center');
  const fechasEvento = `${formatoGoogleCal(inicio)}/${formatoGoogleCal(fin)}`;

  btnAgregarCalendario.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${tituloEvento}&dates=${fechasEvento}&details=${detallesEvento}&location=${lugarEvento}`;

  modalConfirmacion.classList.remove('oculto');
}

function cerrarConfirmacion() {
  modalConfirmacion.classList.add('oculto');
}

// Eventos de cierre de modales
btnCerrarModal.addEventListener('click', cerrarModal);
modal.addEventListener('click', (e) => { if (e.target === modal) cerrarModal(); });

btnCerrarConfirmacion.addEventListener('click', cerrarConfirmacion);
btnVolverHorario.addEventListener('click', cerrarConfirmacion);
modalConfirmacion.addEventListener('click', (e) => { if (e.target === modalConfirmacion) cerrarConfirmacion(); });

btnCerrarProfesor.addEventListener('click', cerrarPerfilProfesor);
btnCerrarProfInferior.addEventListener('click', cerrarPerfilProfesor);
modalProfesor.addEventListener('click', (e) => { if (e.target === modalProfesor) cerrarPerfilProfesor(); });

// Función que dibuja el horario según el filtro seleccionado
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

      const claveCupos = `qlc_cupos_${clase.id}`;
      const guardados = localStorage.getItem(claveCupos);
      const cuposIniciales = guardados !== null ? parseInt(guardados) : clase.cupoMax;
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

      const datosClase = {
        dia: bloque.dia,
        diaNombre: bloque.diaNombre,
        diaNum: bloque.diaNum,
        clase,
        cuposEl,
        claveCupos,
        actualizarBoton
      };

      btnReservar.addEventListener('click', () => {
        const actuales = parseInt(cuposEl.textContent);
        if (!cerradaPorTiempo && actuales > 0) {
          abrirModal(datosClase);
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

// Activación de botones de filtro
botonesFiltro.forEach((btn) => {
  btn.addEventListener('click', () => {
    botonesFiltro.forEach((b) => b.classList.remove('activo'));
    btn.classList.add('activo');
    renderizarHorario(btn.dataset.filtro);
  });
});

// Carga inicial del horario completo
renderizarHorario('todas');

// Envío del formulario (modo prueba local si se abre con file://, FormSubmit real en servidor)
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
    if (!esArchivoLocal) {
      const respuesta = await fetch(`https://formsubmit.co/ajax/${CORREO_ESCUELA}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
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
      });

      if (!respuesta.ok) throw new Error('Error al enviar');
    }

    let actuales = parseInt(claseActiva.cuposEl.textContent);
    if (actuales > 0) {
      actuales -= 1;
      claseActiva.cuposEl.textContent = actuales;
      localStorage.setItem(claseActiva.claveCupos, actuales);
      claseActiva.actualizarBoton(actuales);
    }

    const reservaConfirmada = {
      ...claseActiva,
      nombre,
      correo,
      whatsapp,
      codigo
    };

    cerrarModal();
    mostrarConfirmacion(reservaConfirmada);
  } catch (error) {
    alert('Hubo un problema al enviar tu reserva. Intenta de nuevo en unos segundos.');
    btnConfirmarModal.disabled = false;
    btnConfirmarModal.textContent = 'Confirmar espacio';
  }
});