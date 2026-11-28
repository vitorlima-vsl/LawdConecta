# À MESA com a LAWD — Stand Interativo Café com Case À MESA

Aplicação **mobile-first** em **React + TypeScript + Tailwind CSS** desenvolvida para o stand da **LAWD (Liga Acadêmica de Desenvolvimento Web — UFS)** no evento **Café com Case À MESA**.

## Funcionalidades
- **Identificação por etapas (3 passos rápidos):** nome, idade, contato opcional (`@instagram`/e-mail), instituição (UFS, UNIT, Outra IES, Mercado), área/curso, interesses no evento e conhecimento prévio sobre a LAWD.
- **Quiz de Personalidade (4 etapas):** antropomorfismo com 6 ingredientes da gastronomia sergipana (**Amendoim, Milho, Macaxeira, Caranguejo, Coco e Aratu**), ilustrações vetoriais exclusivas, personalidade secundária, empate predominante e desempate proporcional.
- **Maior Compatibilidade & Precedência FIFO:** ao final do quiz, forma duplas exclusivas pela maior compatibilidade (Seção 11) com precedência por ordem de cadastro (`#ID menor primeiro`), além de permitir testar combinações manualmente e avaliar o stand (1–5 estrelas + feedback).
- **Painel Administrativo (`/admin`):** protegido por `LAWD` / `LV2002`, com KPIs, nota média e feedbacks, gráficos, **Relatório de Duplas / Casais (CSV e PDF)**, exportação CSV, busca/filtros e botão **Desabilitar / Ativar Demos (Modo Dia do CCC)** com modal de confirmação.

## Clean Architecture & Vercel + Neon Postgres
```
api/                 # Vercel Serverless Functions conectadas ao Neon Postgres (@neondatabase/serverless)
src/
├── domain/          # Entidades, dados do briefing, motor do quiz, compatibilidade FIFO, validações e Port
├── application/     # Casos de uso (SubmitQuiz, SubmitFeedback, SetDemosEnabled, etc.) e auth ADM
├── infrastructure/  # Adapters de persistência (LocalStorage + HttpApi) e schema.sql
└── presentation/    # Interface React + Tailwind mobile-first (Dark Mode exclusivo)
```

### Deploy Gratuito na Vercel com Banco Neon Postgres (passo a passo)
1. Suba este projeto para um repositório no **GitHub**.
2. Acesse [vercel.com](https://vercel.com), clique em **Add New → Project** e importe o repositório.
3. No painel do projeto criado na Vercel, abra a aba **Storage → Create Database → Neon (Serverless Postgres)** (plano gratuito). A Vercel cria o banco e injeta `DATABASE_URL` automaticamente.
4. Em **Settings → Environment Variables**, adicione:
   - `VITE_DATA_SOURCE` = `api`
5. Clique em **Deployments → Redeploy**. Na primeira requisição, a API cria automaticamente todas as tabelas e carrega os 10 registros demo (que podem ser desabilitados com 1 clique no `/admin` no dia do evento!).

## Comandos Locais
```bash
npm install
npm run dev            # Ambiente de desenvolvimento (localStorage)
npm test               # Testes unitários (Vitest)
npm run build          # Build de produção
```
