/* ═══════════════════════════════════════════
   JS/VIEWS/diagnostico2.js  — Nível 2
   Anomaloscópio simplificado (Nagel 1907)

   Apresenta UMA cor de referência à esquerda.
   O utilizador escolhe entre 4 quadrados coloridos
   qual é o mais parecido com a referência.

   Cada opção errada está calibrada segundo as
   linhas de confusão de MacAdam para um eixo:
     • 'protan'  → o distractor que protanopes escolhem
     • 'deutan'  → o distractor que deuteranopes escolhem
     • 'tritan'  → o distractor que tritanopes escolhem
═══════════════════════════════════════════ */

import Utilizador from '../MODELS/Utilizador.js';

const user = Utilizador.getSessao();
if (!user) { window.location.href = '../HTML/login.html'; }
if (!user.nivel1Completo) { window.location.href = '../HTML/PaginaPosLogin.html'; }

const QUESTOES = [
  {
    ref: '#C87830',
    opcoes: [
      { cor: '#C47228', tipoDe: null,     correta: true  },
      { cor: '#7A8B30', tipoDe: 'protan', correta: false },
      { cor: '#D4B840', tipoDe: 'deutan', correta: false },
      { cor: '#C87890', tipoDe: 'tritan', correta: false },
    ]
  },
  {
    ref: '#B83A28',
    opcoes: [
      { cor: '#B03020', tipoDe: null,     correta: true  },
      { cor: '#607040', tipoDe: 'protan', correta: false },
      { cor: '#C06830', tipoDe: 'deutan', correta: false },
      { cor: '#903068', tipoDe: 'tritan', correta: false },
    ]
  },
  {
    ref: '#2E8848',
    opcoes: [
      { cor: '#288040', tipoDe: null,     correta: true  },
      { cor: '#907050', tipoDe: 'deutan', correta: false },
      { cor: '#2E6878', tipoDe: 'protan', correta: false },
      { cor: '#88A830', tipoDe: 'tritan', correta: false },
    ]
  },
  {
    ref: '#3868C0',
    opcoes: [
      { cor: '#3060B8', tipoDe: null,     correta: true  },
      { cor: '#309880', tipoDe: 'tritan', correta: false },
      { cor: '#7848A8', tipoDe: 'protan', correta: false },
      { cor: '#6878A0', tipoDe: 'deutan', correta: false },
    ]
  },
  {
    ref: '#788038',
    opcoes: [
      { cor: '#708030', tipoDe: null,     correta: true  },
      { cor: '#884838', tipoDe: 'protan', correta: false },
      { cor: '#A89858', tipoDe: 'deutan', correta: false },
      { cor: '#486890', tipoDe: 'tritan', correta: false },
    ]
  },
  {
    ref: '#7040C0',
    opcoes: [
      { cor: '#6838B8', tipoDe: null,     correta: true  },
      { cor: '#C03840', tipoDe: 'tritan', correta: false },
      { cor: '#3848A0', tipoDe: 'protan', correta: false },
      { cor: '#C048A0', tipoDe: 'deutan', correta: false },
    ]
  },
  {
    ref: '#78A828',
    opcoes: [
      { cor: '#70A020', tipoDe: null,     correta: true  },
      { cor: '#C0A030', tipoDe: 'deutan', correta: false },
      { cor: '#C06830', tipoDe: 'protan', correta: false },
      { cor: '#28A0A8', tipoDe: 'tritan', correta: false },
    ]
  },
  {
    ref: '#B06858',
    opcoes: [
      { cor: '#A86050', tipoDe: null,     correta: true  },
      { cor: '#607850', tipoDe: 'protan', correta: false },
      { cor: '#B09060', tipoDe: 'deutan', correta: false },
      { cor: '#5868A8', tipoDe: 'tritan', correta: false },
    ]
  },
  {
    ref: '#207878',
    opcoes: [
      { cor: '#187070', tipoDe: null,     correta: true  },
      { cor: '#7860A0', tipoDe: 'tritan', correta: false },
      { cor: '#3858A0', tipoDe: 'protan', correta: false },
      { cor: '#803848', tipoDe: 'deutan', correta: false },
    ]
  },
  {
    ref: '#989048',
    opcoes: [
      { cor: '#908840', tipoDe: null,     correta: true  },
      { cor: '#804840', tipoDe: 'protan', correta: false },
      { cor: '#B0A060', tipoDe: 'deutan', correta: false },
      { cor: '#987898', tipoDe: 'tritan', correta: false },
    ]
  },
];

/* ─── Estado ─── */
let indice     = 0;
let respostas  = [];
let podeClicar = true;

/* ─── DOM ─── */
const elIntro     = document.getElementById('diag-intro');
const elTeste     = document.getElementById('diag-teste');
const elBtnNext   = document.getElementById('btn-next');
const elProgCount = document.getElementById('prog-count');
const elProgFill  = document.getElementById('prog-fill');
const elFeedback  = document.getElementById('diag-feedback');

document.getElementById('btn-iniciar').addEventListener('click', () => {
  elIntro.style.display = 'none';
  elTeste.style.display = 'block';
  mostrarQuestao(0);
});

function mostrarQuestao(i) {
  const q    = QUESTOES[i];
  podeClicar = true;
  elBtnNext.disabled     = true;
  elFeedback.textContent = '';
  elFeedback.className   = 'diag-feedback';

  elProgCount.textContent = `${i + 1} / ${QUESTOES.length}`;
  elProgFill.style.width  = `${((i + 1) / QUESTOES.length) * 100}%`;

  /* cor de referência */
  document.getElementById('cor-ref').style.background = q.ref;

  /* opções — baralha */
  const opts = [...q.opcoes].sort(() => Math.random() - 0.5);
  const grid = document.getElementById('opcoes-grid');
  grid.innerHTML = '';

  opts.forEach(op => {
    const btn = document.createElement('button');
    btn.className        = 'match-opt';
    btn.style.background = op.cor;

    btn.addEventListener('click', () => {
      if (!podeClicar) return;
      podeClicar = false;

      grid.querySelectorAll('.match-opt').forEach(b => {
        b.disabled = true;
        /* identifica o correto pelo índice na lista original */
        const thisColor = b.style.background;
        const isCorreta = opts.find(o => o.cor === op.cor && o.correta) ||
                          opts.find(o => cssColorMatch(thisColor, o.cor) && o.correta);
      });

      /* marca correto e selecionado */
      grid.querySelectorAll('.match-opt').forEach(b => {
        const matchOp = opts.find(o => cssColorMatch(b.style.background, o.cor));
        if (matchOp && matchOp.correta) b.classList.add('match-correta');
      });
      btn.classList.add('match-selecionado');

      respostas.push({ tipoDe: op.tipoDe, acertou: op.correta });

      if (op.correta) {
        elFeedback.textContent = '✓ Correto!';
        elFeedback.className   = 'diag-feedback correto';
      } else {
        elFeedback.textContent = '✗ Não era essa — a resposta correta está marcada a verde.';
        elFeedback.className   = 'diag-feedback errado';
      }
      setTimeout(() => { elBtnNext.disabled = false; }, 700);
    });

    grid.appendChild(btn);
  });
}

/* compara cor CSS com hex */
function cssColorMatch(cssColor, hex) {
  const m = cssColor.match(/(\d+)[,\s]+(\d+)[,\s]+(\d+)/);
  if (!m) return cssColor.toLowerCase() === hex.toLowerCase();
  const r = parseInt(m[1]).toString(16).padStart(2,'0');
  const g = parseInt(m[2]).toString(16).padStart(2,'0');
  const b = parseInt(m[3]).toString(16).padStart(2,'0');
  return ('#'+r+g+b).toLowerCase() === hex.toLowerCase();
}

elBtnNext.addEventListener('click', () => {
  indice++;
  if (indice < QUESTOES.length) {
    mostrarQuestao(indice);
  } else {
    calcularResultado();
  }
});

function calcularResultado() {
  const erros = { protan: 0, deutan: 0, tritan: 0 };
  let totalErros = 0;
  respostas.forEach(r => {
    if (!r.acertou && r.tipoDe) {
      erros[r.tipoDe]++;
      totalErros++;
    }
  });

  sessionStorage.setItem('cs_t2_erros', JSON.stringify({ erros, totalErros }));

  const u = Utilizador.getSessao();
  if (u) {
    u.nivel2Completo = true;
    Utilizador.guardarSessao(u);
    Utilizador.atualizarPerfil(u.email, { nivel2Completo: true });
  }

  window.location.href = '../HTML/diagnostico3.html';
}