# Roteiro: arte de resultado para os Stories do Instagram

**Projeto:** Lawd Conecta, o stand interativo da LAWD (Liga Acadêmica de Desenvolvimento Web da UFS) no evento **Café com Case À Mesa**.
**Para:** agente ou designer que vai criar o template da arte.
**Entrega esperada:** um template de story em 1080 × 1920 px com campos variáveis, as 6 variações de ingrediente e a especificação para o time de desenvolvimento gerar a imagem dentro do app.

---

## 1. Contexto

O participante responde a um quiz de 4 perguntas e descobre **qual ingrediente sergipano ele seria**. Há 6 resultados possíveis: Amendoim, Milho, Macaxeira, Caranguejo, Coco e Aratu. Em caso de empate, o resultado tem dois ingredientes.

Na tela de resultado haverá um botão **"Compartilhar nos Stories"**. Ele gera uma imagem pronta e abre o compartilhamento do celular, onde a pessoa escolhe o Instagram e depois Stories.

**Objetivo da arte:**
- dar vontade de postar;
- divulgar o evento e a LAWD;
- levar outras pessoas ao stand.

A arte precisa ser bonita sozinha, sem depender de legenda.

---

## 2. Identidade visual (obrigatória)

A arte segue o **site oficial do evento** e o manual de comunicação. O app já usa essa linguagem, então a arte deve parecer a mesma peça.

**Linguagem:**
- papel com borda rasgada;
- selos picotados com granulado de impressão;
- ilustrações em estilo gravura;
- leve inclinação nos elementos, para parecer colado à mão.

### Paleta

| Nome | Hex | Uso sugerido |
|---|---|---|
| Pepino | `#003b0e` | Tinta principal, títulos |
| Creme (papel) | `#fff6ea` | Fundo do cartão |
| Creme (página) | `#f8ead6` | Fundo geral |
| Areia | `#ffbb5c` | Detalhes, texto sobre cores escuras |
| Cenoura | `#f2b15a` | Detalhes |
| Laranja | `#ff6400` | Faixas de destaque |
| Amarelo | `#ffb700` | Destaques |
| Tomate | `#af0101` | Carimbo, destaques (use `#9c0101` em texto pequeno) |
| Azul | `#1d467d` | Destaques |
| Café | `#7d450f` | Rodapé, detalhes |
| Roxo LAWD | `#b100ff` | **Somente** no globo da LAWD |

### Tipografia

| Fonte | Uso |
|---|---|
| **Gluten** (700–800) | Nome do ingrediente, títulos, rótulos curtos |
| **Montserrat Alternates** itálico 600 | Frase do ingrediente |
| Montserrat | Textos de apoio |

Todas são gratuitas no Google Fonts. **Não use outras fontes.**

### Cor do selo de cada ingrediente

Estas cores já estão no app. A tinta é a cor do texto dentro do selo.

| Ingrediente | Cor do selo | Tinta |
|---|---|---|
| Amendoim | Tomate `#af0101` | Areia |
| Milho | Azul `#1d467d` | Areia |
| Macaxeira | Cenoura `#f2b15a` | Pepino |
| Caranguejo | Café `#7d450f` | Areia |
| Coco | Laranja `#ff6400` | Pepino |
| Aratu | Amarelo `#ffb700` | Pepino |

### Assets disponíveis no repositório

- **Ilustrações dos 6 ingredientes** (PNG/WebP transparentes, 512 px): `src/presentation/assets/ingredients/`. Se for preciso, peça versões em maior resolução à equipe.
- **Logo do evento:** `src/presentation/assets/evento/logo.webp`. É uma cor só e pode ser recolorido em pepino ou areia.
- **Globo da LAWD** (oficial, sem texto): `src/presentation/assets/logos/lawd-globo.webp`.
- **Mapa de Sergipe em gravura:** `src/presentation/assets/evento/mapa-sergipe.svg`.
- **Mural de selos** (padrão repetível com xícara, talheres, chaleira, castanha, caju e estrela): `public/texturas/mural.svg`.
- **Texturas:** `public/texturas/fava-beans.webp` e `sunflower-seeds.webp`.

### Regras do manual do evento

- Não distorcer, contornar, sombrear nem aplicar degradê no logo do evento.
- Se aparecerem os logos institucionais, a ordem é **Café com Case À Mesa → DCOS → UFS**.
- A LAWD aparece como assinatura, em bloco separado: "Uma experiência LAWD UFS".

---

## 3. Formato e áreas seguras

- **Tamanho:** 1080 × 1920 px (9:16), sRGB.
- **Área segura:** não coloque texto nem elementos essenciais nos **250 px do topo** (barra de progresso e nome do perfil) nem nos **340 px da base** (campo de resposta e botões). O miolo útil vai de y = 250 a y = 1580.
- **Margens laterais:** pelo menos 64 px.
- **Legibilidade:** a arte deve funcionar vista rapidamente no celular. Texto mínimo de **28 px** na arte final e contraste de pelo menos 4,5:1.

---

## 4. Composição proposta (variação principal)

Leitura de cima para baixo:

1. **Fundo:** o mural de selos cobrindo a tela inteira, atenuado por um véu creme (cerca de 50%). Ele também preenche as áreas que o Instagram cobre, então nada se perde ali.
2. **Cartão de papel** creme `#fff6ea` com borda rasgada, cerca de 920 × 1300 px, centralizado na área segura, levemente inclinado (−1° a −2°) e com sombra deslocada em pepino.
3. **Dentro do cartão:**
   - **Topo:** logo do evento à esquerda (≈ 120 px) e "STAND INTERATIVO LAWD" em Gluten pequeno à direita.
   - **Chamada:** "**{NOME}**, na mesa sergipana você é" (Gluten, ≈ 34 px, maiúsculas).
   - **Selo picotado** grande na cor do ingrediente (≈ 520 × 520 px, inclinado −3°), com a ilustração dentro e o granulado de impressão.
   - **Nome do ingrediente** em Gluten 800, ≈ 120 px, pepino, com a textura de carimbo.
   - **Carimbo do traço** ("AFETUOSO"): moldura dupla tomate, inclinada −4°, Gluten ≈ 36 px, letras espaçadas.
   - **Frase do ingrediente** em Montserrat Alternates itálico, ≈ 44 px, no máximo 3 linhas.
   - **3 hashtags** do ingrediente em tomate, Gluten ≈ 30 px.
4. **Rodapé do cartão:** linha tracejada, depois globo da LAWD (≈ 56 px) + "Uma experiência LAWD UFS" + "Descubra o seu no stand!".
5. **Opcional:** uma faixa laranja inclinada, como uma fita adesiva, atravessando o canto do cartão com "CAFÉ COM CASE À MESA".

**Mood:** cartão-postal ou figurinha colada num caderno. Alegre, artesanal e sergipano. **Nada de** degradês digitais, brilhos, 3D ou sombras suaves.

---

## 5. Campos variáveis

O app vai preencher a arte automaticamente. Projete pensando nos casos extremos.

| Campo | Exemplo | Limite e regra |
|---|---|---|
| `{NOME}` | Ana | Primeiro nome. Até 14 caracteres; acima disso o app corta com "…". Teste com "Maximiliano". |
| `{INGREDIENTE}` | Amendoim | O mais longo é "Caranguejo" (10 letras). Precisa caber sem reduzir a fonte. |
| `{TRACO}` | Afetuoso | De 4 a 9 letras. |
| `{FRASE}` | "Aconchego em cada detalhe e presença que marca." | 45 a 60 caracteres, no máximo 3 linhas. |
| `{HASHTAGS}` | #Carinho #Conexão #Presença | 3 palavras do ingrediente. |
| `{COR_SELO}` / `{TINTA}` | Ver a tabela da seção 2 | Cor do selo e do texto sobre ele. |

### Textos de cada ingrediente

| Ingrediente | Traço | Frase | Hashtags |
|---|---|---|---|
| Amendoim | Afetuoso | Aconchego em cada detalhe e presença que marca. | #Carinho #Conexão #Presença |
| Milho | Generoso | Coração aberto que faz todo mundo se sentir parte da mesa. | #Partilha #Inclusão #Empatia |
| Macaxeira | Versátil | Jogo de cintura, criatividade e mil jeitos de brilhar. | #Adaptação #Criatividade #Resiliência |
| Caranguejo | Protetor | Foco firme, lealdade inabalável e cuidado com quem importa. | #Proteção #Foco #Confiança |
| Coco | Tranquilo | Brisa serena, mente clara e equilíbrio sob pressão. | #Calma #Equilíbrio #Observação |
| Aratu | Ágil | Energia elétrica, iniciativa rápida e movimento constante. | #Agilidade #Energia #Iniciativa |

---

## 6. Variações a entregar

1. **Seis artes de resultado**, uma por ingrediente, usando o template da seção 4.
2. **Empate ("Dose dupla")**: dois selos menores (≈ 380 px), sobrepostos e inclinados em sentidos opostos. O nome fica como "Milho + Coco", com os dois traços em carimbos lado a lado. Use só a frase do primeiro ingrediente, para não estourar o espaço.
3. **Opcional: "Nossa dupla"**, para quem formou dupla no stand:
   - os dois selos lado a lado;
   - "{NOME_A} + {NOME_B}";
   - a porcentagem de compatibilidade em destaque (Saira ou Gluten, ≈ 140 px);
   - o rótulo da combinação, por exemplo "Combinação sem defeito".
4. **Opcional: figurinha.** Só o selo picotado com o nome, em PNG transparente (≈ 600 × 700 px), para a pessoa colar sobre uma foto própria. No compartilhamento, a figurinha entra como imagem. Um adesivo interativo do Instagram não pode ser criado pelo app.

---

## 7. Como a arte chega aos Stories (para alinhar expectativas)

Isto orienta o design. A implementação fica com o time de desenvolvimento.

- O app é um **site**, não um aplicativo nativo. Por isso ele **não consegue publicar sozinho** nos Stories nem abrir o editor de Stories já com a imagem.
  - O atalho direto do Instagram (`instagram-stories://` no iOS e o intent "Add to Story" no Android) só funciona em apps nativos registrados na Meta.
- O caminho que funciona no navegador do celular é a **Web Share API com arquivo**:
  1. o app gera o PNG 1080 × 1920;
  2. abre a folha de compartilhamento do sistema;
  3. a pessoa toca em **Instagram** e depois em **Stories**.
  - No Android isso costuma aparecer direto. No iPhone, a opção depende da versão do Instagram.
- **Plano B**, para computador ou navegador sem suporte: botão **"Baixar imagem"** e uma dica curta, "Abra o Instagram › Story › escolha a imagem da galeria".
- **Link do stand:** o Instagram não deixa o app inserir o adesivo de link. Se quiserem, a arte pode ter um espaço vazio sinalizado ("cole aqui o link") e o app mostra o link para copiar.
- **Privacidade:** a arte mostra **só o primeiro nome**. Nunca mostra contato, idade, curso ou número de cadastro.

---

## 8. Botão no app (microtexto)

Na tela de resultado, logo abaixo do cartão:

- **Botão principal:** "Compartilhar nos Stories", com o ícone do Instagram ou de compartilhar, no estilo do botão verde-pepino do evento.
- **Link secundário:** "Baixar imagem".
- **Feedback:** "Preparando sua arte…" enquanto gera, depois "Pronto! Escolha Instagram › Stories".

Opcional: uma pré-visualização em miniatura da arte (≈ 120 px de largura) ao lado do botão.

---

## 9. O que entregar

1. **Template editável** (Figma, de preferência) em 1080 × 1920, com camadas nomeadas pelos campos da seção 5 (`{NOME}`, `{INGREDIENTE}`…) e guias das áreas seguras.
2. **Exportações em PNG** das 6 variações e do empate. Use "Ana" como nome de exemplo e repita com "Maximiliano" para testar o limite.
3. **Especificação de posicionamento**: coordenadas, tamanhos, fontes, pesos e rotação de cada elemento. O app vai redesenhar a arte por código, então a especificação precisa ser exata.
4. **Elementos soltos em SVG ou PNG transparente**: moldura do cartão rasgado, carimbo do traço, fita laranja e qualquer textura nova.

## 10. Checklist de aprovação

- [ ] Nada importante nos 250 px do topo nem nos 340 px da base.
- [ ] "Caranguejo" e "Maximiliano" cabem sem reduzir a fonte.
- [ ] Contraste de pelo menos 4,5:1 em todos os textos.
- [ ] Logo do evento sem distorção nem efeitos.
- [ ] Roxo só no globo da LAWD.
- [ ] Nenhum dado pessoal além do primeiro nome.
- [ ] Hashtag ou @ oficial do evento confirmada com a comissão (**pendente**: ainda não temos o oficial).
- [ ] Arte compreensível em 2 segundos, vista em tamanho de celular.
