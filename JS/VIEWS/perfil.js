import Utilizador from '../MODELS/Utilizador.js';

/* ───────── UTILIZADOR LOGADO ───────── */

const user = Utilizador.getSessao();

if (!user) {
  window.location.href = '../HTML/login.html';
}

/* ───────── PERFIL ───────── */

const profileName = document.getElementById('profile-name');
const profileEmail = document.getElementById('profile-email');

if (profileName) {
  profileName.textContent = user.nome || 'Utilizador';
}

if (profileEmail) {
  profileEmail.textContent = user.email || 'Sem email';
}

/* ───────── USER CARD ───────── */

const dashboardUserName = document.getElementById('dashboard-user-name');

if (dashboardUserName) {
  dashboardUserName.textContent = user.nome;
}

/* ───────── FORM ───────── */

const form = document.getElementById('profile-form');

if (form) {

  const inputNome = document.getElementById('novo-nome');
  const inputEmail = document.getElementById('novo-email');

  inputNome.value = user.nome || '';
  inputEmail.value = user.email || '';

  form.addEventListener('submit', (e) => {

    e.preventDefault();

    user.nome = inputNome.value;
    user.email = inputEmail.value;

    sessionStorage.setItem('cs_user', JSON.stringify(user));

    alert('Perfil atualizado com sucesso!');

    location.reload();

  });

}

/* ───────── LOGOUT ───────── */

const logoutBtn = document.getElementById('logout-btn');

if (logoutBtn) {

  logoutBtn.addEventListener('click', (e) => {

    e.preventDefault();

    sessionStorage.removeItem('cs_user');

    window.location.href = '../HTML/login.html';

  });

}