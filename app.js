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
  modalTitulo.textContent = `Reservar: ${datos.clase.nombre}`; modalInfo.textContent = `${datos.diaNombre} · ${datos.clase.hora} ·${datos.clase.profesor}`;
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
  ticketPill.textContent = `${reserva.dia} ·${reserva.clase.hora.split(' - ')[0]}`;
  ticketFechaHora.textContent = `${reserva.diaNombre}, Enero 2027 ·${reserva.clase.hora}`;
  ticketModalidad.textContent = reserva.clase.online
    ? 'Presencial + Online · Semi-personalizado (1 a 8 personas)'
    : 'Presencial · Semi-personalizado (1 a 8 personas)';
  ticketCodigo.textContent = reserva.codigo;

  const telefonoEscuela = '593984772620';
  const mensajeWA = `¡Hola Quito Life Center! Confirmo mi reserva:\n\n` +
    `• Código: ${reserva.codigo}\n` + `• Nombre: ${reserva.nombre}\n` +
    `• WhatsApp: ${reserva.whatsapp}\n` + `• Clase: ${reserva.clase.nombre}\n` +
    `• Día y hora: ${reserva.diaNombre}, ${reserva.clase.hora}\n` + `• Profesor: ${reserva.clase.profesor}`;
  btnWhatsappConfirmar.href = `