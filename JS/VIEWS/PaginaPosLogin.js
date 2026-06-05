import Utilizador from '../MODELS/Utilizador.js';

/* ───────── UTILIZADOR LOGADO ───────── */
const user = Utilizador.getSessao();

/* Se não houver utilizador → volta ao login */
if (!user) {
  window.location.href = '../HTML/login.html';
}

/* ───────── NOME NO HERO ───────── */
const welcomeName = document.getElementById('welcome-name');

if (welcomeName && user) {
  welcomeName.textContent = user.nome;
}

/* ───────── NOME NO SIDEBAR / HEADER ───────── */
const dashboardUserName = document.getElementById('dashboard-user-name');

if (dashboardUserName && user) {
  dashboardUserName.textContent = user.nome;
}