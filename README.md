# Sistema de Gerenciamento de Biblioteca

Sistema de console desenvolvido em JavaScript (Node.js) com orientação a objetos para gerenciar livros, usuários, empréstimos e devoluções.

## Requisitos

- [Node.js](https://nodejs.org/) instalado

## Como executar

```bash
node biblioteca.js
```

## Funcionalidades

| Opção | Descrição |
|-------|-----------|
| 1 | Cadastrar livro |
| 2 | Cadastrar usuário |
| 3 | Emprestar livro |
| 4 | Devolver livro |
| 5 | Relatório de livros emprestados |
| 6 | Relatório geral de livros |
| 7 | Listar usuários |
| 0 | Sair (exibe relatório final) |

## Estrutura das classes

### `Livro`
Representa um livro do acervo.
- `id`, `titulo`, `autor`
- `disponivel` — booleano que indica disponibilidade
- `emprestadoPara` — nome do usuário que está com o livro
- `status` — getter que retorna o estado legível do livro

### `Usuario`
Representa um usuário da biblioteca.
- `id`, `nome`
- `livrosEmprestados` — lista de IDs dos livros em seu poder
- `pegarLivro(livro)` — registra um empréstimo
- `devolverLivro(livroId)` — remove o livro da lista

### `Biblioteca`
Gerencia todo o sistema.
- `cadastrarLivro(titulo, autor)` — adiciona um livro ao acervo
- `cadastrarUsuario(nome)` — adiciona um usuário
- `emprestarLivro(livroId, usuarioId)` — realiza o empréstimo, impedindo duplicidade
- `devolverLivro(livroId, usuarioId)` — processa a devolução com validação de posse
- `relatorioEmprestados()` — lista apenas livros emprestados
- `relatorioGeral()` — lista todos os livros com seu status
- `listarUsuarios()` — lista usuários e seus livros

## Regras de negócio

- Um livro **não pode ser emprestado** se já estiver emprestado.
- Somente o **usuário que pegou o livro** pode devolvê-lo.
- Ao encerrar o sistema, todos os livros são exibidos com seu status final.
