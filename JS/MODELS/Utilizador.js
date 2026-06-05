/* ═══════════════════════════════════════════
   MODELS/Utilizador.js
   Modelo do utilizador — lê e escreve no db.json
   via fetch (local server obrigatório)
═══════════════════════════════════════════ */

const DB_URL = '../db.json';

class Utilizador {
  constructor({ id, nome, email, password, daltonismo, heroi, tipo, dataCriacao }) {
    this.id          = id;
    this.nome        = nome;
    this.email       = email;
    this.password    = password;
    this.daltonismo  = daltonismo;
    this.heroi       = heroi || null;
    this.tipo        = tipo  || null;
    this.dataCriacao = dataCriacao || new Date().toISOString().split('T')[0];
  }

  /* ── Carrega todos os utilizadores do db.json ── */
  static async getAll() {
    try {
      const res  = await fetch(DB_URL, { cache: 'no-store' });
      const data = await res.json();
      return data.utilizadores.map(u => new Utilizador(u));
    } catch (err) {
      console.error('[Utilizador] Erro ao carregar db.json:', err);
      return [];
    }
  }

  /* ── Encontra um utilizador por email ── */
  static async findByEmail(email) {
    const todos = await Utilizador.getAll();
    return todos.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  /* ── Valida credenciais — devolve o utilizador ou null ── */
  static async login(email, password) {
    const user = await Utilizador.findByEmail(email);
    if (!user) return null;
    if (user.password !== password) return null;
    return user;
  }

  /* ── Regista novo utilizador (guarda em sessionStorage como fila) ──
     Nota: fetch não permite POST a ficheiro estático.
     Usamos localStorage para simular persistência no browser.        */
  static async registar({ nome, email, password, daltonismo }) {
    /* verifica duplicado */
    const existente = await Utilizador.findByEmail(email);
    if (existente) throw new Error('Este email já está registado.');

    /* gera novo id */
    const todos = await Utilizador.getAll();
    const novoId = todos.length > 0 ? Math.max(...todos.map(u => u.id)) + 1 : 1;

    const novoUser = new Utilizador({ id: novoId, nome, email, password, daltonismo });

    /* persiste no localStorage (simula escrita ao db.json) */
    const local = JSON.parse(localStorage.getItem('cs_utilizadores') || '[]');
    local.push(novoUser);
    localStorage.setItem('cs_utilizadores', JSON.stringify(local));

    return novoUser;
  }

  /* ── Carrega também utilizadores do localStorage ── */
  static async getAllComLocal() {
    const doFicheiro = await Utilizador.getAll();
    const doLocal    = JSON.parse(localStorage.getItem('cs_utilizadores') || '[]')
                         .map(u => new Utilizador(u));
    /* evita duplicados por email */
    const emails = new Set(doFicheiro.map(u => u.email));
    const extras = doLocal.filter(u => !emails.has(u.email));
    return [...doFicheiro, ...extras];
  }

  /* ── findByEmail com fallback ao localStorage ── */
  static async findByEmailComLocal(email) {
    const todos = await Utilizador.getAllComLocal();
    return todos.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  /* ── Login com fallback ao localStorage ── */
  static async loginComLocal(email, password) {
    const user = await Utilizador.findByEmailComLocal(email);
    if (!user) return null;
    if (user.password !== password) return null;
    return user;
  }

  /* ── Sessão: guarda utilizador autenticado ── */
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
}

export default Utilizador;