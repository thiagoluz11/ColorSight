import Utilizador from '../MODELS/Utilizador.js';

document.addEventListener('DOMContentLoaded', () => {
  // ── Session Logic ──
  const logado = Utilizador.estaAutenticado();
  const user = Utilizador.getSessao();

  // ── Session-based Greeting & Left Stats Card Logic ──
  let userName = 'Visitante';
  let visionType = 'Sem sessão iniciada';
  let pct = '—';

  if (user) {
    userName = user.nome ? user.nome.split(' ')[0] : 'Utilizador';
    if (user.isAdmin) {
      visionType = 'Administrador';
      pct = '—';
    } else if (user.tipo) {
      visionType = user.tipo;
    } else if (user.daltonismo === true) {
      visionType = 'Deuteranopia'; // standard fallback
    } else {
      visionType = 'Visão cromática normal';
    }
  }

  // Determine population percentage based on visionType
  const lowerVision = visionType.toLowerCase();
  if (lowerVision.includes('deuteranopia') || lowerVision.includes('deuteranomalia')) {
    pct = '6%';
  } else if (lowerVision.includes('protanopia') || lowerVision.includes('protanomalia')) {
    pct = '1%';
  } else if (lowerVision.includes('tritanopia') || lowerVision.includes('tritanomalia')) {
    pct = '0.01%';
  } else if (lowerVision.includes('acromatopsia') || lowerVision.includes('monocromatismo')) {
    pct = '0.003%';
  } else if (lowerVision.includes('normal')) {
    pct = '92%';
  } else {
    pct = '—';
  }

  // Populate left stats card dynamically
  const statUserTypeEl = document.getElementById('stat-user-type');
  const statWorldPctEl = document.getElementById('stat-world-pct');
  if (statUserTypeEl) statUserTypeEl.textContent = visionType;
  if (statWorldPctEl) statWorldPctEl.textContent = pct;

  // ── Chatbot Logic ──
  const chatBody = document.querySelector('.chat-body');
  const chatInput = document.querySelector('.chat-input input');
  const sendBtn = document.querySelector('.chat-input button');

  if (!chatBody || !chatInput || !sendBtn) {
    console.error('Elementos do chat não encontrados!');
    return;
  }

  // System instructions for Gemini
  const SYSTEM_PROMPT = "És o Spectrus, um assistente especializado em daltonismo da plataforma ColorSight. Respondes SEMPRE em português de Portugal. Respondes APENAS sobre daltonismo, tipos de visão cromática, dicas práticas para daltônicos, apps úteis, direitos na escola e trabalho, condução, moda, alimentação e qualidade de vida. Se a pergunta não for sobre daltonismo, redireciona educadamente para o tema. Sê empático, claro e útil. Responde de forma concisa.";

  // Store conversation history for contextual dialogue (alternating roles user/model)
  const conversationHistory = [];

  // Auto-scroll function
  function scrollToBottom() {
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  // Format response helper (converts Markdown bold and lists to HTML)
  function formatBotResponse(text) {
    let formatted = text;
    // Replace **text** with <strong>text</strong>
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Replace newlines with <br>
    formatted = formatted.replace(/\n/g, '<br>');
    return formatted;
  }

  // Append user message
  function addUserMessage(text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message user';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = text;

    msgDiv.appendChild(contentDiv);
    chatBody.appendChild(msgDiv);
    scrollToBottom();
  }

  // Append bot message
  function addBotMessage(text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message bot';

    const avatarImg = document.createElement('img');
    avatarImg.src = '../IMG/Spectruspfp.png';
    avatarImg.alt = 'Spectrus';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.innerHTML = formatBotResponse(text);

    msgDiv.appendChild(avatarImg);
    msgDiv.appendChild(contentDiv);
    chatBody.appendChild(msgDiv);
    scrollToBottom();
  }

  // Inject initial welcome message dynamically
  if (user) {
    addBotMessage(`Olá ${userName}! 🔴\nJá sei que tens o perfil de ${visionType}.\nPosso ajudar-te com acessibilidade, filtros de cor, apps úteis, dicas do dia a dia e muito mais.\nPergunta-me o que quiseres!✨`);
  } else {
    addBotMessage(`Olá! 👋\nBem-vindo ao Chatbot Spectrus. Podes iniciar sessão no topo para veres as tuas estatísticas personalizadas, ou perguntar-me diretamente sobre daltonismo, filtros de cor, acessibilidade ou apps úteis! ✨`);
  }

  // Typing indicator helpers
  function showTypingIndicator() {
    const indicatorDiv = document.createElement('div');
    indicatorDiv.className = 'message bot typing';
    indicatorDiv.id = 'typing-indicator';

    const avatarImg = document.createElement('img');
    avatarImg.src = '../IMG/Spectruspfp.png';
    avatarImg.alt = 'Spectrus';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';

    const dotsDiv = document.createElement('div');
    dotsDiv.className = 'typing-dots';
    dotsDiv.innerHTML = '<span></span><span></span><span></span>';

    contentDiv.appendChild(dotsDiv);
    indicatorDiv.appendChild(avatarImg);
    indicatorDiv.appendChild(contentDiv);
    chatBody.appendChild(indicatorDiv);
    scrollToBottom();
  }

  function removeTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) {
      indicator.remove();
    }
  }

  // Main send message handler
  async function handleSendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    // Clear input
    chatInput.value = '';

    // Show user message
    addUserMessage(text);

    // Show typing indicator
    showTypingIndicator();

    // Load API Key dynamically (config.json first, fallback to .env)
    let API_KEY = '';
    try {
      const resJson = await fetch('../../config.json');
      if (resJson.ok) {
        const data = await resJson.json();
        if (data.GEMINI_API_KEY) {
          API_KEY = data.GEMINI_API_KEY.trim();
        }
      }
      if (!API_KEY) {
        const resEnv = await fetch('../../.env');
        if (resEnv.ok) {
          const envText = await resEnv.text();
          const match = envText.match(/GEMINI_API_KEY\s*=\s*(.+)/);
          if (match) {
            API_KEY = match[1].trim();
          }
        }
      }
    } catch (err) {
      console.warn('Não foi possível carregar a chave de API:', err);
    }

    // Helper for local responses (mock / fallback)
    function handleLocalMockResponse(userText) {
      const lowerText = userText.toLowerCase();
      if (lowerText.includes('olá') || lowerText.includes('ola') || lowerText.includes('bom dia') || lowerText.includes('boa tarde')) {
        addBotMessage(`Olá! Sou o Spectrus. 👋\n\nPergunta-me sobre daltonismo, condução ou os tipos de visão!`);
      } else if (lowerText.includes('tipo') || lowerText.includes('daltonismo') || lowerText.includes('visão') || lowerText.includes('visao') || lowerText.includes('daltónico') || lowerText.includes('daltonico')) {
        addBotMessage('Existem três categorias principais de daltonismo:\n\n• **Protanopia/Protanomalia**: Dificuldade em perceber a cor vermelha.\n• **Deuteranopia/Deuteranomalia**: Dificuldade em perceber o verde (mais comum).\n• **Tritanopia/Tritanomalia**: Dificuldade em distinguir tons de azul e verde (muito rara).\n\nTens alguma dúvida sobre um tipo específico?');
      } else if (lowerText.includes('condução') || lowerText.includes('conduzir') || lowerText.includes('carta') || lowerText.includes('semáforo') || lowerText.includes('semaforo')) {
        addBotMessage('Em Portugal, a maioria das pessoas daltónicas pode tirar a carta de condução sem impedimentos! Orientam-se facilmente pela posição das luzes nos semáforos (vermelho em cima, amarelo no meio, verde em baixo).');
      } else if (lowerText.includes('moda') || lowerText.includes('roupa') || lowerText.includes('vestir')) {
        addBotMessage('Para pessoas com daltonismo, vestir e combinar roupas pode ser facilitado organizando o guarda-roupa por etiquetas de cores, usando tons neutros (preto, branco, cinzento, azul-escuro) ou utilizando aplicações de telemóvel para detetar as cores das peças.');
      } else if (lowerText.includes('app') || lowerText.includes('aplicação') || lowerText.includes('aplicacoes') || lowerText.includes('aplicações') || lowerText.includes('links')) {
        addBotMessage('Boa pergunta! Algumas das melhores apps para identificar cores são:\n• **Color Blind Pal** — identifica cores em tempo real com a câmara.\n• **Seeing AI** — descreve o que está à tua frente, incluindo cores.\n• **Color Name AR** — diz o nome exato da cor que estás a ver.\n\nQuer que te envie os links? 😊');
      } else {
        addBotMessage(`Olá! Sou o Spectrus, o teu assistente especializado em daltonismo. Como estou em modo offline, tenta perguntar-me sobre as melhores apps, condução, moda ou os tipos de visão!`);
      }
    }

    if (API_KEY.trim() === '') {
      setTimeout(() => {
        removeTypingIndicator();
        handleLocalMockResponse(text);
      }, 1000);
      return;
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

    // Add user prompt to conversation history
    conversationHistory.push({
      role: 'user',
      parts: [{ text: text }]
    });

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: conversationHistory,
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }]
          }
        })
      });

      removeTypingIndicator();

      if (!response.ok) {
        throw new Error(`Erro na rede: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const botText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Desculpa, não consegui obter uma resposta.';

      // Add assistant response to history
      conversationHistory.push({
        role: 'model',
        parts: [{ text: botText }]
      });

      addBotMessage(botText);

    } catch (error) {
      console.error('Erro na chamada da API, a recorrer ao modo demo:', error);
      removeTypingIndicator();

      // Remove last user message from history so the alternating history pattern remains intact on retry
      conversationHistory.pop();

      // Fallback to local mock response
      handleLocalMockResponse(text);
    }
  }

  // Bind event listeners
  sendBtn.addEventListener('click', handleSendMessage);
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  });

  // Scroll to bottom initially to show latest messages
  scrollToBottom();
});
