/* ═══════════════════════════════════════════
   JS/VIEWS/registo.js
   Lógica da página de registo
═══════════════════════════════════════════ */

import Utilizador from '../MODELS/Utilizador.js';

/* ── Elementos ── */
const inputNome      = document.getElementById('nome');
const inputEmail     = document.getElementById('email');
const inputPassword  = document.getElementById('password');
const checkSim       = document.getElementById('daltonismo-sim');
const checkNao       = document.getElementById('daltonismo-nao');
const btnCriar       = document.getElementById('btn-criar');
const msgErro        = document.getElementById('msg-erro');
const msgSucesso     = document.getElementById('msg-sucesso');

/* ── Se já autenticado, redireciona ── */
if (Utilizador.estaAutenticado()) {
  window.location.href = '../HTML/PaginaPosLogin.html';
}

/* ── Checkboxes mutuamente exclusivos ── */
checkSim.addEventListener('change', () => { if (checkSim.checked) checkNao.checked = false; });
checkNao.addEventListener('change', () => { if (checkNao.checked) checkSim.checked = false; });

/* ── Mostra erro ── */
function mostrarErro(texto) {
  msgErro.textContent = texto;
  msgErro.style.display = 'flex';
  msgSucesso.style.display = 'none';
}

/* ── Mostra sucesso ── */
function mostrarSucesso(texto) {
  msgSucesso.textContent = texto;
  msgSucesso.style.display = 'flex';
  msgErro.style.display = 'none';
}

/* ── Limpa erros ao digitar ── */
[inputNome, inputEmail, inputPassword].forEach(input => {
  input.addEventListener('input', () => { msgErro.style.display = 'none'; });
});

/* ── Submissão ── */
btnCriar.addEventListener('click', async () => {
  const nome      = inputNome.value.trim();
  const email     = inputEmail.value.trim();
  const password  = inputPassword.value;
  const daltonismo = checkSim.checked ? 'Sim' : checkNao.checked ? 'Não' : null;

  /* validações */
  if (!nome || !email || !password) {
    mostrarErro('Preenche todos os campos obrigatórios.');
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    mostrarErro('Introduz um email válido.');
    return;
  }

  if (password.length < 6) {
    mostrarErro('A palavra-passe deve ter pelo menos 6 caracteres.');
    return;
  }

  if (!daltonismo) {
    mostrarErro('Indica se tens daltonismo diagnosticado.');
    return;
  }

  /* loading */
  btnCriar.textContent = 'A registar…';
  btnCriar.disabled = true;

  try {
    const novoUser = await Utilizador.registar({ nome, email, password, daltonismo });

    Utilizador.guardarSessao(novoUser);
    mostrarSucesso(`Conta criada! Bem-vindo, ${novoUser.nome}! A redirecionar…`);

    setTimeout(() => {
      window.location.href = '../HTML/PaginaPosLogin.html';
    }, 1400);

  } catch (err) {
    mostrarErro(err.message || 'Erro ao criar conta. Tenta novamente.');
    btnCriar.textContent = 'Criar Conta →';
    btnCriar.disabled = false;
  }
});