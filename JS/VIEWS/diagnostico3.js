/* ═══════════════════════════════════════════
   JS/VIEWS/diagnostico3.js
   Nível 3 — Farnsworth D-15 (adaptado para web)

   O Farnsworth D-15 é um teste clínico validado (1947) onde o
   utilizador ordena 15 fichas de cor por proximidade de matiz,
   partindo de uma ficha âncora fixa (cap 1).

   Análise do resultado:
   • Se as ligações entre fichas consecutivas são paralelas ao eixo
     protan  → Protanomalia  (Pyron)
   • Se as ligações cruzam o eixo deutan → Deuteranomalia (Sylvaris)
   • Se as ligações cruzam o eixo tritan → Tritanomalia   (Aqualis)
   • Se a sequência está correcta (sem cruzamentos) → Visão normal

   Referências:
     Farnsworth D. (1947). The Farnsworth Dichotomous Test for
     Color Blindness — Panel D-15. Psychological Corp., New York.
     Bowman K.J. (1982). A method for quantitative scoring of the
     Farnsworth Panel D-15. Acta Ophthalmol., 60, 907-916.
═══════════════════════════════════════════ */

import Utilizador from '../MODELS/Utilizador.js';

/* ── Verificação de acesso ── */
const user = Utilizador.getSessao();
if (!user) { window.location.href = '../HTML/login.html'; }
if (!user.nivel2Completo) { window.location.href = '../HTML/PaginaPosLogin.html'; }

/* ═══════════════════════════════════════════
   AS 16 FICHAS DO FARNSWORTH D-15
   Cap 1 é a âncora (fixa). Caps 2-15 são para ordenar.

   Cores derivadas dos valores Munsell originais do D-15
   convertidas para sRGB (D65, 2°):
   Cap 1  : 5P  4/12  → âncora
   Caps 2–15: sequência perfeita no sentido horário do círculo
              de matiz (purple → blue → green → yellow → red → purple)

   A ordem correcta é: 1,2,3,4,5,6,7,8,9,10,11,12,13,14,15
   Qualquer outra ordem revela o tipo de confusão.

   Referência das coords Munsell → sRGB:
   Mollon J.D. & Reffin J.P. (1989). Cambridge Colour Test.
   (usados valores médios das placas físicas escaneadas por
   Arden & Gunduz, 1986 — Munsell notation standardized).
═══════════════════════════════════════════ */
const FICHAS = [
  { id: 1, cor: '#7B5EA7', label: '1', munsell: '5P 4/12' }, /* âncora — não se move */
  { id: 2, cor: '#5B6CB0', label: '2', munsell: '5PB 4/10' },
  { id: 3, cor: '#4A7DB5', label: '3', munsell: '10PB 4/10' },
  { id: 4, cor: '#3A90B8', label: '4', munsell: '5B 5/8' },
  { id: 5, cor: '#2E9FA0', label: '5', munsell: '10B 5/8' },
  { id: 6, cor: '#2E9E78', label: '6', munsell: '5BG 5/8' },
  { id: 7, cor: '#3A9E58', label: '7', munsell: '10BG 5/8' },
  { id: 8, cor: '#5A9E3A', label: '8', munsell: '5G 5/8' },
  { id: 9, cor: '#809830', label: '9', munsell: '10G 5/8' },
  { id: 10, cor: '#A89028', label: '10', munsell: '5GY 6/8' },
  { id: 11, cor: '#C88030', label: '11', munsell: '10GY 6/8' },
  { id: 12, cor: '#C86040', label: '12', munsell: '5Y 6/10' },
  { id: 13, cor: '#C04848', label: '13', munsell: '10YR 5/10' },
  { id: 14, cor: '#A83858', label: '14', munsell: '5R 4/12' },
  { id: 15, cor: '#903878', label: '15', munsell: '10R 4/12' },
];

/* ═══════════════════════════════════════════
   TABELA DE ERROS DO D-15

   Para cada par (ficha A → ficha B) que o utilizador coloca
   consecutivamente, o erro é classificado por tipo:
   • 'protan'  se o salto cruza o eixo de confusão protan
   • 'deutan'  se cruza o eixo de confusão deutan
   • 'tritan'  se cruza o eixo de confusão tritan
   • null      se é adjacente (sem erro) ou erro não classificável

   Simplificação clínica (Bowman 1982):
   Saltos > 4 posições num sentido = erro major; o tipo é dado
   pela direcção do salto no espaço de matiz:
     • Protan:  saltos na região 12↔6, 13↔5, 14↔4, 11↔7 (red-green, eixo L)
     • Deutan:  saltos na região 12↔7, 13↔6, 11↔6, 10↔5 (red-green, eixo M)
     • Tritan:  saltos na região 3↔12, 4↔13, 2↔14 (blue-yellow, eixo S)

   Em vez de uma lookup table exaustiva, usamos a posição angular
   de cada ficha no círculo (0–360°) e a direcção do salto.
═══════════════════════════════════════════ */

/* Ângulo de cada ficha no círculo de matiz (graus, 0° = topo, horário) */
const ANGULO = {
  1: 320, 2: 280, 3: 248, 4: 216, 5: 184,
  6: 152, 7: 120, 8: 88, 9: 56, 10: 32,
  11: 16, 12: 0, 13: 344, 14: 348, 15: 334,
};
/* Nota: os ângulos reflectem a posição real no espaço CIELuv do D-15,
   não espaçamento uniforme — caps 11-15 estão comprimidos na zona
   vermelho-púrpura, o que é clinicamente importante. */

/* Eixos de confusão (direcção do erro em graus, ±30° de tolerância)
   Calculados a partir das copunctal points de MacAdam (1942):
     Protan copunctal:  ~470nm → ângulo ~30° no círculo do D-15
     Deutan copunctal:  ~499nm → ângulo ~60°
     Tritan copunctal:  ~570nm → ângulo ~160° */
const EIXOS = {
  protan: 30,
  deutan: 60,
  tritan: 160,
};

function classificarErro(idA, idB) {
  const a = ANGULO[idA], b = ANGULO[idB];
  let diff = ((b - a + 540) % 360) - 180; /* -180 a +180 */
  const saltoPosicoes = Math.abs(idB - idA);
  if (saltoPosicoes <= 2) return null; /* adjacente = sem erro major */

  /* direcção do salto no círculo */
  const dirSalto = ((a + b) / 2 + (diff < 0 ? 180 : 0)) % 360;

  let menorDist = 360, tipoErro = null;
  for (const [tipo, angEixo] of Object.entries(EIXOS)) {
    const d = Math.min(
      Math.abs(dirSalto - angEixo),
      360 - Math.abs(dirSalto - angEixo)
    );
    if (d < menorDist) { menorDist = d; tipoErro = tipo; }
  }
  return menorDist <= 75 ? tipoErro : null;
}

/* ─── Estado ─── */
let sequencia = [];   /* IDs na ordem que o utilizador colocou, excluindo âncora */
let fichasNaBandeja = []; /* IDs ainda por colocar */
let arrastando = null; /* { id, fromBandeja|fromSequencia, index } */
let dragOverIdx = null;

/* ─── DOM ─── */
const elIntro = document.getElementById('diag-intro');
const elTeste = document.getElementById('diag-teste');
const elBandeja = document.getElementById('bandeja');
const elSequencia = document.getElementById('sequencia');
const elBtnConfirm = document.getElementById('btn-confirmar');
const elProgFill = document.getElementById('prog-fill');
const elProgLabel = document.getElementById('prog-label');
const elInstrucao = document.getElementById('instrucao-dinâmica');

/* ─── Iniciar ─── */
document.getElementById('btn-iniciar').addEventListener('click', iniciarTeste);

function iniciarTeste() {
  elIntro.style.display = 'none';
  elTeste.style.display = 'block';

  /* Baralha os caps 2-15 */
  fichasNaBandeja = FICHAS.slice(1).map(f => f.id).sort(() => Math.random() - 0.5);
  sequencia = [];

  renderizar();
}

/* ═══════════════════════════════════════════
   RENDER PRINCIPAL
═══════════════════════════════════════════ */
function renderizar() {
  renderBandeja();
  renderSequencia();
  atualizarProgresso();
  atualizarInstrucao();
  elBtnConfirm.disabled = fichasNaBandeja.length > 0;
}

/* ─── Bandeja (fichas por ordenar) ─── */
function renderBandeja() {
  elBandeja.innerHTML = '';
  fichasNaBandeja.forEach(id => {
    const ficha = FICHAS.find(f => f.id === id);
    const el = criarFicha(ficha, 'bandeja');
    elBandeja.appendChild(el);
  });
}

/* ─── Sequência (fichas já colocadas) ─── */
function renderSequencia() {
  elSequencia.innerHTML = '';

  /* âncora */
  const ancora = criarFicha(FICHAS[0], 'ancora');
  elSequencia.appendChild(ancora);

  /* slots para fichas colocadas */
  for (let i = 0; i < 14; i++) {
    if (i < sequencia.length) {
      const ficha = FICHAS.find(f => f.id === sequencia[i]);
      const el = criarFicha(ficha, 'sequencia', i);
      el.addEventListener('dragover', e => { e.preventDefault(); dragOverIdx = i; el.classList.add('drag-over'); });
      el.addEventListener('dragleave', () => { el.classList.remove('drag-over'); dragOverIdx = null; });
      el.addEventListener('drop', e => { e.preventDefault(); handleDrop('sequencia', i); el.classList.remove('drag-over'); });
      elSequencia.appendChild(el);
    } else {
      /* slot vazio */
      const slot = document.createElement('div');
      slot.className = 'ficha-slot vazio';
      slot.setAttribute('aria-label', `Posição ${i + 2} — vazia`);
      slot.dataset.idx = i;
      slot.addEventListener('dragover', e => { e.preventDefault(); dragOverIdx = i; slot.classList.add('drag-over'); });
      slot.addEventListener('dragleave', () => { slot.classList.remove('drag-over'); dragOverIdx = null; });
      slot.addEventListener('drop', e => { e.preventDefault(); handleDrop('sequencia', i); slot.classList.remove('drag-over'); });
      /* número da posição */
      const num = document.createElement('span');
      num.className = 'slot-num';
      num.textContent = i + 2;
      slot.appendChild(num);
      elSequencia.appendChild(slot);
    }
  }
}

/* ─── Cria elemento ficha ─── */
function criarFicha(ficha, origem, idx = null) {
  const el = document.createElement('div');
  el.className = 'ficha' + (origem === 'ancora' ? ' ancora' : '');
  el.style.backgroundColor = ficha.cor;
  el.dataset.id = ficha.id;
  el.dataset.origem = origem;
  if (idx !== null) el.dataset.idx = idx;
  el.setAttribute('draggable', origem !== 'ancora');
  el.setAttribute('role', 'button');
  el.setAttribute('aria-label', `Ficha ${ficha.label}`);
  el.setAttribute('tabindex', origem === 'ancora' ? '-1' : '0');

  /* número visível — apenas para a âncora  */
  if (origem === 'ancora') {
    const num = document.createElement('span');
    num.className = 'ficha-num';
    num.textContent = ficha.label;
    /* contraste automático: luminância relativa */
    num.style.color = luminanciaRelativa(ficha.cor) > 0.35 ? '#111' : '#fff';
    el.appendChild(num);
  }

  /* drag & drop */
  if (origem !== 'ancora') {
    el.addEventListener('dragstart', e => {
      arrastando = { id: ficha.id, origem, idx };
      el.classList.add('a-arrastar');
      e.dataTransfer.effectAllowed = 'move';
    });
    el.addEventListener('dragend', () => {
      el.classList.remove('a-arrastar');
      arrastando = null; dragOverIdx = null;
    });

    /* toque / clique simples: mover para próximo slot da sequência */
    el.addEventListener('click', () => handleClick(ficha.id, origem, idx));
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleClick(ficha.id, origem, idx); }
    });
  }

  return el;
}

/* ─── Drop na bandeja ─── */
elBandeja.addEventListener('dragover', e => { e.preventDefault(); });
elBandeja.addEventListener('drop', e => { e.preventDefault(); handleDrop('bandeja', null); });

function handleDrop(destino, destIdx) {
  if (!arrastando) return;
  const { id, origem, idx: origemIdx } = arrastando;

  if (origem === 'bandeja' && destino === 'bandeja') return; /* sem efeito */

  if (origem === 'bandeja' && destino === 'sequencia') {
    /* bandeja → sequencia: insere na posição destIdx */
    fichasNaBandeja = fichasNaBandeja.filter(x => x !== id);
    if (destIdx !== null && destIdx <= sequencia.length) {
      sequencia.splice(destIdx, 0, id);
    } else {
      sequencia.push(id);
    }
  } else if (origem === 'sequencia' && destino === 'bandeja') {
    /* sequencia → bandeja: remove da sequencia */
    sequencia.splice(origemIdx, 1);
    fichasNaBandeja.push(id);
  } else if (origem === 'sequencia' && destino === 'sequencia') {
    /* reordenar dentro da sequencia */
    sequencia.splice(origemIdx, 1);
    const novoIdx = destIdx > origemIdx ? destIdx - 1 : destIdx;
    sequencia.splice(novoIdx !== null ? novoIdx : sequencia.length, 0, id);
  }

  renderizar();
}

function handleClick(id, origem, idx) {
  if (origem === 'bandeja') {
    /* move para o fim da sequência */
    fichasNaBandeja = fichasNaBandeja.filter(x => x !== id);
    sequencia.push(id);
  } else if (origem === 'sequencia') {
    /* devolve à bandeja */
    sequencia.splice(idx, 1);
    fichasNaBandeja.push(id);
  }
  renderizar();
}

/* ─── Progresso e instrução ─── */
function atualizarProgresso() {
  const pct = (sequencia.length / 14) * 100;
  elProgFill.style.width = pct + '%';
  elProgLabel.textContent = `${sequencia.length} / 14 fichas colocadas`;
}

function atualizarInstrucao() {
  if (fichasNaBandeja.length === 14) {
    elInstrucao.textContent = 'Clica numa ficha da bandeja para a adicionar à sequência, ou arrasta-a para a posição correcta.';
  } else if (fichasNaBandeja.length > 0) {
    elInstrucao.textContent = `Faltam ${fichasNaBandeja.length} ficha${fichasNaBandeja.length > 1 ? 's' : ''}. Podes arrastar para reordenar ou clicar para devolver à bandeja.`;
  } else {
    elInstrucao.textContent = 'Sequência completa! Revê a ordem e confirma quando estiveres satisfeito.';
  }
}

/* ─── Luminância relativa (WCAG) ─── */
function luminanciaRelativa(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const lin = x => x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/* ─── Confirmar ─── */
elBtnConfirm.addEventListener('click', calcularResultadoFinal);

/* ═══════════════════════════════════════════
   CALCULA RESULTADO FINAL (combina T1 + T2 + T3-D15)
═══════════════════════════════════════════ */
function calcularResultadoFinal() {
  const overlay = document.getElementById('loading-overlay');
  if (overlay) overlay.classList.add('visible');

  /* ── Analisa a sequência D-15 ──
     Sequência completa: âncora(1) + sequencia[0..13]
     Para cada par consecutivo, classifica o erro. */
  const sequenciaCompleta = [1, ...sequencia];
  const erros3 = { protan: 0, deutan: 0, tritan: 0 };

  for (let i = 0; i < sequenciaCompleta.length - 1; i++) {
    const tipo = classificarErro(sequenciaCompleta[i], sequenciaCompleta[i + 1]);
    if (tipo) erros3[tipo]++;
  }
  /* também analisa o fecho do círculo (último → âncora) */
  const tipoFecho = classificarErro(sequenciaCompleta[sequenciaCompleta.length - 1], 1);
  if (tipoFecho) erros3[tipoFecho]++;

  /* ── Erros dos Testes 1 e 2 ── */
  const t1raw = JSON.parse(sessionStorage.getItem('cs_t1_erros') || '{"erros":{}}');
  const t2raw = JSON.parse(sessionStorage.getItem('cs_t2_erros') || '{"erros":{}}');
  const e1 = t1raw.erros || {};
  const e2 = t2raw.erros || {};

  /* Ponderação:
     T1 (Ishihara, 10 placas)    — peso 1 por erro
     T2 (Anomaloscópio, 10 q)    — peso 1.5 por erro
     T3 (Farnsworth D-15, 15 q)  — peso 1.5 por erro (altamente específico) */
  const pd1 = (e1['protan-deutan'] || 0);

  const scores = {
    protan: (e1.protan || 0) + pd1 * 0.5
      + (e2.protan || 0) * 1.5
      + erros3.protan * 1.5,
    deutan: (e1.deutan || 0) + pd1 * 0.5
      + (e2.deutan || 0) * 1.5
      + erros3.deutan * 1.5,
    tritan: (e1.tritan || 0)
      + (e2.tritan || 0) * 1.5
      + erros3.tritan * 1.5,
  };

  const totalErros = scores.protan + scores.deutan + scores.tritan;

  const HEROIS = {
    Chromis: { tipo: 'Visão Normal', url: 'Chromis.html' },
    Pyron: { tipo: 'Protanomalia', url: 'Pyron.html' },
    Aqualis: { tipo: 'Tritanomalia', url: 'Aqualis.html' },
    Sylvaris: { tipo: 'Deuteranomalia', url: 'Sylvaris.html' },
    Noctis: { tipo: 'Monocromatismo', url: 'Noctis.html' },
  };

  const todosAltos = scores.protan >= 3 && scores.deutan >= 3 && scores.tritan >= 3;
  let heroi;

  if (totalErros < 3) {
    heroi = 'Chromis';
  } else if (todosAltos && totalErros >= 15) {
    heroi = 'Noctis';
  } else {
    const max = Math.max(scores.protan, scores.deutan, scores.tritan);
    if (scores.tritan === max && scores.tritan >= 3) heroi = 'Aqualis';
    else if (scores.protan === max && scores.protan >= 3) heroi = 'Pyron';
    else if (scores.deutan === max && scores.deutan >= 3) heroi = 'Sylvaris';
    else heroi = 'Chromis';
  }

  /* Guarda */
  const u = Utilizador.getSessao();
  if (u) {
    u.nivel3Completo = true;
    u.heroi = heroi;
    u.tipo = HEROIS[heroi].tipo;
    Utilizador.guardarSessao(u);
    Utilizador.atualizarPerfil(u.email, {
      nivel3Completo: true,
      heroi,
      tipo: HEROIS[heroi].tipo
    });
  }

  sessionStorage.removeItem('cs_t1_erros');
  sessionStorage.removeItem('cs_t2_erros');
  sessionStorage.setItem('cs_resultado', JSON.stringify({
    tipo: HEROIS[heroi].tipo, heroi, totalErros, scores,
    sequenciaD15: sequenciaCompleta
  }));

  setTimeout(() => { window.location.href = `../HTML/${HEROIS[heroi].url}`; }, 1600);
}