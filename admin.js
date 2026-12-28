const SUPABASE_URL = 'https://ppsgicxsjgyugkqlvjir.supabase.co';
const SUPABASE_KEY = 'sb_publishable_h66xf4Fz9KckLofN-wslwQ_ONocEoPS';
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const vistaLogin = document.getElementById('vista-login');
const vistaPanel = document.getElementById('vista-panel');
const formLogin = document.getElementById('form-login');
const loginError = document.getElementById('login-error');
const adminUsuario = document.getElementById('admin-usuario');
const btnLogout = document.getElementById('btn-logout');
const contenido = document.getElementById('contenido-admin');
const tabs = document.querySelectorAll('[data-tab]');

let tabActual = 'reservas';
let clasesMap = {};

async function iniciar() {
  const { data: { session } } = await sb.auth.getSession();
  if (session) {
    mostrarPanel(session.user);
  } else {
    vistaLogin.classList.remove('oculto');
    vistaPanel.classList.add('oculto');
  }
}

function mostrarPanel(user) {
  vistaLogin.classList.add('oculto');
  vistaPanel.classList.remove('oculto');
  adminUsuario.textContent = `Sesión iniciada como ${user.email}`;
  cargarTab(tabActual);
}

formLogin.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.textContent = '';
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-pass').value;
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  if (error) {
    loginError.textContent = `Error: ${error.message}`;
    return;
  }
  mostrarPanel(data.user);
});

btnLogout.addEventListener('click', async () => {
  await sb.auth.signOut();
  formLogin.reset();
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

async function cargarReservas() {
  const [resClases, resReservas] = await Promise.all([
    sb.from('clases').select('id, nombre, dia, hora, profesor'),
    sb.from('reservas').select('*').order('fecha_registro', { ascending: false })
  ]);

  if (resReservas.error) {
    contenido.innerHTML = `<p class="sin-resultados">Error: ${resReservas.error.message}</p>`;
    return;
  }

  clasesMap = {};
  (resClases.data || []).forEach((c) => { clasesMap[c.id] = c; });

  if (!resReservas.data.length) {
    contenido.innerHTML = '<p class="sin-resultados">Aún no hay reservas registradas.</p>';
    return;
  }

  contenido.innerHTML = '';
  resReservas.data.forEach((r) => {
    const clase = clasesMap[r.clase_id] || { nombre: r.clase_id, dia: '', hora: '' };
    const waNum = (r.whatsapp_alumno || '').replace(/\D/g, '');
    const waLink = waNum.startsWith('593') ? waNum : `593${waNum.replace(/^0/, '')}`;
    const item = document.createElement('div');
    item.className = 'admin-item';
    item.innerHTML = `
      <div class="admin-item-info">
        <h3>${r.nombre_alumno} · <span style="color: var(--dorado);">${r.codigo}</span></h3>
        <p>${clase.dia} ${clase.hora} — <strong>${clase.nombre}</strong></p>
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
    contenido.appendChild(item);
  });
}

async function cargarClases() {
  const { data, error } = await sb.from('clases').select('*').order('orden', { ascending: true });
  if (error) {
    contenido.innerHTML = `<p class="sin-resultados">Error: ${error.message}</p>`;
    return;
  }

  contenido.innerHTML = '';
  data.forEach((c) => {
    const item = document.createElement('div');
    item.className = 'admin-item';
    item.innerHTML = `
      <div class="admin-item-info">
        <h3>${c.dia} · ${c.nombre} (${c.hora})</h3>
        <p>${c.profesor}</p>
      </div>
      <div class="admin-item-acciones">
        <label class="campo-inline">
          Online <input type="checkbox" class="chk-online" ${c.online ? 'checked' : ''}>
        </label>
        <label class="campo-inline">
          Cupo <input type="number" class="inp-cupo" min="1" max="50" value="${c.cupo_max}">
        </label>
        <button class="btn-confirmar" style="margin-top:0; padding:0.5rem 0.9rem; font-size:0.78rem;" type="button">Guardar</button>
      </div>
    `;
    item.querySelector('.btn-confirmar').addEventListener('click', async () => {
      const online = item.querySelector('.chk-online').checked;
      const cupo_max = parseInt(item.querySelector('.inp-cupo').value, 10) || 8;
      const { error: errUpd } = await sb.from('clases').update({ online, cupo_max }).eq('id', c.id);
      if (errUpd) return alert(`Error: ${errUpd.message}`);
      alert(`Clase ${c.dia} ${c.hora} actualizada.`);
    });
    contenido.appendChild(item);
  });
}

async function cargarProfesores() {
  const { data, error } = await sb.from('profesores').select('*').order('id', { ascending: true });
  if (error) {
    contenido.innerHTML = `<p class="sin-resultados">Error: ${error.message}</p>`;
    return;
  }

  contenido.innerHTML = '';
  data.forEach((p) => {
    const item = document.createElement('div');
    item.className = 'admin-item';
    item.innerHTML = `
      <div class="admin-item-info">
        <h3>${p.nombre} (${p.iniciales})</h3>
        <p style="color: var(--dorado);">${p.especialidad}</p>
        <p style="max-width: 680px; margin-top: 0.25rem;">${p.bio}</p>
      </div>
    `;
    contenido.appendChild(item);
  });
}

iniciar();