# Guia de assets visuais: Stand LAWD no Café com Case À Mesa

O visual do stand segue o **site oficial do Café com Case À Mesa** (`cafe-com-case-web`). Ele usa:

- **papel areia** com borda rasgada;
- **blocos coloridos** com textura de sementes;
- títulos em **Gluten** e destaques em **Montserrat Alternates** itálico;
- **botões verde-pepino** com texto cenoura e sombra deslocada.

A **LAWD** aparece como assinatura: o logo com o globo roxo, a fonte Saira nos números e a "rede" de nós ligando as duplas.

Este guia lista o que **já veio do site oficial** e o que **ainda falta**. O app funciona sem os pendentes. Quando um arquivo chegar, basta colocá-lo no caminho indicado.

---

## Resumo

| # | Asset | Prioridade | Situação |
|---|---|---|---|
| 1 | Logo do Café com Case À Mesa | — | ✅ Do site oficial |
| 2 | Texturas (favas e girassol) | — | ✅ Do site oficial |
| 3 | Mapa de Sergipe (gravura) | — | ✅ Gerado a partir da malha do IBGE |
| 4 | Ilustrações dos 6 ingredientes | — | ✅ Entregues e aplicadas |
| 5 | Logos do DCOS e da UFS | **Alta** | Pendente |
| 6 | Logo oficial da LAWD (globo) | — | ✅ Aplicado (PNG oficial); SVG ainda seria melhor |
| 7 | Globo LAWD "versão carimbo" | Média | Pendente |
| 8 | Imagem de compartilhamento (link) | Média | Pendente |
| 9 | Ícone do site (favicon / app) | — | ✅ Globo oficial da LAWD |

---

## Já aplicados (vindos do site oficial)

| Asset | Arquivo no projeto | Onde aparece |
|---|---|---|
| Logo do evento | `src/presentation/assets/evento/logo.webp` | Tela inicial e rodapé. É recolorido por máscara: verde no papel, areia na faixa café. |
| Mapa de Sergipe | `src/presentation/assets/evento/mapa-sergipe.svg` | Canto da tela inicial. Contorno da malha do IBGE em tomate, com rios entalhados, Aracaju marcado e granulado de gravura. Os rios são um traçado aproximado, decorativo. |
| Textura de favas | `public/texturas/fava-beans.webp` | Sobre a página inteira, com 6% de opacidade, igual ao site |
| Textura de girassol | `public/texturas/sunflower-seeds.webp` | Dentro dos blocos coloridos (painéis verde, azul e café) |

Os efeitos de **borda rasgada** e de **pintas nos títulos** reproduzem os filtros `TextureFilter` e `TitleTexture` do site. Estão em `index.html` e não precisam de arquivo.

O site oficial ainda tem outras ilustrações (xícara, talheres, panela, peixe, castanha, folha). Elas podem entrar depois, se a equipe quiser mais decoração.

---

## 5. Logos do DCOS e da UFS

O manual pede a ordem **Café com Case À Mesa → DCOS → UFS** sempre que os logos aparecem juntos. A LAWD fica fora dessa sequência, em um bloco separado ("Uma experiência LAWD UFS").

**O que enviar, para cada logo:**
- **Formato:** SVG de uma cor, com textos convertidos em contorno. Se não houver SVG, PNG transparente com pelo menos 600 px.
- **Cor:** uma versão só. O app recolore por máscara, como já faz com o logo do evento.
- **Não** enviar versões com sombra, contorno ou degradê, que o manual proíbe.

**Onde colocar:** `src/presentation/assets/evento/dcos.svg` e `ufs.svg`

---

## 6. Logo oficial da LAWD

✅ O globo oficial (sem a parte escrita) está em `src/presentation/assets/logos/lawd-globo.webp` e aparece no cabeçalho, no folder digital e no login do admin. O roxo oficial é `#B100FF`.

**Ainda vale enviar:** o globo em **SVG**, que fica nítido em qualquer tamanho.

---

## 7. Globo LAWD "versão carimbo"

É o globo da LAWD redesenhado no estilo do evento: traço feito à mão e textura de carimbo, como as ilustrações. Serviria para o adesivo e para a assinatura no resultado.

- **Cores:** areia (`#ffbb5c`) sobre transparente e pepino (`#003b0e`) sobre transparente.
- **Formato:** PNG ou WebP transparente com 512 × 512 px, ou SVG.
- **Precisa da aprovação da LAWD**, porque é uma variação da marca.

---

## 8. Imagem de compartilhamento (link)

É a imagem que aparece quando o link do app é enviado no WhatsApp, Instagram ou LinkedIn.

- **Tamanho:** 1200 × 630 px, em JPG com no máximo 300 KB.
- **Conteúdo:** fundo laranja com um painel areia rasgado, o logo do evento, a chamada "Qual ingrediente sergipano você seria?" em Gluten e os 6 ingredientes nos blocos coloridos.
- Vale reaproveitar o `opengraph-image.jpg` do site oficial como base.

**Onde colocar:** `public/og-image.jpg`

---

## 9. Ícone do site ✅

Gerado a partir do globo oficial: `public/favicon-32.png`, `public/favicon-192.png` e `public/apple-touch-icon.png` (180 × 180, com fundo creme porque o iOS não aceita transparência).

---

## Ilustrações dos ingredientes ✅

Entregues e aplicadas em `src/presentation/assets/ingredients/` (WebP, 512 × 512 px, ~400 KB no total). Na tela inicial, cada uma fica sobre um bloco da paleta oficial:

| Ingrediente | Bloco |
|---|---|
| Amendoim | tomate |
| Milho | azul |
| Macaxeira | cenoura |
| Caranguejo | café |
| Coco | laranja |
| Aratu | amarelo |

Para imprimir o **adesivo**, recomendamos:
- **contorno branco** de 3 a 5 mm;
- arquivo em **300 dpi**, no tamanho final.

---

## Referência rápida: cores e fontes

**Paleta (igual a `cafe-com-case-web/app/globals.css`):**

| Nome | Hex | Uso no app |
|---|---|---|
| Pepino | `#003b0e` | Tinta principal, botões, cabeçalho, painéis |
| Areia | `#ffbb5c` | Papel dos cartões; texto sobre os painéis |
| Laranja | `#ff6400` | Fundo da página |
| Cenoura | `#f2b15a` | Texto dos botões, detalhes |
| Amarelo | `#ffb700` | Destaques sobre os painéis escuros |
| Tomate | `#af0101` | Destaques sobre o papel (escurecido para `#9c0101` em texto pequeno) |
| Azul | `#1d467d` | Painel de compatibilidade, foco do teclado |
| Café | `#7d450f` | Rodapé, painéis |

**Fontes (iguais às do site):**

| Fonte | Uso |
|---|---|
| Gluten | Títulos |
| Montserrat Alternates | Perguntas, frases em itálico, botões |
| Montserrat | Texto corrido |
| Saira | Números e rótulos técnicos (assinatura LAWD) |
| MuseoModerno | Só o nome "Lawd Conecta" |

**Acessibilidade:** os modos de alto contraste e para daltonismo continuam disponíveis no menu "Acessibilidade". Neles, as texturas e as bordas rasgadas são desligadas.
