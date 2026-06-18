/* ═══════════════════════════════════════════
   MODELS/Utilizador.js
═══════════════════════════════════════════ */

const STORAGE_KEY = 'cs_utilizadores';

class Utilizador {
  constructor({ id, nome, email, password, daltonismo, heroi, tipo, dataCriacao,
    nivel1Completo, nivel2Completo, nivel3Completo, isAdmin }) {
    this.id = id;
    this.nome = nome;
    this.email = email;
    this.password = password;
    this.daltonismo = daltonismo;
    this.heroi = heroi || null;
    this.tipo = tipo || null;
    this.dataCriacao = dataCriacao || new Date().toISOString().split('T')[0];
    this.nivel1Completo = nivel1Completo || false;
    this.nivel2Completo = nivel2Completo || false;
    this.nivel3Completo = nivel3Completo || false;
    this.isAdmin = isAdmin || false;
  }

  static getAll() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      let list = raw ? JSON.parse(raw).map(u => new Utilizador(u)) : [];

      // Auto-seed admin se a lista for vazia ou não contiver admins
      if (list.length === 0 || !list.some(u => u.isAdmin)) {
        const adminUser = new Utilizador({
          id: 0,
          nome: 'Administrador',
          email: 'admin@colorsight.pt',
          password: 'admin',
          daltonismo: false,
          heroi: null,
          tipo: 'Administrador',
          nivel1Completo: true,
          nivel2Completo: true,
          nivel3Completo: true,
          isAdmin: true
        });
        list.push(adminUser);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      }
      return list;
    } catch { return []; }
  }

  static findByEmail(email) {
    return Utilizador.getAll().find(
      u => u.email.toLowerCase() === email.toLowerCase()
    ) || null;
  }

  static registar({ nome, email, password, daltonismo, heroi, tipo,
    nivel1Completo, nivel2Completo, nivel3Completo }) {
    if (Utilizador.findByEmail(email)) throw new Error('Este email já está registado.');
    const todos = Utilizador.getAll();
    const novoId = todos.length > 0 ? Math.max(...todos.map(u => u.id)) + 1 : 1;
    const novoUser = new Utilizador({
      id: novoId, nome, email, password, daltonismo, heroi, tipo,
      nivel1Completo, nivel2Completo, nivel3Completo,
      isAdmin: false
    });
    todos.push(novoUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    return novoUser;
  }

  static eliminarUtilizador(email) {
    let todos = Utilizador.getAll();
    todos = todos.filter(u => u.email.toLowerCase() !== email.toLowerCase());
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  static login(email, password) {
    const user = Utilizador.findByEmail(email);
    if (!user) return null;
    if (user.password !== password) return null;
    return user;
  }

  static guardarSessao(user) {
    sessionStorage.setItem('cs_user', JSON.stringify(user));
  }

  static getSessao() {
    const raw = sessionStorage.getItem('cs_user');
    return raw ? new Utilizador(JSON.parse(raw)) : null;
  }

  static terminarSessao() {
    sessionStorage.removeItem('cs_user');
  }

  static estaAutenticado() {
    return !!sessionStorage.getItem('cs_user');
  }

  static atualizarPerfil(email, campos) {
    /* ── atualiza localStorage ── */
    const todos = Utilizador.getAll();
    const idx = todos.findIndex(u => u.email.toLowerCase() === email.toLowerCase());
    if (idx === -1) return;
    Object.assign(todos[idx], campos);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));

    /* ── atualiza sessão sem perder campos extra ──
       Lemos o raw JSON (para não perder propriedades não listadas no construtor),
       fazemos merge e guardamos de volta. */
    const rawSessao = sessionStorage.getItem('cs_user');
    if (rawSessao) {
      const dadosSessao = JSON.parse(rawSessao);
      if (dadosSessao.email && dadosSessao.email.toLowerCase() === email.toLowerCase()) {
        Object.assign(dadosSessao, campos);
        sessionStorage.setItem('cs_user', JSON.stringify(dadosSessao));
      }
    }
  }
}

export default Utilizador;