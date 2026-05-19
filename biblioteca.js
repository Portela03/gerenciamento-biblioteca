const readline = require('readline');

// ─── Classes ────────────────────────────────────────────────────────────────

class Livro {
  constructor(id, titulo, autor) {
    this.id = id;
    this.titulo = titulo;
    this.autor = autor;
    this.disponivel = true;
    this.emprestadoPara = null;
  }

  get status() {
    return this.disponivel ? 'Disponível' : `Emprestado para: ${this.emprestadoPara}`;
  }
}

class Usuario {
  constructor(id, nome) {
    this.id = id;
    this.nome = nome;
    this.livrosEmprestados = [];
  }

  pegarLivro(livro) {
    this.livrosEmprestados.push(livro.id);
  }

  devolverLivro(livroId) {
    this.livrosEmprestados = this.livrosEmprestados.filter(id => id !== livroId);
  }
}

class Biblioteca {
  constructor() {
    this.livros = [];
    this.usuarios = [];
    this._nextLivroId = 1;
    this._nextUsuarioId = 1;
  }

  // ── Livros ──────────────────────────────────────────────────────────────

  cadastrarLivro(titulo, autor) {
    const livro = new Livro(this._nextLivroId++, titulo, autor);
    this.livros.push(livro);
    return livro;
  }

  buscarLivro(id) {
    return this.livros.find(l => l.id === id) || null;
  }

  // ── Usuários ─────────────────────────────────────────────────────────────

  cadastrarUsuario(nome) {
    const usuario = new Usuario(this._nextUsuarioId++, nome);
    this.usuarios.push(usuario);
    return usuario;
  }

  buscarUsuario(id) {
    return this.usuarios.find(u => u.id === id) || null;
  }

  // ── Empréstimos ──────────────────────────────────────────────────────────

  emprestarLivro(livroId, usuarioId) {
    const livro = this.buscarLivro(livroId);
    const usuario = this.buscarUsuario(usuarioId);

    if (!livro) return { ok: false, msg: 'Livro não encontrado.' };
    if (!usuario) return { ok: false, msg: 'Usuário não encontrado.' };
    if (!livro.disponivel) return { ok: false, msg: `"${livro.titulo}" já está emprestado.` };

    livro.disponivel = false;
    livro.emprestadoPara = usuario.nome;
    usuario.pegarLivro(livro);

    return { ok: true, msg: `"${livro.titulo}" emprestado para ${usuario.nome}.` };
  }

  devolverLivro(livroId, usuarioId) {
    const livro = this.buscarLivro(livroId);
    const usuario = this.buscarUsuario(usuarioId);

    if (!livro) return { ok: false, msg: 'Livro não encontrado.' };
    if (!usuario) return { ok: false, msg: 'Usuário não encontrado.' };
    if (livro.disponivel) return { ok: false, msg: `"${livro.titulo}" não está emprestado.` };
    if (livro.emprestadoPara !== usuario.nome)
      return { ok: false, msg: `"${livro.titulo}" não está emprestado para ${usuario.nome}.` };

    livro.disponivel = true;
    livro.emprestadoPara = null;
    usuario.devolverLivro(livroId);

    return { ok: true, msg: `"${livro.titulo}" devolvido com sucesso.` };
  }

  // ── Relatórios ───────────────────────────────────────────────────────────

  relatorioEmprestados() {
    const emprestados = this.livros.filter(l => !l.disponivel);
    if (emprestados.length === 0) return 'Nenhum livro emprestado no momento.';
    return emprestados
      .map(l => `  [ID ${l.id}] "${l.titulo}" (${l.autor}) → ${l.status}`)
      .join('\n');
  }

  relatorioGeral() {
    if (this.livros.length === 0) return 'Nenhum livro cadastrado.';
    return this.livros
      .map(l => `  [ID ${l.id}] "${l.titulo}" (${l.autor}) — ${l.status}`)
      .join('\n');
  }

  listarUsuarios() {
    if (this.usuarios.length === 0) return 'Nenhum usuário cadastrado.';
    return this.usuarios
      .map(u => `  [ID ${u.id}] ${u.nome} — Livros em mãos: [${u.livrosEmprestados.join(', ') || 'nenhum'}]`)
      .join('\n');
  }
}

// ─── Interface de console ────────────────────────────────────────────────────

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const bib = new Biblioteca();

// Dados iniciais para demonstração
bib.cadastrarLivro('O Hobbit', 'J.R.R. Tolkien');
bib.cadastrarLivro('1984', 'George Orwell');
bib.cadastrarLivro('Dom Casmurro', 'Machado de Assis');
bib.cadastrarUsuario('Alice');
bib.cadastrarUsuario('Bruno');

function pergunta(prompt) {
  return new Promise(resolve => rl.question(prompt, resolve));
}

function linha() {
  console.log('─'.repeat(50));
}

async function menuPrincipal() {
  console.clear();
  linha();
  console.log('       SISTEMA DE GERENCIAMENTO DE BIBLIOTECA');
  linha();
  console.log(' 1. Cadastrar livro');
  console.log(' 2. Cadastrar usuário');
  console.log(' 3. Emprestar livro');
  console.log(' 4. Devolver livro');
  console.log(' 5. Relatório — livros emprestados');
  console.log(' 6. Relatório geral de livros');
  console.log(' 7. Listar usuários');
  console.log(' 0. Sair');
  linha();
  return pergunta(' Escolha uma opção: ');
}

async function run() {
  let sair = false;

  while (!sair) {
    const opcao = (await menuPrincipal()).trim();
    console.log();

    switch (opcao) {
      case '1': {
        const titulo = await pergunta(' Título do livro: ');
        const autor = await pergunta(' Autor: ');
        const livro = bib.cadastrarLivro(titulo.trim(), autor.trim());
        console.log(`\n ✔ Livro cadastrado! [ID ${livro.id}] "${livro.titulo}"`);
        break;
      }

      case '2': {
        const nome = await pergunta(' Nome do usuário: ');
        const usuario = bib.cadastrarUsuario(nome.trim());
        console.log(`\n ✔ Usuário cadastrado! [ID ${usuario.id}] ${usuario.nome}`);
        break;
      }

      case '3': {
        console.log('\n Livros disponíveis:');
        console.log(bib.relatorioGeral());
        console.log('\n Usuários:');
        console.log(bib.listarUsuarios());
        const livroId = parseInt(await pergunta('\n ID do livro: '), 10);
        const usuarioId = parseInt(await pergunta(' ID do usuário: '), 10);
        const res = bib.emprestarLivro(livroId, usuarioId);
        console.log(`\n ${res.ok ? '✔' : '✖'} ${res.msg}`);
        break;
      }

      case '4': {
        console.log('\n Livros emprestados:');
        console.log(bib.relatorioEmprestados());
        console.log('\n Usuários:');
        console.log(bib.listarUsuarios());
        const livroId = parseInt(await pergunta('\n ID do livro a devolver: '), 10);
        const usuarioId = parseInt(await pergunta(' ID do usuário: '), 10);
        const res = bib.devolverLivro(livroId, usuarioId);
        console.log(`\n ${res.ok ? '✔' : '✖'} ${res.msg}`);
        break;
      }

      case '5': {
        linha();
        console.log(' LIVROS EMPRESTADOS NO MOMENTO');
        linha();
        console.log(bib.relatorioEmprestados());
        break;
      }

      case '6': {
        linha();
        console.log(' RELATÓRIO GERAL DE LIVROS');
        linha();
        console.log(bib.relatorioGeral());
        break;
      }

      case '7': {
        linha();
        console.log(' USUÁRIOS CADASTRADOS');
        linha();
        console.log(bib.listarUsuarios());
        break;
      }

      case '0': {
        linha();
        console.log(' RELATÓRIO FINAL — STATUS DE TODOS OS LIVROS');
        linha();
        console.log(bib.relatorioGeral());
        linha();
        console.log(' Encerrando o sistema. Até logo!');
        linha();
        sair = true;
        break;
      }

      default:
        console.log(' Opção inválida. Tente novamente.');
    }

    if (!sair) {
      await pergunta('\n Pressione Enter para continuar...');
    }
  }

  rl.close();
}

run();
