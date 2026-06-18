import Utilizador from '../MODELS/Utilizador.js';

/* ───────── UTILIZADOR LOGADO ───────── */
const user = Utilizador.getSessao();
if (!user) {
  window.location.href = '../HTML/login.html';
}

/* ───────── NAVEGAÇÃO ENTRE TABS ───────── */
const menuPerfil = document.getElementById('menu-perfil');
const menuAdmin = document.getElementById('menu-admin');
const tabVisaoGeral = document.getElementById('tab-visao-geral');
const tabEditarDados = document.getElementById('tab-editar-dados');
const tabAdministracao = document.getElementById('tab-administracao');
const btnHeaderEditar = document.getElementById('btn-header-editar');
const btnHeaderPerfil = document.getElementById('btn-header-perfil');

function switchTab(tabName) {
  if (tabName === 'perfil') {
    tabVisaoGeral.style.display = 'block';
    tabEditarDados.style.display = 'none';
    tabAdministracao.style.display = 'none';
    if (menuPerfil) menuPerfil.classList.add('active');
    if (menuAdmin) menuAdmin.classList.remove('active');
  } else if (tabName === 'editar') {
    tabVisaoGeral.style.display = 'none';
    tabEditarDados.style.display = 'block';
    tabAdministracao.style.display = 'none';
    if (menuPerfil) menuPerfil.classList.remove('active');
    if (menuAdmin) menuAdmin.classList.remove('active');
  } else if (tabName === 'admin') {
    tabVisaoGeral.style.display = 'none';
    tabEditarDados.style.display = 'none';
    tabAdministracao.style.display = 'block';
    if (menuPerfil) menuPerfil.classList.remove('active');
    if (menuAdmin) menuAdmin.classList.add('active');
  }
}

if (menuPerfil) menuPerfil.addEventListener('click', e => { e.preventDefault(); switchTab('perfil'); });
if (menuAdmin) menuAdmin.addEventListener('click', e => { e.preventDefault(); switchTab('admin'); });
if (btnHeaderEditar) btnHeaderEditar.addEventListener('click', () => switchTab('editar'));
if (btnHeaderPerfil) btnHeaderPerfil.addEventListener('click', () => switchTab('perfil'));

/* ───────── SE FOR ADMINISTRADOR ───────── */
if (user.isAdmin) {
  const statusLabel = document.getElementById('dashboard-user-status');
  if (statusLabel) statusLabel.textContent = 'Administrador';
  
  if (menuAdmin) {
    menuAdmin.style.display = 'flex'; // Exibe o menu admin
  }

  // Oculta a secção de progresso de jogo e herói pois o admin não joga os níveis
  const seccaoHeroiProgresso = document.getElementById('seccao-heroi-progresso-perfil');
  if (seccaoHeroiProgresso) {
    seccaoHeroiProgresso.style.display = 'none';
  }
}

/* ───────── DADOS ESTÁTICOS DO PERFIL ───────── */
const profileName = document.getElementById('profile-name');
const profileEmail = document.getElementById('profile-email');
const dashboardUserName = document.getElementById('dashboard-user-name');

if (profileName) profileName.textContent = user.nome || 'Explorador';
if (profileEmail) profileEmail.textContent = user.email || 'Sem email';
if (dashboardUserName) dashboardUserName.textContent = user.nome || 'Explorador';

/* ───────── DADOS DINÂMICOS: HERÓI ───────── */
const cardHeroi = document.getElementById('card-heroi-perfil');
if (cardHeroi) {
  const HEROI_DETAILS = {
    Chromis: {
      nome: 'Chromis',
      tipo: 'Visão Cromática Normal',
      desc: 'O guardião da totalidade do espectro. Consegue processar com equilíbrio, precisão e clareza todas as nuances das cores primárias e secundárias do mundo visível.',
      img: '../IMG/showChromis.png',
      link: 'Chromis.html',
      accent: '#60a5fa'
    },
    Pyron: {
      nome: 'Pyron',
      tipo: 'Protanopia',
      desc: 'O herói do calor e da luminosidade. O seu cérebro adapta-se à ausência dos recetores do espectro vermelho, focando nas nuances de brilho e na deteção avançada de texturas e silhuetas.',
      img: '../IMG/showPyron.png',
      link: 'Pyron.html',
      accent: '#ff8e72'
    },
    Sylvaris: {
      nome: 'Sylvaris',
      tipo: 'Deuteranomalia',
      desc: 'O guardião das silhuetas. Com uma perceção diferenciada mas vibrante de verdes e vermelhos, foca-se nas variações de brilho para navegar com grande facilidade por cenários complexos.',
      img: '../IMG/showSylvaris.png',
      link: 'Sylvaris.html',
      accent: '#fbbf24'
    },
    Aqualis: {
      nome: 'Aqualis',
      tipo: 'Tritanopia',
      desc: 'O mestre dos oceanos profundos. Apresenta uma leitura de cores alternativa nas regiões do azul e amarelo, apoiando-se em contrastes frios e quentes para decifrar informações visuais.',
      img: '../IMG/showAqualis.png',
      link: 'Aqualis.html',
      accent: '#34d399'
    },
    Noctis: {
      nome: 'Noctis',
      tipo: 'Acromatopsia',
      desc: 'O herói da noite e do contraste puro. Vê o mundo através de formas, sombras, profundidade e brilhos intensos em vez das cores cromáticas convencionais.',
      img: '../IMG/showNoctios.png',
      link: 'Noctis.html',
      accent: '#a78bfa'
    }
  };

  if (user.heroi && HEROI_DETAILS[user.heroi]) {
    const details = HEROI_DETAILS[user.heroi];
    cardHeroi.innerHTML = `
      <div style="display: flex; gap: 20px; align-items: center;">
        <div style="width: 80px; height: 80px; border-radius: 12px; overflow: hidden; border: 1px solid rgba(255, 255, 255, 0.1); flex-shrink: 0;">
          <img src="${details.img}" alt="Imagem ${details.nome}" style="width: 100%; height: 100%; object-fit: cover;">
        </div>
        <div>
          <span class="hero-card-badge" style="
            display: inline-block;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid ${details.accent}50;
            color: ${details.accent};
            padding: 3px 10px;
            border-radius: 20px;
            font-size: 0.72rem;
            font-weight: 700;
            text-transform: uppercase;
            font-family: 'Orbitron', sans-serif;
          ">${details.tipo}</span>
          <h2 style="font-size: 1.4rem; color: #fff; margin-top: 6px; font-family: 'Orbitron', sans-serif;">
            Herói: <span style="color: ${details.accent};">${details.nome}</span>
          </h2>
        </div>
      </div>
      <p style="color: var(--text-muted); font-size: 0.88rem; line-height: 1.6; margin: 15px 0; flex: 1;">
        ${details.desc}
      </p>
      <a href="${details.link}" class="btn-enter" style="
        margin-bottom: 0;
        background: linear-gradient(135deg, ${details.accent}, ${details.accent}cc);
        box-shadow: 0 4px 15px ${details.accent}30;
        text-decoration: none;
        font-size: 0.88rem;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
      ">
        <i class="fa-solid fa-crown"></i> Visitar Página de ${details.nome} →
      </a>
    `;
  } else {
    cardHeroi.innerHTML = `
      <div style="text-align: center; padding: 20px 0; display: flex; flex-direction: column; justify-content: center; align-items: center; height: 100%; flex: 1;">
        <div style="font-size: 3rem; color: var(--text-muted); margin-bottom: 12px;"><i class="fa-solid fa-mask"></i></div>
        <h3 style="font-family: 'Orbitron', sans-serif; color: #fff; margin-bottom: 8px;">Herói Bloqueado</h3>
        <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 20px; line-height: 1.5; max-width: 280px;">
          Completa as etapas de diagnóstico para descobrires qual o herói que te representa.
        </p>
        <a href="diagnostico.html" class="btn-enter" style="margin-bottom: 0; background: var(--accent); text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 8px; font-size: 0.88rem;">
          <i class="fa-solid fa-gamepad"></i> Iniciar Diagnóstico
        </a>
      </div>
    `;
  }
}

/* ───────── DADOS DINÂMICOS: PROGRESSO ───────── */
const listaProgresso = document.getElementById('progresso-lista');
if (listaProgresso) {
  const niveis = [
    { nome: 'Placas de Ishihara (Nível 1)', concluido: user.nivel1Completo },
    { nome: 'Painel de Cores D-15 (Nível 2)', concluido: user.nivel2Completo },
    { nome: 'Correspondência de Cores (Nível 3)', concluido: user.nivel3Completo },
    { nome: 'Revelação do Herói (Final)', concluido: user.nivel3Completo && !!user.heroi }
  ];

  listaProgresso.innerHTML = niveis.map((niv, idx) => {
    const completed = niv.concluido;
    return `
      <li style="
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 16px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.02);
        border: 1px solid rgba(255, 255, 255, 0.04);
      ">
        <div style="display: flex; align-items: center; gap: 12px;">
          <div style="
            width: 28px;
            height: 28px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            background: ${completed ? 'rgba(34, 197, 94, 0.12)' : 'rgba(255, 255, 255, 0.03)'};
            color: ${completed ? '#22c55e' : 'var(--text-muted)'};
            border: 1px solid ${completed ? 'rgba(34, 197, 94, 0.25)' : 'rgba(255, 255, 255, 0.05)'};
            font-size: 0.8rem;
          ">
            <i class="fa-solid ${completed ? 'fa-check' : 'fa-lock'}"></i>
          </div>
          <span style="font-weight: 500; font-size: 0.88rem; color: ${completed ? '#fff' : 'var(--text-muted)'};">
            ${niv.nome}
          </span>
        </div>
        <span style="
          font-size: 0.72rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: ${completed ? '#22c55e' : 'var(--text-muted)'};
        ">
          ${completed ? 'Concluído' : 'Bloqueado'}
        </span>
      </li>
    `;
  }).join('');
}

/* ───────── LISTAGEM DE UTILIZADORES (ADMIN) ───────── */
function renderizarUtilizadores() {
  const tbody = document.getElementById('tabela-utilizadores-body');
  if (!tbody) return;
  tbody.innerHTML = '';

  const todos = Utilizador.getAll();

  todos.forEach(u => {
    const tr = document.createElement('tr');
    tr.style.borderBottom = '1px solid rgba(255, 255, 255, 0.05)';

    const progress = [];
    if (u.nivel1Completo) progress.push('Ishihara ✓');
    if (u.nivel2Completo) progress.push('D-15 ✓');
    if (u.nivel3Completo) progress.push('Cores ✓');
    const progStr = progress.length > 0 ? progress.join(', ') : 'Nenhum';

    const visao = u.tipo || 'Desconhecido';
    const heroi = u.heroi ? ` (${u.heroi})` : '';

    tr.innerHTML = `
      <td style="padding: 12px; font-weight: 600;">${u.nome} ${u.isAdmin ? '<span style="font-size: 0.72rem; background: var(--accent); padding: 2px 6px; border-radius: 4px; margin-left: 6px; font-weight: 700;">Admin</span>' : ''}</td>
      <td style="padding: 12px; color: var(--text-muted); font-size: 0.9rem; word-break: break-all;">${u.email}</td>
      <td style="padding: 12px; color: var(--text-muted); font-size: 0.9rem;">${visao}${heroi}</td>
      <td style="padding: 12px; color: var(--text-muted); font-size: 0.9rem;">${progStr}</td>
      <td style="padding: 12px; text-align: right;">
        ${u.email.toLowerCase() !== user.email.toLowerCase() ? `
          <button class="btn-eliminar" style="
            background: rgba(239, 68, 68, 0.1);
            border: 1.5px solid rgba(239, 68, 68, 0.3);
            color: #ef4444;
            padding: 6px 12px;
            border-radius: 8px;
            font-family: 'Exo 2', sans-serif;
            cursor: pointer;
            font-size: 0.82rem;
            font-weight: 600;
            transition: all 0.2s ease;
          " onmouseover="this.style.background='rgba(239, 68, 68, 0.2)';" onmouseout="this.style.background='rgba(239, 68, 68, 0.1)';">Eliminar</button>
        ` : '<span style="color: var(--text-muted); font-size: 0.85rem; font-style: italic;">Atual</span>'}
      </td>
    `;

    const btn = tr.querySelector('.btn-eliminar');
    if (btn) {
      btn.addEventListener('click', () => {
        if (confirm(`Tem a certeza que deseja eliminar permanentemente a conta de ${u.nome}?`)) {
          Utilizador.eliminarUtilizador(u.email);
          alert('Utilizador eliminado com sucesso!');
          renderizarUtilizadores();
        }
      });
    }

    tbody.appendChild(tr);
  });
}

if (user.isAdmin) {
  renderizarUtilizadores();
  switchTab('admin');
}

/* ───────── FORMULÁRIO DE EDIÇÃO ───────── */
const form = document.getElementById('profile-form');
if (form) {
  const inputNome = document.getElementById('novo-nome');
  const inputEmail = document.getElementById('novo-email');
  const inputPassword = document.getElementById('nova-password');

  inputNome.value = user.nome || '';
  inputEmail.value = user.email || '';

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const originalEmail = user.email;
    const novoNome = inputNome.value.trim();
    const novoEmail = inputEmail.value.trim();
    const novaPass = inputPassword.value;

    if (!novoNome || !novoEmail) {
      alert('Por favor, preenche o Nome e o Email.');
      return;
    }

    const campos = { nome: novoNome, email: novoEmail };

    if (novaPass) {
      if (novaPass.length < 6) {
        alert('A palavra-passe deve ter pelo menos 6 caracteres.');
        return;
      }
      campos.password = novaPass;
    }

    try {
      Utilizador.atualizarPerfil(originalEmail, campos);
      alert('Perfil atualizado com sucesso!');
      location.reload();
    } catch (err) {
      alert(err.message || 'Erro ao atualizar o perfil. Tenta novamente.');
    }
  });
}

/* ───────── TERMINAR SESSÃO ───────── */
const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
  logoutBtn.addEventListener('click', (e) => {
    e.preventDefault();
    Utilizador.terminarSessao();
    window.location.href = '../HTML/login.html';
  });
}