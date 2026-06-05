/* ═══════════════════════════════════════════
   JS/VIEWS/login.js
   Lógica da página de login
═══════════════════════════════════════════ */

import Utilizador from '../MODELS/Utilizador.js';

/* ── Elementos ── */
const formEmail    = document.getElementById('email');
const formPassword = document.getElementById('password');
const btnEntrar    = document.getElementById('btn-entrar');
const msgErro      = document.getElementById('msg-erro');
const msgSucesso   = document.getElementById('msg-sucesso');

/* ── Se já está autenticado, redireciona ── */
if (Utilizador.estaAutenticado()) {
  window.location.href = '../HTML/PaginaPosLogin.html';
}

/* ── Mostra mensagem de erro ── */
function mostrarErro(texto) {
  msgErro.textContent = texto;
  msgErro.style.display = 'flex';
  msgSucesso.style.display = 'none';
  formEmail.parentElement.classList.toggle('input-error', texto.includes('email'));
  formPassword.parentElement.classList.toggle('input-error', texto.includes('senha') || texto.includes('palavra'));
}

/* ── Mostra mensagem de sucesso ── */
function mostrarSucesso(texto) {
  msgSucesso.textContent = texto;
  msgSucesso.style.display = 'flex';
  msgErro.style.display = 'none';
}

/* ── Limpa erros ao digitar ── */
[formEmail, formPassword].forEach(input => {
  input.addEventListener('input', () => {
    msgErro.style.display = 'none';
    input.parentElement.classList.remove('input-error');
  });
});

/* ── Submissão ── */
btnEntrar.addEventListener('click', async () => {
  const email    = formEmail.value.trim();
  const password = formPassword.value;

  /* validação básica */
  if (!email || !password) {
    mostrarErro('Preenche todos os campos.');
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    mostrarErro('Introduz um email válido.');
    return;
  }

  /* estado loading */
  btnEntrar.textContent = 'A verificar…';
  btnEntrar.disabled = true;

  try {
    const user = await Utilizador.loginComLocal(email, password);

    if (!user) {
      mostrarErro('Email ou palavra-passe incorretos.');
      btnEntrar.textContent = 'Entrar →';
      btnEntrar.disabled = false;
      return;
    }

    /* guarda sessão e redireciona */
    Utilizador.guardarSessao(user);
    mostrarSucesso(`Bem-vindo, ${user.nome}! A redirecionar…`);

    setTimeout(() => {
      window.location.href = '../HTML/PaginaPosLogin.html';
    }, 1200);

  } catch (err) {
    mostrarErro('Erro ao ligar ao servidor. Tenta novamente.');
    console.error(err);
    btnEntrar.textContent = 'Entrar →';
    btnEntrar.disabled = false;
  }
});

/* ── Enter no campo password faz login ── */
formPassword.addEventListener('keydown', e => {
  if (e.key === 'Enter') btnEntrar.click();
});