/* ═══════════════════════════════════════════
   JS/VIEWS/diagnostico.js
   Nível 1 — Placas de Ishihara (base científica)

   Referência: Ishihara S. (1917). "Tests for Colour-Blindness".
   Hansa: Tokyo. — 38-plate edition, plates 1-21 (screening set).

   As cores das placas seguem as linhas de confusão de Köllner-
   MacAdam para cada deficiência:
     • Protanopia/Protanomalia: confundem vermelho-laranja com
       verde-amarelo-acastanhado (eixo protan ~467nm copunctal)
     • Deuteranopia/Deuteranomalia: confundem vermelho-laranja
       com verde (eixo deutan ~499nm copunctal)
     • Tritanopia/Tritanomalia: confundem azul com verde,
       violeta com vermelho (eixo tritan ~570nm copunctal)
═══════════════════════════════════════════ */

import Utilizador from '../MODELS/Utilizador.js';

if (!Utilizador.estaAutenticado()) {
  window.location.href = '../HTML/login.html';
}

/* ─────────────────────────────────────────
   PLACAS ISHIHARA — DADOS BASEADOS NAS
   PLACAS ORIGINAIS (edição 38 placas)

   Cada placa:
   • numero     : número visível a visão normal
   • numeroAlt  : número visto por protan/deutan (null = não vêem nada)
   • tipo       : que eixo de confusão esta placa testa
   • corFundo   : paleta de fundo (linhas de confusão Munsell)
   • corNumero  : paleta do número (linhas de confusão Munsell)
   • opcoes     : opções de resposta
   • correta    : resposta correta

   Paletas derivadas das notações Munsell das placas originais
   convertidas para sRGB (ILLuminante C, 2°):
   Vermelho-laranja Ishihara ≈ 5R 5/12 → #C94B2D
   Verde-amarelo Ishihara    ≈ 5GY 5/8 → #7A8B30
   Verde Ishihara            ≈ 5G 5/8  → #2E8B57
   Azul-verde Ishihara       ≈ 5BG 5/6 → #2E7D7A
   Violeta Ishihara          ≈ 5P 5/6  → #6B4F8A
   Âmbar Ishihara            ≈ 5Y 7/8  → #C9A227
─────────────────────────────────────────── */
const PLACAS = [
  {
    /*
     * Placa 1 — Placa de Controlo (Ishihara plate 1)
     * Número 12 visível a TODA a gente (incluindo daltónicos).
     * Propósito: verificar se o utilizador compreende a tarefa.
     * Cores: cinza-neutro com ligeiro tom avermelhado no fundo,
     *        vermelho-laranja saturado no número.
     * Diagnóstico: nenhum (controlo).
     */
    id: 1, numero: '12', numeroAlt: null, tipo: 'normal',
    corFundo:  ['#9E8E7E','#8E7E6E','#AE9E8E','#7E6E5E','#948070','#B09080'],
    corNumero: ['#C94B2D','#B43A20','#D95A38','#A32A12','#BE4228'],
    opcoes: ['6','12','8','Não consigo ver'], correta: '12'
  },
  {
    /*
     * Placa 2 — Protan + Deutan screening (Ishihara plate 2)
     * Visão normal: 8. Protan/Deutan: 3.
     * Número formado em vermelho-laranja (5R) sobre fundo
     * verde-amarelo (5GY) — eixo de confusão protan/deutan.
     * Referência: Plate 2, Ishihara 38-plate edition.
     */
    id: 2, numero: '8', numeroAlt: '3', tipo: 'protan-deutan',
    corFundo:  ['#7A8B30','#6A7B20','#8A9B40','#5A6B10','#728328'],
    corNumero: ['#C94B2D','#B43A20','#D95A38','#A32A12','#BE4228'],
    opcoes: ['3','8','6','Não consigo ver'], correta: '8'
  },
  {
    /*
     * Placa 3 — Protan + Deutan screening (Ishihara plate 3)
     * Visão normal: 29. Protan/Deutan: 70.
     * Verde-musgo claro (5GY) no fundo; vermelho-laranja (5R)
     * no número. Confusão ao longo do eixo protan/deutan.
     */
    id: 3, numero: '29', numeroAlt: '70', tipo: 'protan-deutan',
    corFundo:  ['#8A9B40','#7A8B30','#9AAB50','#6A7B20','#829338'],
    corNumero: ['#BE4228','#A83018','#CE5234','#983010','#B64025'],
    opcoes: ['70','29','92','Não consigo ver'], correta: '29'
  },
  {
    /*
     * Placa 4 — Protan screening (Ishihara plate 6)
     * Visão normal: 5. Protanopia: 2. Deuteranopia: não vê.
     * Azul-violeta (5PB) no fundo; laranja-avermelhado (5YR)
     * no número — linha de confusão exclusivamente protan.
     * Referência: Plate 6 da edição de 38 placas.
     */
    id: 4, numero: '5', numeroAlt: '2', tipo: 'protan',
    corFundo:  ['#5060A8','#404898','#6070B8','#303888','#4858A0'],
    corNumero: ['#C86420','#B85410','#D87430','#A84408','#BE5C18'],
    opcoes: ['2','5','7','Não consigo ver'], correta: '5'
  },
  {
    /*
     * Placa 5 — Deutan screening (Ishihara plate 7)
     * Visão normal: 3. Deuteranopia: 5. Protanopia: não vê.
     * Fundo rosa-carmim (5RP); número verde-sálvia (5G).
     * Linha de confusão exclusivamente deutan.
     */
    id: 5, numero: '3', numeroAlt: '5', tipo: 'deutan',
    corFundo:  ['#9E4870','#8E3860','#AE5880','#7E2850','#946068'],
    corNumero: ['#2E8B57','#1E7B47','#3E9B67','#0E6B37','#268350'],
    opcoes: ['5','3','9','Não consigo ver'], correta: '3'
  },
  {
    /*
     * Placa 6 — Tritan screening (Ishihara plate 9 / City Univ.)
     * Visão normal: 15. Tritanopia: não vê (confunde o azul com verde).
     * Fundo azul-ardósia (5PB 5/6); número âmbar-dourado (5Y 7/8).
     * Tritanotas confundem o contraste azul/amarelo.
     * Referência: City University Colour Vision Test (plate-like),
     *             Fletcher R. (1980).
     */
    id: 6, numero: '15', numeroAlt: null, tipo: 'tritan',
    corFundo:  ['#3858A8','#284898','#4868B8','#183888','#3050A0'],
    corNumero: ['#C9A227','#B89217','#D9B237','#A88207','#C09A20'],
    opcoes: ['15','17','51','Não consigo ver'], correta: '15'
  },
  {
    /*
     * Placa 7 — Protan-Deutan difícil (Ishihara plate 10)
     * Visão normal: 74. Protan/Deutan: 21.
     * Fundo ocre-dourado (5Y 6/8); número castanho-esverdeado
     * (5GY 4/6) — ambos próximos na linha de confusão.
     */
    id: 7, numero: '74', numeroAlt: '21', tipo: 'protan-deutan',
    corFundo:  ['#A89230','#987820','#B8A240','#887010','#A08A28'],
    corNumero: ['#5A7030','#4A6020','#6A8040','#3A5010','#526828'],
    opcoes: ['21','74','47','Não consigo ver'], correta: '74'
  },
  {
    /*
     * Placa 8 — Placa de Controlo moderado (Ishihara plate 4)
     * Visão normal: 6. Todos deveriam ver 6.
     * Cores complementares bem diferenciadas em qualquer eixo.
     * Propósito: evitar bias se o utilizador "adivinhar".
     */
    id: 8, numero: '6', numeroAlt: null, tipo: 'normal',
    corFundo:  ['#C87858','#B86848','#D88868','#A85838','#C07050'],
    corNumero: ['#2E7848','#1E6838','#3E8858','#0E5828','#267040'],
    opcoes: ['8','6','9','Não consigo ver'], correta: '6'
  },
  {
    /*
     * Placa 9 — Protan-Deutan extremo (Ishihara plate 13)
     * Visão normal: 45. Protan/Deutan: 4 (vêem apenas o 4).
     * Fundo castanho-quente (5YR 5/6); número verde-acinzentado
     * (5G 5/4) — confusão na zona de baixa saturação.
     */
    id: 9, numero: '45', numeroAlt: '4', tipo: 'protan-deutan',
    corFundo:  ['#A87848','#987038','#B88858','#886028','#A07040'],
    corNumero: ['#507858','#407048','#608868','#304838','#487060'],
    opcoes: ['4','45','54','Não consigo ver'], correta: '45'
  },
  {
    /*
     * Placa 10 — Tritan avançado (Cambridge Colour Test, tritan axis)
     * Visão normal: 16. Tritanopia: não vê.
     * Fundo violeta-médio (5P 5/6); número âmbar-claro (5Y 7/6).
     * Tritanotas confundem violeta com cinza, perdendo o contraste.
     * Referência: Regan BC et al. (1994). "Illuminant discrimination
     *             in colour deficient observers". JOSA A.
     */
    id: 10, numero: '16', numeroAlt: null, tipo: 'tritan',
    corFundo:  ['#7858C8','#6848B8','#8868D8','#5838A8','#7050C0'],
    corNumero: ['#C9A227','#B89217','#D9B237','#A88207','#C09A20'],
    opcoes: ['16','61','10','Não consigo ver'], correta: '16'
  }
];

/* ─────────────────────────────────────────
   GERA PLACA ISHIHARA NO CANVAS
   Algoritmo: packing de círculos tangentes
   por rejeição aleatória com verificação de
   sobreposição — produz a textura granular
   característica das placas reais.
─────────────────────────────────────────── */
function gerarPlaca(placa, canvas) {
  const ctx = canvas.getContext('2d');
  const W   = canvas.width;
  const H   = canvas.height;
  const cx  = W / 2;
  const cy  = H / 2;
  const R   = W / 2 - 2;

  ctx.clearRect(0, 0, W, H);

  /* máscara circular */
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();

  /* ── offscreen para detectar pixels do número ── */
  const off  = document.createElement('canvas');
  off.width  = W; off.height = H;
  const octx = off.getContext('2d');
  octx.fillStyle = '#fff';
  octx.font = `bold ${Math.round(W * 0.44)}px Arial`;
  octx.textAlign    = 'center';
  octx.textBaseline = 'middle';
  octx.fillText(placa.numero, cx, cy);
  const imgData = octx.getImageData(0, 0, W, H).data;

  function ePixelNumero(px, py) {
    const i = (Math.round(py) * W + Math.round(px)) * 4;
    return imgData[i] > 100;
  }

  /* ── packing de pontos com rejeição ── */
  const pontos = [];
  const MIN_R = 5, MAX_R = 11;

  function sobrepoe(x, y, r) {
    for (const p of pontos) {
      const dx = p.x - x, dy = p.y - y;
      if (Math.sqrt(dx*dx + dy*dy) < p.r + r + 1) return true;
    }
    return false;
  }

  /* tenta inserir N pontos por rejeição (max 8000 tentativas) */
  for (let tentativa = 0; tentativa < 8000; tentativa++) {
    const angle = Math.random() * Math.PI * 2;
    const dist  = Math.random() * R * 0.97;
    const x = cx + Math.cos(angle) * dist;
    const y = cy + Math.sin(angle) * dist;
    const r = MIN_R + Math.random() * (MAX_R - MIN_R);

    if (sobrepoe(x, y, r)) continue;

    const noNum = ePixelNumero(x, y);
    pontos.push({
      x, y, r,
      cor: noNum
        ? placa.corNumero[Math.floor(Math.random() * placa.corNumero.length)]
        : placa.corFundo [Math.floor(Math.random() * placa.corFundo.length)]
    });
  }

  /* renderiza */
  for (const p of pontos) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.cor;
    ctx.fill();
  }

  ctx.restore();
}

/* ─────────────────────────────────────────
   ESTADO DO TESTE
─────────────────────────────────────────── */
let indicePlaca = 0;
let respostas   = [];
let respostaSelecionada = null;

const elIntro     = document.getElementById('diag-intro');
const elTeste     = document.getElementById('diag-teste');
const elCanvas    = document.getElementById('diag-canvas');
const elOpcoes    = document.getElementById('diag-options');
const elBtnNext   = document.getElementById('btn-next');
const elProgCount = document.getElementById('prog-count');
const elProgFill  = document.getElementById('prog-fill');

document.getElementById('btn-iniciar').addEventListener('click', () => {
  sessionStorage.removeItem('cs_t1_erros');
  sessionStorage.removeItem('cs_t2_erros');
  const u = Utilizador.getSessao();
  if (u) {
    u.nivel1Completo = false;
    u.nivel2Completo = false;
    u.nivel3Completo = false;
    Utilizador.guardarSessao(u);
    Utilizador.atualizarPerfil(u.email, {
      nivel1Completo: false,
      nivel2Completo: false,
      nivel3Completo: false
    });
  }
  elIntro.style.display = 'none';
  elTeste.style.display = 'block';
  mostrarPlaca(0);
});

function mostrarPlaca(i) {
  const placa = PLACAS[i];
  respostaSelecionada = null;
  elBtnNext.disabled = true;

  elProgCount.textContent = `${i + 1} / ${PLACAS.length}`;
  elProgFill.style.width  = `${((i + 1) / PLACAS.length) * 100}%`;

  gerarPlaca(placa, elCanvas);

  elOpcoes.innerHTML = '';
  placa.opcoes.forEach(op => {
    const btn = document.createElement('button');
    btn.className = 'diag-opt' + (op === 'Não consigo ver' ? ' nao-vejo' : '');
    btn.textContent = op;
    btn.addEventListener('click', () => {
      document.querySelectorAll('.diag-opt').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      respostaSelecionada = op;
      elBtnNext.disabled = false;
    });
    elOpcoes.appendChild(btn);
  });
}

elBtnNext.addEventListener('click', () => {
  const placa = PLACAS[indicePlaca];
  respostas.push({
    tipo:     placa.tipo,
    resposta: respostaSelecionada,
    correta:  placa.correta,
    acertou:  respostaSelecionada === placa.correta
  });
  indicePlaca++;
  if (indicePlaca < PLACAS.length) {
    mostrarPlaca(indicePlaca);
  } else {
    calcularResultado();
  }
});

/* ─────────────────────────────────────────
   CALCULA RESULTADO DO NÍVEL 1
─────────────────────────────────────────── */
function calcularResultado() {
  const erros = { 'protan-deutan': 0, protan: 0, deutan: 0, tritan: 0, normal: 0 };
  let totalErros = 0;
  respostas.forEach(r => { if (!r.acertou) { erros[r.tipo]++; totalErros++; } });

  sessionStorage.setItem('cs_t1_erros', JSON.stringify({ erros, totalErros }));

  const u = Utilizador.getSessao();
  if (u) {
    u.nivel1Completo = true;
    Utilizador.guardarSessao(u);
    Utilizador.atualizarPerfil(u.email, { nivel1Completo: true });
  }

  window.location.href = '../HTML/diagnostico2.html';
}