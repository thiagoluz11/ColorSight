/* ═══════════════════════════════════════════
   JS/VIEWS/registo.js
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
      <h3 class="cs-modal-title">Registo Falhou</h3>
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
      <h3 class="cs-modal-title">Conta Criada!</h3>
      <p class="cs-modal-text">${mensagem}</p>
      <button class="cs-modal-btn">Continuar →</button>
    </div>`;
  document.body.appendChild(overlay);
  setTimeout(() => overlay.classList.add('active'), 10);
  overlay.querySelector('.cs-modal-btn').addEventListener('click', () => {
    overlay.classList.remove('active');
    setTimeout(() => { overlay.remove(); if (onConfirm) onConfirm(); }, 300);
  });
}

/* ── Checkboxes daltonismo ── */
const checkSim = document.getElementById('daltonismo-sim');
const checkNao = document.getElementById('daltonismo-nao');
const labelSim = document.getElementById('label-sim');
const labelNao = document.getElementById('label-nao');
const tipoContainer = document.getElementById('tipo-daltonismo-container');

checkSim.addEventListener('change', () => {
  if (checkSim.checked) { 
    checkNao.checked = false; 
    labelNao.classList.remove('selected'); 
  }
  labelSim.classList.toggle('selected', checkSim.checked);
  if (tipoContainer) {
    tipoContainer.style.display = checkSim.checked ? 'block' : 'none';
  }
});
checkNao.addEventListener('change', () => {
  if (checkNao.checked) { 
    checkSim.checked = false; 
    labelSim.classList.remove('selected'); 
  }
  labelNao.classList.toggle('selected', checkNao.checked);
  if (tipoContainer) {
    tipoContainer.style.display = 'none';
    const selectTipo = document.getElementById('tipo-daltonismo');
    if (selectTipo) selectTipo.value = '';
  }
});

/* ── Form ── */
const btnRegistar = document.getElementById('btn-criar');

function tentarRegistar() {
  const nome      = document.getElementById('nome').value.trim();
  const email     = document.getElementById('email').value.trim();
  const password  = document.getElementById('password').value;
  const daltonismo = checkSim.checked ? true : checkNao.checked ? false : null;

  if (!nome || !email || !password) { mostrarModalErro('Preenche todos os campos.'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))  { mostrarModalErro('Introduz um email válido.'); return; }
  if (password.length < 6)  { mostrarModalErro('A palavra-passe deve ter pelo menos 6 caracteres.'); return; }
  if (daltonismo === null)   { mostrarModalErro('Indica se és daltónico ou não.'); return; }

  let tipo = null;
  let heroi = null;
  let nivel1Completo = false;
  let nivel2Completo = false;
  let nivel3Completo = false;

  if (daltonismo === true) {
    const selectTipo = document.getElementById('tipo-daltonismo');
    tipo = selectTipo ? selectTipo.value : '';
    if (!tipo) {
      mostrarModalErro('Por favor, seleciona o teu tipo de daltonismo.');
      return;
    }
    
    // Mapeamento de tipo para o seu respetivo herói
    if (tipo === 'Protanopia') heroi = 'Pyron';
    else if (tipo === 'Deuteranomalia') heroi = 'Sylvaris';
    else if (tipo === 'Tritanopia') heroi = 'Aqualis';
    else if (tipo === 'Acromatopsia') heroi = 'Noctis';
    
    // Desbloqueia os níveis já que o utilizador já sabe a sua condição
    nivel1Completo = true;
    nivel2Completo = true;
    nivel3Completo = true;
  } else {
    tipo = 'Visão cromática normal';
    heroi = 'Chromis';
  }

  try {
    const novoUser = Utilizador.registar({ 
      nome, email, password, daltonismo, tipo, heroi,
      nivel1Completo, nivel2Completo, nivel3Completo 
    });
    Utilizador.guardarSessao(novoUser);
    
    mostrarModalSucesso(`Bem-vindo ao ColorSight, ${novoUser.nome}!`, () => {
      window.location.href = '../HTML/PaginaPosLogin.html';
    });
  } catch (err) {
    mostrarModalErro(err.message || 'Erro ao criar conta. Tenta novamente.');
  }
}

if (btnRegistar) {
  btnRegistar.addEventListener('click', tentarRegistar);
}
const passwordInput = document.getElementById('password');
if (passwordInput) {
  passwordInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') tentarRegistar();
  });
}