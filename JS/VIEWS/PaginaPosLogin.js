import Utilizador from '../MODELS/Utilizador.js';

/* ───────── UTILIZADOR LOGADO ───────── */
const user = Utilizador.getSessao();
if (!user) { 
  window.location.href = '../HTML/login.html'; 
} else if (user.isAdmin) {
  window.location.href = '../HTML/perfil.html';
}

/* ───────── NOME NO HERO ───────── */
const welcomeName = document.getElementById('welcome-name');
if (welcomeName && user) welcomeName.textContent = user.nome;

const dashboardUserName = document.getElementById('dashboard-user-name');
if (dashboardUserName && user) dashboardUserName.textContent = user.nome;

/* ───────── MAPEAMENTO HERÓI → HTML ─────────
   Chromis  = Visão Normal
   Pyron    = Protanopia
   Aqualis  = Tritanopia
   Sylvaris = Deuteranomalia
   Noctis   = Monocromatismo
*/
const HEROI_MAP = {
  Chromis: 'Chromis.html',
  Pyron: 'Pyron.html',
  Noctis: 'Noctis.html',
  Aqualis: 'Aqualis.html',
  Sylvaris: 'Sylvaris.html',
};

/* ═══════════════════════════════════════════
   SISTEMA DE DESBLOQUEIO DINÂMICO DOS CARDS
   Nível 1 → sempre disponível (diagnostico.html)
   Nível 2 → unlock após nivel1Completo
   Nível 3 → unlock após nivel2Completo
   Final   → unlock após nivel3Completo (herói)
═══════════════════════════════════════════ */
if (user) {
  const card1 = document.getElementById('card-nivel1');
  const card2 = document.getElementById('card-nivel2');
  const card3 = document.getElementById('card-nivel3');
  const card4 = document.getElementById('card-final');

  /* ── Helper: desbloqueia um card ── */
  function desbloquearCard(card, href, iconHtml, labelText, labelColor) {
    if (!card) return;
    card.classList.remove('locked');

    /* Remove o ícone de cadeado se existir */
    const lockIcon = card.querySelector('.dungeon-lock');
    if (lockIcon) lockIcon.remove();

    /* Atualiza o label de nível */
    const levelLabel = card.querySelector('.dungeon-level');
    if (levelLabel) {
      levelLabel.textContent = labelText;
      if (labelColor) levelLabel.style.color = labelColor;
    }

    /* Atualiza o botão */
    const btn = card.querySelector('.btn-dungeon');
    if (btn) {
      btn.href = href;
      btn.innerHTML = iconHtml;
      btn.style.removeProperty('pointer-events');
      btn.style.removeProperty('opacity');
      btn.style.setProperty('cursor', 'pointer');
    }
  }

  /* ── Card 1: sempre activo, adapta o texto se já completou ── */
  if (user.nivel1Completo && card1) {
    const btn1 = card1.querySelector('.btn-dungeon');
    const lv1 = card1.querySelector('.dungeon-level');
    if (lv1) lv1.textContent = 'Nível 1 · Concluído ✓';
    if (btn1) {
      btn1.href = 'diagnostico.html';
      btn1.innerHTML = '<i class="fa-solid fa-rotate-right"></i> Refazer';
    }
  }

  /* ── Card 2: desbloqueia após Nível 1 ── */
  if (user.nivel1Completo) {
    const texto2 = user.nivel2Completo ? 'Nível 2 · Concluído ✓' : 'Nível 2 · Disponível';
    const icone2 = user.nivel2Completo
      ? '<i class="fa-solid fa-rotate-right"></i> Refazer'
      : '<i class="fa-solid fa-play"></i> Começar';
    desbloquearCard(card2, 'diagnostico2.html', icone2, texto2, '#f5a623');
  }

  /* ── Card 3: desbloqueia após Nível 2 ── */
  if (user.nivel2Completo) {
    const texto3 = user.nivel3Completo ? 'Nível 3 · Concluído ✓' : 'Nível 3 · Disponível';
    const icone3 = user.nivel3Completo
      ? '<i class="fa-solid fa-rotate-right"></i> Refazer'
      : '<i class="fa-solid fa-play"></i> Começar';
    desbloquearCard(card3, 'diagnostico3.html', icone3, texto3, '#e85d5d');
  }

  /* ── Card 4 (Final): desbloqueia após Nível 3 ── */
  if (user.nivel3Completo && user.heroi && HEROI_MAP[user.heroi]) {
    desbloquearCard(
      card4,
      HEROI_MAP[user.heroi],
      '<i class="fa-solid fa-crown"></i> Ver Herói',
      'Resultado · Desbloqueado',
      '#a855f7'
    );
  }

  /* ── Banner do Herói dinâmico ── */
  if (user && user.heroi && (user.daltonismo === true || user.nivel3Completo)) {
    const heroImageCard = document.querySelector('.hero-image-card');
    const heroTextCard = document.querySelector('.hero-text-card');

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

    const details = HEROI_DETAILS[user.heroi];
    if (details) {
      if (heroImageCard) {
        const heroContent = document.querySelector('.hero-content');
        if (heroContent) {
          heroContent.style.gridTemplateColumns = '1.3fr 1fr';
          heroContent.style.gap = '90px';
          heroContent.style.alignItems = 'stretch';
        }

        heroImageCard.style.padding = '0';
        heroImageCard.style.background = 'none';
        heroImageCard.style.border = 'none';
        heroImageCard.style.boxShadow = 'none';
        heroImageCard.style.display = 'flex';
        heroImageCard.style.flexDirection = 'column';
        heroImageCard.style.alignItems = 'stretch';
        heroImageCard.style.gap = '20px';

        heroImageCard.innerHTML = `
          <div style="flex: 1; min-height: 220px; border-radius: 12px; overflow: hidden; border: 1px solid rgba(255, 255, 255, 0.05); box-shadow: 0 4px 20px rgba(0,0,0,0.4);">
            <img src="${details.img}" alt="Arte ${details.nome}" style="width: 100%; height: 100%; object-fit: cover; object-position: center; border-radius: 12px; transition: transform 0.5s ease;" onmouseover="this.style.transform='scale(1.04)'" onmouseout="this.style.transform='scale(1)'">
          </div>
          <a href="${details.link}" class="btn-primary" style="
            width: 100%;
            text-align: center;
            justify-content: center;
            display: inline-flex;
            align-items: center;
            gap: 10px;
            text-decoration: none;
            background: linear-gradient(135deg, ${details.accent}, ${details.accent}cc);
            box-shadow: 0 4px 15px ${details.accent}40;
            border: none;
            color: #fff;
            padding: 14px 28px;
            border-radius: 8px;
            font-weight: 700;
            font-family: 'Orbitron', sans-serif;
            cursor: pointer;
            transition: all 0.3s ease;
          " onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 20px ${details.accent}60';" onmouseout="this.style.transform='none'; this.style.boxShadow='0 4px 15px ${details.accent}40';">
            <i class="fa-solid fa-crown"></i> Aceder à Página do Herói (${details.nome}) →
          </a>
        `;
      }

      if (heroTextCard) {
        heroTextCard.innerHTML = `
          <span class="hero-card-badge" style="
            display: inline-block;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid ${details.accent}50;
            color: ${details.accent};
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 0.85rem;
            font-weight: 700;
            font-family: 'Orbitron', sans-serif;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 15px;
          ">${details.tipo}</span>
          <h2 style="font-size: 2.2rem; color: #fff; margin-bottom: 15px; font-family: 'Orbitron', sans-serif;">
            O teu Herói: <span style="color: ${details.accent}; text-shadow: 0 0 10px ${details.accent}30;">${details.nome}</span>
          </h2>
          <p style="color: var(--text-main); font-size: 1.1rem; line-height: 1.7; margin-bottom: 20px;">
            ${details.desc}
          </p>
          <div style="display: flex; gap: 15px; flex-wrap: wrap; margin-top: 25px;">
            <a href="#testes" class="btn-primary" style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.15); color: #fff; box-shadow: none;">
              <i class="fa-solid fa-rotate-right"></i> Repetir Testes
            </a>
            <a href="ChatBot.html" class="btn-primary" style="background: linear-gradient(135deg, #a78bfa, #8b5cf6); box-shadow: 0 4px 15px rgba(167, 139, 250, 0.3);">
              <i class="fa-solid fa-robot"></i> Chat Bot Spectrus
            </a>
          </div>
        `;
      }
    }
  }
}