import Utilizador from './MODELS/Utilizador.js';

document.addEventListener('DOMContentLoaded', () => {
  // Injetar dinamicamente o CSS responsivo móvel
  if (!document.getElementById('mobile-css-link')) {
    const link = document.createElement('link');
    link.id = 'mobile-css-link';
    link.rel = 'stylesheet';
    link.href = '../CSS/mobile.css';
    document.head.appendChild(link);
  }

  const logado = Utilizador.estaAutenticado();
  const user = Utilizador.getSessao();
  const currentPath = window.location.pathname;

  // 1. Redirecionamento global do Administrador para evitar que aceda a páginas comuns
  if (logado && user && user.isAdmin) {
    if (!currentPath.includes('perfil.html') && !currentPath.includes('login.html')) {
      window.location.href = 'perfil.html';
      return;
    }
  }

  // 2. A página herois.html e páginas de detalhe dos heróis são protegidas: apenas utilizadores normais após login
  const isHeroPage = currentPath.includes('herois.html') || 
                     currentPath.includes('Chromis.html') || 
                     currentPath.includes('Pyron.html') || 
                     currentPath.includes('Sylvaris.html') || 
                     currentPath.includes('Aqualis.html') || 
                     currentPath.includes('Noctis.html');
  if (isHeroPage && !logado) {
    window.location.href = 'login.html';
    return;
  }

  // ── RENDER NAVBAR ──
  const nav = document.querySelector('nav');
  if (nav) {
    const isHomeActive = currentPath.includes('index.html') || currentPath.includes('PaginaPosLogin.html') || currentPath.endsWith('/') || (!currentPath.includes('sobrenos.html') && !currentPath.includes('ChatBot.html') && !currentPath.includes('perfil.html') && !currentPath.includes('login.html') && !currentPath.includes('registo.html') && !currentPath.includes('Aqualis.html') && !currentPath.includes('Chromis.html') && !currentPath.includes('Noctis.html') && !currentPath.includes('Pyron.html') && !currentPath.includes('Sylvaris.html') && !currentPath.includes('herois.html'));
    const isAboutActive = currentPath.includes('sobrenos.html');
    const isChatActive = currentPath.includes('ChatBot.html');
    const isPerfilActive = currentPath.includes('perfil.html');
    const isHeroisActive = currentPath.includes('herois.html') || 
                           currentPath.includes('Chromis.html') || 
                           currentPath.includes('Pyron.html') || 
                           currentPath.includes('Sylvaris.html') || 
                           currentPath.includes('Aqualis.html') || 
                           currentPath.includes('Noctis.html');

    const dashboardHref = 'PaginaPosLogin.html';
    let logoHref = logado ? dashboardHref : 'index.html';
    if (logado && user && user.isAdmin) {
      logoHref = 'perfil.html';
    }

    let navLinksHtml = '';
    if (logado) {
      if (user && user.isAdmin) {
        navLinksHtml = `
          <a href="perfil.html" class="nav-cta ${isPerfilActive ? 'active' : ''}">Painel de Administração</a>
          <a href="#" id="nav-logout-btn" class="nav-cta" style="background:#e85d5d !important; box-shadow: 0 4px 12px rgba(232,93,93,0.25); margin-left: 10px;">Sair</a>
        `;
      } else {
        const nomeExibicao = user && user.nome ? user.nome.split(' ')[0] : 'Explorador';
        navLinksHtml = `
          <a href="${dashboardHref}" class="${isHomeActive ? 'active' : ''}">Home</a>
          <a href="sobrenos.html" class="${isAboutActive ? 'active' : ''}">Sobre Nós</a>
          <a href="ChatBot.html" class="${isChatActive ? 'active' : ''}">Chat Bot Spectrus</a>
          <a href="herois.html" class="${isHeroisActive ? 'active' : ''}">Heróis</a>
          <a href="perfil.html" class="nav-cta ${isPerfilActive ? 'active' : ''}">Perfil (${nomeExibicao})</a>
          <a href="#" id="nav-logout-btn" class="nav-cta" style="background:#e85d5d !important; box-shadow: 0 4px 12px rgba(232,93,93,0.25); margin-left: 10px;">Sair</a>
        `;
      }
    } else {
      navLinksHtml = `
        <a href="index.html" class="${isHomeActive ? 'active' : ''}">Home</a>
        <a href="sobrenos.html" class="${isAboutActive ? 'active' : ''}">Sobre Nós</a>
        <a href="ChatBot.html" class="${isChatActive ? 'active' : ''}">Chat Bot Spectrus</a>
        <a href="login.html" class="nav-cta">Login</a>
      `;
    }

    nav.innerHTML = `
      <a href="${logoHref}" class="nav-logo">
        ColorSight
      </a>
      <button class="nav-toggle" id="nav-toggle-btn" aria-label="Toggle Menu">
        <i class="fa-solid fa-bars"></i>
      </button>
      <div class="nav-links" id="nav-links-menu">
        ${navLinksHtml}
      </div>
    `;

    // Toggle menu hamburguer
    const toggleBtn = document.getElementById('nav-toggle-btn');
    const navLinksMenu = document.getElementById('nav-links-menu');
    if (toggleBtn && navLinksMenu) {
      toggleBtn.addEventListener('click', () => {
        navLinksMenu.classList.toggle('open');
        const icon = toggleBtn.querySelector('i');
        if (navLinksMenu.classList.contains('open')) {
          icon.className = 'fa-solid fa-xmark';
        } else {
          icon.className = 'fa-solid fa-bars';
        }
      });
    }

    // Logout listener
    const logoutBtn = document.getElementById('nav-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        Utilizador.terminarSessao();
        window.location.href = 'index.html';
      });
    }
  }

  // ── RENDER FOOTER ──
  const footer = document.querySelector('footer');
  if (footer) {
    footer.innerHTML = `
      <div class="footer-top">
        <div>
          <div class="footer-logo">
            ColorSight
          </div>
          <p class="footer-about">A tua percepção visual é extraordinária e envolvente. Descobrindo que és daltónico abre-se um mundo novo de compreensão.</p>
        </div>
        <div class="footer-col">
          <h4>Plataforma</h4>
          <ul>
            <li><a href="index.html#testar">Testar Demo</a></li>
            <li><a href="index.html#tipos">Tipos de Daltonismo</a></li>
            <li><a href="${logado ? 'PaginaPosLogin.html#testes' : 'login.html'}">Dungeon da Cor</a></li>
            <li><a href="${logado ? 'perfil.html' : 'login.html'}">Herói Cromático</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Conta</h4>
          <ul>
            <li><a href="registo.html">Criar Conta</a></li>
            <li><a href="login.html">Login</a></li>
            <li><a href="${logado ? 'perfil.html' : 'login.html'}">Perfil</a></li>
            <li><a href="${logado ? dashboardHref : 'login.html'}">Painel Principal</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h4>Info</h4>
          <ul>
            <li><a href="sobrenos.html">Sobre Nós</a></li>
            <li><a href="#">Privacidade</a></li>
            <li><a href="#">Termos</a></li>
            <li><a href="#">Contacto</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>© 2026 ColorSight. Todos os direitos reservados.</span>
        <span>Contacto: geral@tinted.pt · +351 912 345 678</span>
      </div>
    `;
  }
});
