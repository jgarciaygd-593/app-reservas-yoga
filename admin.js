const SUPABASE_URL = 'https://ppsgicxsjgyugkqlvjir.supabase.co';
const SUPABASE_KEY = 'sb_publishable_h66xf4Fz9KckLofN-wslwQ_ONocEoPS';
const CORREOS_ADMIN = ['j.garcia.ygd@gmail.com'];
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const vistaLogin = document.getElementById('vista-login');
const vistaPanel = document.getElementById('vista-panel');
const formLogin = document.getElementById('form-login');
const loginError = document.getElementById('login-error');
const inputEmail = document.getElementById('login-email');
const inputPass = document.getElementById('login-pass');
const chkRecordar = document.getElementById('login-recordar');
const STORAGE_EMAIL_KEY = 'qlc_admin_email';

const adminUsuario = document.getElementById('admin-usuario');
const btnLogout = document.getElementById('btn-logout');
const contenido = document.getElementById('contenido-admin');
const tabs = document.querySelectorAll('[data-tab]');

const DIAS_INFO = {
  LUN: { nombre: 'Lunes', num: 1 },
  MAR: { nombre: 'Martes', num: 2 },
  MIE: { nombre: 'Miércoles', num: 3 },
  JUE: { nombre: 'Jueves', num: 4 },
  VIE: { nombre: 'Viernes', num: 5 },
  SAB: { nombre: 'Sábado', num: 6 },
  DOM: { nombre: 'Domingo', num: 0 }
};

let tabActual = 'reservas';
let clasesMap = {};
let listaProfes = [];

function cargarCorreoGuardado() {
  const emailGuardado = localStorage.getItem(STORAGE_EMAIL_KEY);
  if (emailGuardado) {
    inputEmail.value = emailGuardado;
    chkRecordar.checked = true;
    inputPass.focus();
  }
}

async function iniciar() {
  cargarCorreoGuardado();
  const { data: { session } } = await sb.auth.getSession();
  if (session) {
    mostrarPanel(session.user);
  } else {
    vistaLogin.classList.remove('oculto');
    vistaPanel.classList.add('oculto');
  }
}

function mostrarPanel(user) {
  const email = (user.email || '').toLowerCase();
  if (!CORREOS_ADMIN.includes(email)) {
    sb.auth.signOut();
    loginError.textContent = 'Acceso denegado: esta cuenta no tiene permisos de administrador.';
    vistaPanel.classList.add('oculto');
    vistaLogin.classList.remove('oculto');
    return;
  }
  vistaLogin.classList.add('oculto');
  vistaPanel.classList.remove('oculto');
  adminUsuario.textContent = `Sesión iniciada como ${user.email}`;
  cargarTab(tabActual);
}
formLogin.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.textContent = '';
  const email = inputEmail.value.trim();
  const password = inputPass.value;

  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) {
    loginError.textContent = `Error: ${error.message}`;
    return;
  }

  if (chkRecordar.checked) {
    localStorage.setItem(STORAGE_EMAIL_KEY, email);
  } else {
    localStorage.removeItem(STORAGE_EMAIL_KEY);
  }

  mostrarPanel(data.user);
});

btnLogout.addEventListener('click', async () => {
  await sb.auth.signOut();
  inputPass.value = '';
  cargarCorreoGuardado();
  vistaPanel.classList.add('oculto');
  vistaLogin.classList.remove('oculto');
});

tabs.forEach((btn) => {
  btn.addEventListener('click', () => {
    tabs.forEach((b) => b.classList.remove('activo'));
    btn.classList.add('activo');
    tabActual = btn.dataset.tab;
    cargarTab(tabActual);
  });
});

async function cargarTab(tab) {
  contenido.innerHTML = '<p class="sin-resultados">Cargando...</p>';
  if (tab === 'reservas') return cargarReservas();
  if (tab === 'clases') return cargarClases();
  if (tab === 'profesores') return cargarProfesores();
}

// ===== FUNCIÓN: EXPORTAR RESERVAS A CSV / EXCEL =====
function escaparCSV(valor) {
  const texto = String(valor ?? '');
  return `"${texto.replace(/"/g, '""')}"`;
}

function exportarReservasCSV(listaReservas, filtroDia) {
  if (!listaReservas || listaReservas.length === 0) {
    alert('No hay reservas en la vista actual para exportar.');
    return;
  }

  const encabezados = [
    'Código',
    'Tipo',
    'Fecha de Clase',
    'Alumno',
    'Correo',
    'WhatsApp',
    'Día',
    'Horario',
    'Clase',
    'Profesor',
    'Fecha de Registro'
  ];

  const filas = listaReservas.map((r) => {
    const clase = clasesMap[r.clase_id] || { nombre: r.clase_id, dia: '', hora: '', profesor: '' };
    const esPrueba = (r.codigo || '').startsWith('QLC-P-');
    const fechaReg = r.fecha_registro ? new Date(r.fecha_registro).toLocaleString('es-EC') : '';

    return [
      escaparCSV(r.codigo),
      escaparCSV(esPrueba ? 'Clase de Prueba Gratis' : 'Reserva Regular'),
      escaparCSV(r.fecha_clase || 'Anterior'),
      escaparCSV(r.nombre_alumno),
      escaparCSV(r.correo_alumno),
      escaparCSV(r.whatsapp_alumno),
      escaparCSV(clase.dia),
      escaparCSV(clase.hora),
      escaparCSV(clase.nombre),
      escaparCSV(clase.profesor || ''),
      escaparCSV(fechaReg)
    ].join(',');
  });

  const contenidoCSV = '\uFEFF' + [encabezados.map(escaparCSV).join(','), ...filas].join('\r\n');
  const blob = new Blob([contenidoCSV], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const hoy = new Date().toISOString().slice(0, 10);
  const sufijoDia = filtroDia && filtroDia !== 'TODOS' ? `_${filtroDia}` : '';
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `reservas_qlc_${hoy}${sufijoDia}.csv`;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
}

// ===== PESTAÑA 1: RESERVAS CON FILTROS, FECHA Y EXPORTACIÓN CSV =====
async function cargarReservas() {
  const [resClases, resReservas] = await Promise.all([
    sb.from('clases').select('id, nombre, dia, hora, profesor').order('orden', { ascending: true }),
    sb.from('reservas').select('*').order('fecha_clase', { ascending: false }).order('fecha_registro', { ascending: false })
  ]);

  if (resReservas.error) {
    contenido.innerHTML = `<p class="sin-resultados">Error: ${resReservas.error.message}</p>`;
    return;
  }

  const clases = resClases.data || [];
  const reservas = resReservas.data || [];
  let reservasVisibles = [];
  clasesMap = {};
  clases.forEach((c) => { clasesMap[c.id] = c; });

  contenido.innerHTML = `
    <div class="admin-filtros" style="display:flex; flex-wrap:wrap; gap:0.6rem; align-items:center; justify-content:space-between;">
      <div style="display:flex; flex-wrap:wrap; gap:0.6rem; flex:1;">
        <select id="filtro-res-dia" class="admin-select">
          <option value="TODOS">Todos los días</option>
          <option value="LUN">Lunes</option>
          <option value="MAR">Martes</option>
          <option value="MIE">Miércoles</option>
          <option value="JUE">Jueves</option>
          <option value="VIE">Viernes</option>
          <option value="SAB">Sábado</option>
          <option value="DOM">Domingo</option>
        </select>
        <select id="filtro-res-clase" class="admin-select">
          <option value="TODAS">Todas las clases</option>
          ${clases.map((c) => `<option value="${c.id}">${c.dia} ${c.hora} — ${c.nombre}</option>`).join('')}
        </select>
      </div>
      <button id="btn-exportar-csv" class="btn-confirmar" type="button" style="margin-top:0; padding:0.65rem 1.1rem; font-size:0.82rem; white-space:nowrap;">
        Exportar CSV / Excel
      </button>
    </div>
    <div id="lista-reservas-filtrada" class="admin-lista" style="margin-top:0.25rem;"></div>
  `;

  const selDia = document.getElementById('filtro-res-dia');
  const selClase = document.getElementById('filtro-res-clase');
  const btnExportar = document.getElementById('btn-exportar-csv');
  const listaDiv = document.getElementById('lista-reservas-filtrada');

  function pintarReservas() {
    const fDia = selDia.value;
    const fClase = selClase.value;
    reservasVisibles = reservas.filter((r) => {
      const c = clasesMap[r.clase_id] || {};
      if (fDia !== 'TODOS' && c.dia !== fDia) return false;
      if (fClase !== 'TODAS' && r.clase_id !== fClase) return false;
      return true;
    });

    if (!reservasVisibles.length) {
      listaDiv.innerHTML = '<p class="sin-resultados">No hay reservas para este filtro.</p>';
      return;
    }

    listaDiv.innerHTML = '';
    reservasVisibles.forEach((r) => {
      const clase = clasesMap[r.clase_id] || { nombre: r.clase_id, dia: '', hora: '' };
      const waNum = (r.whatsapp_alumno || '').replace(/\D/g, '');
      const waLink = waNum.startsWith('593') ? waNum : `593${waNum.replace(/^0/, '')}`;
      const esPrueba = (r.codigo || '').startsWith('QLC-P-');
      const badgePrueba = esPrueba
        ? `<span style="background:#25d366; color:#0e1f14; font-size:0.65rem; font-weight:800; padding:0.15rem 0.5rem; border-radius:999px; margin-left:0.4rem; vertical-align:middle;">PRUEBA GRATIS</span>`
        : '';
      const fechaTexto = r.fecha_clase ? `📅 ${r.fecha_clase}` : 'Anterior';

      const item = document.createElement('div');
      item.className = 'admin-item';
      item.innerHTML = `
        <div class="admin-item-info">
          <h3>${r.nombre_alumno} · <span style="color: var(--dorado);">${r.codigo}</span>${badgePrueba}</h3>
          <p>${fechaTexto} · ${clase.dia} ${clase.hora} — <strong>${clase.nombre}</strong></p>
          <p>${r.correo_alumno} · WhatsApp: ${r.whatsapp_alumno}</p>
        </div>
        <div class="admin-item-acciones">
          <a class="btn-wa-mini" href="https://wa.me/${waLink}" target="_blank" rel="noopener">WhatsApp</a>
          <button class="btn-peligro" type="button">Cancelar</button>
        </div>
      `;
      item.querySelector('.btn-peligro').addEventListener('click', async () => {
        if (!confirm(`¿Cancelar la reserva de ${r.nombre_alumno} (${r.codigo})?`)) return;
        const { error } = await sb.from('reservas').delete().eq('id', r.id);
        if (error) return alert(`Error: ${error.message}`);
        cargarReservas();
      });
      listaDiv.appendChild(item);
    });
  }

  selDia.addEventListener('change', pintarReservas);
  selClase.addEventListener('change', pintarReservas);
  btnExportar.addEventListener('click', () => exportarReservasCSV(reservasVisibles, selDia.value));
  pintarReservas();
}

// ===== PESTAÑA 2: CLASES Y CUPOS =====
async function cargarClases() {
  const [resProfes, resClases] = await Promise.all([
    sb.from('profesores').select('nombre').order('id', { ascending: true }),
    sb.from('clases').select('*').order('orden', { ascending: true })
  ]);

  if (resClases.error) {
    contenido.innerHTML = `<p class="sin-resultados">Error: ${resClases.error.message}</p>`;
    return;
  }

  listaProfes = (resProfes.data || []).map((p) => p.nombre);
  const clases = resClases.data || [];
  const opcionesProfes = (seleccionado) =>
    listaProfes.map((n) => `<option value="${n}" ${n === seleccionado ? 'selected' : ''}>${n}</option>`).join('');

  contenido.innerHTML = `
    <div class="admin-form-box">
      <h3>+ Crear nueva clase</h3>
      <form id="form-nueva-clase">
        <div class="admin-grid-form">
          <div>
            <label class="campo-label">Día</label>
            <select id="nc-dia" class="admin-select">
              <option value="LUN">Lunes</option>
              <option value="MAR">Martes</option>
              <option value="MIE">Miércoles</option>
              <option value="JUE">Jueves</option>
              <option value="VIE">Viernes</option>
              <option value="SAB">Sábado</option>
              <option value="DOM">Domingo</option>
            </select>
          </div>
          <div>
            <label class="campo-label">Nombre de la clase</label>
            <input id="nc-nombre" class="admin-input" placeholder="Ej. VINYASA" required>
          </div>
          <div>
            <label class="campo-label">Horario visible</label>
            <input id="nc-hora" class="admin-input" placeholder="Ej. 6:15 - 7:15 PM" required>
          </div>
          <div>
            <label class="campo-label">Hora inicio (24h)</label>
            <input id="nc-hora-inicio" type="number" class="admin-input" min="5" max="22" value="18" required>
          </div>
          <div>
            <label class="campo-label">Minuto inicio</label>
            <input id="nc-min-inicio" type="number" class="admin-input" min="0" max="59" value="15" required>
          </div>
          <div>
            <label class="campo-label">Profesor</label>
            <select id="nc-profesor" class="admin-select">${opcionesProfes(listaProfes[0])}</select>
          </div>
          <div>
            <label class="campo-label">Cupo máximo</label>
            <input id="nc-cupo" type="number" class="admin-input" min="1" max="50" value="8" required>
          </div>
          <div style="display:flex; align-items:flex-end; padding-bottom:0.4rem;">
            <label class="campo-inline">
              <input type="checkbox" id="nc-online" checked> Transmisión Online
            </label>
          </div>
        </div>
        <button type="submit" class="btn-confirmar btn-guardar-mini" style="margin-top:0.9rem;">Agregar clase</button>
      </form>
    </div>
    <div id="lista-clases-edit" class="admin-lista" style="margin-top:0;"></div>
  `;

  document.getElementById('form-nueva-clase').addEventListener('submit', async (e) => {
    e.preventDefault();
    const dia = document.getElementById('nc-dia').value;
    const diaData = DIAS_INFO[dia];
    const id = `${dia.toLowerCase()}-${Date.now().toString().slice(-4)}`;
    const nuevaClase = {
      id,
      dia,
      dia_nombre: diaData.nombre,
      dia_num: diaData.num,
      nombre: document.getElementById('nc-nombre').value.trim().toUpperCase(),
      hora: document.getElementById('nc-hora').value.trim(),
      hora_inicio: parseInt(document.getElementById('nc-hora-inicio').value, 10),
      min_inicio: parseInt(document.getElementById('nc-min-inicio').value, 10),
      profesor: document.getElementById('nc-profesor').value,
      cupo_max: parseInt(document.getElementById('nc-cupo').value, 10) || 8,
      online: document.getElementById('nc-online').checked,
      orden: clases.length + 1
    };

    const { error } = await sb.from('clases').insert(nuevaClase);
    if (error) return alert(`Error al crear clase: ${error.message}`);
    alert('Clase creada correctamente.');
    cargarClases();
  });

  const listaDiv = document.getElementById('lista-clases-edit');
  clases.forEach((c) => {
    const item = document.createElement('div');
    item.className = 'admin-item admin-item-col';
    item.innerHTML = `
      <div class="admin-grid-form" style="align-items:end;">
        <div>
          <label class="campo-label">${c.dia} · Nombre</label>
          <input class="admin-input inp-nombre" value="${c.nombre}">
        </div>
        <div>
          <label class="campo-label">Horario</label>
          <input class="admin-input inp-hora" value="${c.hora}">
        </div>
        <div>
          <label class="campo-label">Profesor</label>
          <select class="admin-select sel-prof">${opcionesProfes(c.profesor)}</select>
        </div>
        <div class="admin-item-acciones" style="padding-bottom:0.2rem;">
          <label class="campo-inline">Online <input type="checkbox" class="chk-online" ${c.online ? 'checked' : ''}></label>
          <label class="campo-inline">Cupo <input type="number" class="inp-cupo" min="1" max="50" value="${c.cupo_max}"></label>
        </div>
      </div>
      <div class="admin-item-acciones" style="justify-content:flex-end; margin-top:0.2rem;">
        <button class="btn-peligro btn-borrar-clase" type="button">Eliminar</button>
        <button class="btn-confirmar btn-guardar-mini btn-guardar-clase" type="button">Guardar cambios</button>
      </div>
    `;

    item.querySelector('.btn-guardar-clase').addEventListener('click', async () => {
      const cambios = {
        nombre: item.querySelector('.inp-nombre').value.trim().toUpperCase(),
        hora: item.querySelector('.inp-hora').value.trim(),
        profesor: item.querySelector('.sel-prof').value,
        online: item.querySelector('.chk-online').checked,
        cupo_max: parseInt(item.querySelector('.inp-cupo').value, 10) || 8
      };
      const { error } = await sb.from('clases').update(cambios).eq('id', c.id);
      if (error) return alert(`Error: ${error.message}`);
      alert(`Clase ${c.dia} (${cambios.hora}) actualizada.`);
    });

    item.querySelector('.btn-borrar-clase').addEventListener('click', async () => {
      if (!confirm(`¿Eliminar la clase ${c.dia} ${c.nombre} (${c.hora})? También se borrarán sus reservas.`)) return;
      const { error } = await sb.from('clases').delete().eq('id', c.id);
      if (error) return alert(`Error: ${error.message}`);
      cargarClases();
    });

    listaDiv.appendChild(item);
  });
}

// ===== PESTAÑA 3: PROFESORES =====
async function cargarProfesores() {
  const { data, error } = await sb.from('profesores').select('*').order('id', { ascending: true });
  if (error) {
    contenido.innerHTML = `<p class="sin-resultados">Error: ${error.message}</p>`;
    return;
  }

  contenido.innerHTML = '';
  data.forEach((p) => {
    const item = document.createElement('div');
    item.className = 'admin-item admin-item-col';
    item.innerHTML = `
      <div class="admin-item-info">
        <h3>${p.nombre} (${p.iniciales})</h3>
      </div>
      <div>
        <label class="campo-label">Especialidad</label>
        <input class="admin-input inp-esp" value="${p.especialidad}">
      </div>
      <div>
        <label class="campo-label">Biografía</label>
        <textarea class="admin-textarea inp-bio">${p.bio}</textarea>
      </div>
      <div class="admin-item-acciones" style="justify-content:flex-end;">
        <button class="btn-confirmar btn-guardar-mini btn-guardar-prof" type="button">Guardar perfil</button>
      </div>
    `;

    item.querySelector('.btn-guardar-prof').addEventListener('click', async () => {
      const especialidad = item.querySelector('.inp-esp').value.trim();
      const bio = item.querySelector('.inp-bio').value.trim();
      const { error: errUpd } = await sb.from('profesores').update({ especialidad, bio }).eq('id', p.id);
      if (errUpd) return alert(`Error: ${errUpd.message}`);
      alert(`Perfil de ${p.nombre} actualizado.`);
    });

    contenido.appendChild(item);
  });
}

iniciar();