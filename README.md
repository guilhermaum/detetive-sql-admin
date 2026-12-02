# Painel de conteúdo · Detetive SQL

Aplicação React independente para administrar os casos e níveis da API do Detetive SQL. O projeto fica fora de `fctool-game-devkit`.

## Executar

1. Inicie a API em `sql-detective-api` com `npm install` e `npm run dev`.
2. Neste diretório, instale as dependências e inicie o painel:

```bash
npm install
npm run dev
```

Em desenvolvimento, o painel acessa `http://localhost:3000`; em produção, usa `https://sql-detective-api.vercel.app`. Para apontar para outra API, defina `VITE_API_BASE_URL` (veja `.env.example`) antes de iniciar o Vite.

## Organização

- `src/app`: composição da aplicação e coordenação das ações de conteúdo.
- `src/features/cases`: repositório com busca e filtros, console SQL, ficha e formulário de casos.
- `src/features/levels`: níveis, formulário e visualização detalhada.
- `src/shared`: cliente HTTP, tipos e componentes compartilhados.
- `src/styles`: identidade visual e regras responsivas.

Casos novos exigem um arquivo SQL. Na edição, o SQL e o diagrama são opcionais. O resultado esperado de cada nível é editado como pares de chave e valor e salvo no formato aceito pelo jogo, junto com as três dicas SQL.

O console do painel usa `POST /cases/:caseId/query`, disponível nesta API, e aceita apenas consultas `SELECT`/`WITH` em modo somente leitura. A resposta mostra no máximo 200 linhas por execução. Se o painel estiver em produção, publique a atualização da API junto com o front-end para habilitar o console.
