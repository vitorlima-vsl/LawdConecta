# Lawd Conecta — À MESA com a LAWD (Café com Case À MESA)

Aplicação **mobile-first** em **React + TypeScript + Tailwind CSS** desenvolvida para o stand da **LAWD (Liga Acadêmica de Desenvolvimento Web — UFS)** no evento **Café com Case À MESA**.

## Rotas & Funcionalidades
- **Experiência do Visitante (`/`):**
  - **Identificação por etapas (3 passos rápidos):** nome, idade, contato opcional (`@instagram`/e-mail/telefone), instituição (UFS, UNIT, Outra IES, Mercado), área/curso, interesses no evento e conhecimento prévio sobre a LAWD.
  - **Quiz de Personalidade (4 etapas com confirmação explícita):** antropomorfismo com 6 ingredientes da gastronomia sergipana (**Amendoim, Milho, Macaxeira, Caranguejo, Coco e Aratu**), ilustrações vetoriais exclusivas, personalidade secundária e desempate proporcional.
  - **Formação Oficial de Duplas & Avaliação:** duplas **100% complementares** ficam fechadas definitivamente; duplas provisórias (`< 100%`) evoluem automaticamente quando entra alguém com maior compatibilidade, respeitando a precedência por ordem de cadastro (`#ID menor primeiro`). Inclui avaliação do stand (1–5 estrelas + comentário) e testador manual de combinações.
- **Painel Ao Vivo do Monitor (`/duplas`):**
  - Atualização automática a cada **8 segundos** com coluna lateral de status + fila de espera em PC/monitor vertical e foco imediato nas **Duplas Mais Recentes** (no celular mantém o layout empilhado completo).
- **Comparador Interativo de Compatibilidade (`/comparar`):**
  - Simulador livre estilo *VS* onde é possível fixar uma pessoa (ou ingrediente) e ir comparando a afinidade com os demais participantes da mesa — mantendo as duplas oficiais de `/duplas` 100% intactas.
- **Painel Administrativo (`/admin`):**
  - Protegido por login (`LAWD` / `LV2002`), com KPIs, nota média e feedbacks, gráficos de distribuição, **Relatório de Duplas (CSV e Impressão/PDF)**, exportação completa de participantes e botão **Desabilitar / Ativar Demos (Modo Dia do CCC)** com modal de confirmação.
- **Acessibilidade Integrada (`Aa` / Visão):**
  - Escala de fonte (`100%` a `137.5%`), modos **Padrão LAWD**, **Alto Contraste**, **Daltonismo Vermelho-Verde (Okabe-Ito Azul + Ouro)**, **Daltonismo Azul-Amarelo (Ciano + Magenta)** e botão de reset rápido.

## Arquitetura (Clean Architecture + Serverless)
```text
api/                 # Vercel Serverless Functions (ESM, região gru1 - São Paulo) + @neondatabase/serverless
src/
├── domain/          # Entidades, matriz do briefing, motor do quiz, duplas FIFO/100% e validações
├── application/     # Casos de uso (SubmitQuiz, SubmitFeedback, SetDemosEnabled, Analytics) e auth ADM
├── infrastructure/  # Repositórios (HttpApi + LocalStorage), seeds demo e schema.sql
└── presentation/    # UI React + Tailwind (Dark Mode exclusivo + temas de acessibilidade)
```

## Deploy Gratuito na Vercel com Banco Neon Postgres (Configuração Completa)

O arquivo [`vercel.json`](./vercel.json) já entrega toda a configuração de rotas SPA, headers de segurança (CSP, `X-Frame-Options`, `Referrer-Policy`) e região das Serverless Functions em **São Paulo (`gru1`)**.

1. Suba este projeto para um repositório no **GitHub**.
2. Acesse [vercel.com](https://vercel.com), clique em **Add New → Project** e importe o repositório:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. No painel do projeto na Vercel, abra **Storage → Create Database → Neon (Serverless Postgres)** (plano Hobby/Free, região `South America East 1 — São Paulo` recomendada). A integração injeta `DATABASE_URL` automaticamente.
4. Em **Settings → Environment Variables**, adicione para *Production / Preview / Development*:
   - `VITE_DATA_SOURCE` = `api`
   - *(Garanta que `DATABASE_URL` já foi injetada pela aba Storage)*
5. Clique em **Deployments → Redeploy**.
   - Na primeira requisição, a API cria automaticamente as tabelas (`participants`, `compatibility_checks`, `app_settings`) e popula os **10 participantes demo** (que podem ser ocultados/reativados com 1 clique em `/admin` no dia do evento, sem apagar cadastros reais).

## Comandos Locais
```bash
npm install
npm run dev            # Ambiente de desenvolvimento (usa localStorage por padrão)
npm run typecheck      # Checagem estática TypeScript (frontend + api/)
npm test               # Suíte de testes unitários (Vitest)
npm run build          # Build otimizado de produção
```
