/* ═══════════════════════════════════════════
   JS/VIEWS/login.js
═══════════════════════════════════════════ */
import Utilizador from '../MODELS/Utilizador.js';

if (Utilizador.estaAutenticado()) {
  window.location.href = '../HTML/PaginaPosLogin.html';
}

/* ── Modais ── */
function mostrarModalErro(mensagem) {
  const overlay = document.createElement('div');
  overlay.className = 'cs-modal-overlay';
  overlay.innerHTML = `
    <div class="cs-modal-card">
      <div class="cs-modal-icon erro"><i class="fa-solid fa-triangle-exclamation"></i></div>
      <h3 class="cs-modal-title">Acesso Falhou</h3>
      <p class="cs-modal-text">${mensagem}</p>
      <button class="cs-modal-btn">Tentar Novamente</button>
    </div>`;
  document.body.appendChild(overlay);
  setTimeout(() => overlay.classList.add('active'), 10);
  const fechar = () => { overlay.classList.remove('active'); setTimeout(() => overlay.remove(), 300); };
  overlay.querySelector('.cs-modal-btn').addEventListener('click', fechar);
  overlay.addEventListener('click', e => { if (e.target === overlay) fechar(); });
}

function mostrarModalSucesso(mensagem, onConfirm) {
  const overlay = document.createElement('div');
  overlay.className = 'cs-modal-overlay';
  overlay.innerHTML = `
    <div class="cs-modal-card">
      <div class="cs-modal-icon sucesso"><i class="fa-solid fa-circle-check"></i></div>
      <h3 class="cs-modal-title">Sessão Iniciada!</h3>
      <p class="cs-modal-text">${mensagem}</p>
      <button class="cs-modal-btn">Entrar →</button>
    </div>`;
  document.body.appendChild(overlay);
  setTimeout(() => overlay.classList.add('active'), 10);
  overlay.querySelector('.cs-modal-btn').addEventListener('click', () => {
    overlay.classList.remove('active');
    setTimeout(() => { overlay.remove(); if (onConfirm) onConfirm(); }, 300);
  });
}

/* ── Form ── */
const formEmail    = document.getElementById('email');
const formPassword = document.getElementById('password');
const btnEntrar    = document.getElementById('btn-entrar');

function tentarLogin() {
  const email    = formEmail.value.trim();
  const password = formPassword.value;

  if (!email || !password) { mostrarModalErro('Preenche todos os campos.'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { mostrarModalErro('Introduz um email válido.'); return; }

  const user = Utilizador.login(email, password);
  if (!user) { mostrarModalErro('Email ou palavra-passe incorretos.'); return; }

  Utilizador.guardarSessao(user);
  mostrarModalSucesso(`Bem-vindo de volta, ${user.nome}!`, () => {
    window.location.href = '../HTML/PaginaPosLogin.html';
  });
}

btnEntrar.addEventListener('click', tentarLogin);
formPassword.addEventListener('keydown', e => { if (e.key === 'Enter') tentarLogin(); });