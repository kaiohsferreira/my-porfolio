# Redesign do portfólio — Livro 3D (paleta Sombra)

Especificação de design para substituir a vitrine pública atual (`src/site/DepthPortfolio.tsx`, a "viagem em profundidade") por um **livro 3D**: o portfólio é um livro, cada seção é uma dupla de páginas e a navegação é virar a página.

- Canvas de design (protótipo que dá para folhear): https://claude.ai/artifact/VCBzFPBJ7DJfFnmdTQtKo3
- Prompt pronto para o agente de código: [`PROMPT.md`](./PROMPT.md)

## O que há nesta pasta

| Caminho | O que é |
|---|---|
| `telas/desktop-01-capa.png` … `desktop-06-contato.png` | As seis telas em desktop (artboard 1440×900, capturadas a ~64% do tamanho). |
| `telas/celular-*.png` | Quatro telas em celular (390×844, tamanho real). |
| `prototipo/livro.dc.html` | Fonte do protótipo: marcação, CSS e lógica de estado. **Referência exata** de medidas, cores, textos e comportamento. |
| `PROMPT.md` | Prompt para pedir a implementação a um agente. |

### Como ler `prototipo/livro.dc.html`

O arquivo está no formato do canvas de design e **não roda sozinho no navegador** (depende de um runtime do canvas). Use-o como referência, não como código a copiar:

- A marcação fica dentro de `<x-dc>`; o CSS global fica em `<helmet><style>`; quase todo o resto é `style` inline.
- `{{ nome }}` é um valor calculado em `renderVals()`, no `<script>` do fim do arquivo.
- `<sc-for list="{{ x }}" as="k">` é um `map`; `<sc-if value="{{ x }}">` é uma renderização condicional.
- `onClick="{{ fn }}"` liga um handler devolvido por `renderVals()`.
- O arquivo traz quatro paletas em `pal()`. **Só a `Sombra` vale**; as outras foram estudos e podem ser ignoradas.
- Os dados (skills, projetos, experiências, bio) estão fixos no protótipo. No site eles vêm da API (ver "Dados").

## Conceito

Um livro de capa dura sobre um cenário noturno. Fechado, mostra a capa (hero). Aberto, cada capítulo ocupa duas páginas: a da esquerda abre o capítulo, a da direita traz o conteúdo principal. O livro tem leve inclinação 3D e acompanha o mouse.

Tema: noite, preto e grafite com amarelo. O morcego é um animal genérico. **Não usar emblema, nome ou qualquer marca de personagem de quadrinhos/filmes.**

## Tokens — paleta Sombra

| Token | Valor | Uso |
|---|---|---|
| `--cv` | `#0C0D10` | Capa e contracapa do livro |
| `--ac` | `#FFD400` | Destaque: botão principal, marcador, morcego, capítulo ativo |
| `--oa` | `#141000` | Texto sobre o destaque |
| `--oc` | `#F2F2F0` | Texto sobre a capa |
| `--oc2` | `#B9BCC4` | Texto secundário sobre a capa |
| `--pp` | `#1B1D22` | Papel (fundo das páginas) |
| `--cd` | `#24272D` | Cartões sobre o papel (ficha de skill, moldura de projeto, botões redondos) |
| `--sf` | `#2A2D34` | Preenchimento suave (monograma, tag, trilho da barra) |
| `--ink` | `#F2F2F0` | Texto principal |
| `--tx` | `#C9CBD1` | Texto de corpo |
| `--mu` | `#9EA1AA` | Texto discreto (rótulos, fólios) |
| `--lk` | `#FFD400` | Links, rótulos de capítulo, barras de nível, capitular |
| `--ln` | `#363941` | Linhas e bordas |
| `--ln2` | `#555964` | Bordas mais fortes (campos, botões contornados) |
| `--pl` | `#1D1F24` | Pílulas da interface sobre o cenário (idioma, barra de capítulos) |
| `--st` | `#F2F2F0` | Texto sobre o cenário |
| `--er` | `#FF8A70` | Mensagem de erro |
| `--sk1` / `--sk2` | `#131417` / `#2A2D34` | Filetes que simulam a pilha de folhas na borda |
| cenário | `radial-gradient(1200px 720px at 50% 38%, #262930 0%, #121317 58%, #070809 100%)` | Fundo da cena |

Tipografia (Google Fonts):

- **Newsreader** — títulos, nomes, bio. Capa: 500, ~100px, "Ferreira" em itálico. Título de capítulo: 500, 46px.
- **Manrope** — corpo e botões (14–17px).
- **JetBrains Mono** — rótulos em caixa alta, fólios, porcentagens, tags (11–14px).

Botões: altura mínima 46px, raio 23px. Alvos de toque nunca abaixo de 44px.

## Estrutura do livro

Medidas-base (o conjunto é escalado para caber na janela):

- Página: **590×770**. Livro aberto: 1180×770. Folhas internas têm 10px de recuo em cima, embaixo e na borda externa (a capa "sobra" em volta do papel).
- Capa: cantos `4px 14px 14px 4px`, filete interno a 20px da borda, faixa mais escura na lombada.
- Cena: `perspective: 2400px`; livro com `rotateX(7deg)`; paralaxe com o mouse de ±4° em Y e ±2,5° em X.
- Escala: `min((largura − 72) / 1180, (altura − 170) / 770)`, limitada entre 0,3 e 1,25.
- Fechado (capa), o livro desloca meia página para a esquerda para a capa ficar centralizada.
- Marcador amarelo pendurado embaixo, junto à lombada. Sombra borrada sob o livro.

São 6 folhas; cada uma gira `rotateY(0 → −180deg)` em torno da lombada (`transform-origin: left center`), em 1,1s com `cubic-bezier(.45,.05,.2,1)`. Frente e verso usam `backface-visibility: hidden`.

| Folha | Frente (página direita) | Verso (página esquerda) |
|---|---|---|
| 0 | Capa | Sobre mim — abertura |
| 1 | Sobre mim — bio | Skills — estantes (categorias) |
| 2 | Skills — fichário | Experiência — abertura + 2 itens |
| 3 | Experiência — continuação | Projetos — carrossel |
| 4 | Projetos — detalhes | Contato — abertura + links |
| 5 | Contato — formulário (contracapa, não vira) | — |

Estado `page` de 0 a 5: 0 = capa fechada; `n` = folhas `0..n−1` viradas. Para empilhar corretamente, cada folha recebe um `translateZ` pequeno: não virada `6 − i` px, virada `i + 1` px.

Só as faces visíveis devem ser interativas e focáveis; as demais ficam com `pointer-events: none` e fora da ordem de tabulação.

## Navegação

- Barra inferior: seta anterior, seis capítulos (`00 Início`, `01 Sobre mim`, `02 Skills`, `03 Experiência`, `04 Projetos`, `05 Contato`), seta seguinte. O capítulo atual fica em amarelo.
- Rodapé de cada página: fólio e botão "← Voltar" (esquerda) ou "Virar página →" (direita).
- Roda do mouse: uma página por gesto, com intervalo de ~1,1s para não pular capítulos.
- Teclado: setas esquerda/direita e PageUp/PageDown, ignoradas quando o foco está em campo de formulário.
- Capa: "Abrir o livro", "Ver projetos" e "Falar comigo".
- Topo: nome à esquerda e seletor PT/EN à direita.

## Telas

### 1. Capa — `telas/desktop-01-capa.png`
Rótulo "Portfólio", morcego animado no alto à direita, título profissional, nome em duas linhas (sobrenome em itálico), local + "construindo sistemas desde {ano}", três botões e a dica "Role ou use as setas para folhear".

### 2. Sobre mim — `telas/desktop-02-sobre.png`
Esquerda: rótulo "Capítulo 01 · Quem sou", título, selo "Ex Libris" com as iniciais, e uma lista de fatos (Base, Foco, Stack, Também). Direita: bio em Newsreader 18,5px com capitular, e os botões "Ver projetos" e "Falar comigo".

### 3. Skills — `telas/desktop-03-skills.png`
Esquerda: "Capítulo 02 · Com o que trabalho", contagem ("62 tecnologias em 6 estantes") e a lista de categorias como botões; a selecionada fica em amarelo.
Direita: **fichário giratório vertical** da categoria escolhida. Cada ficha tem monograma/ícone, nome, porcentagem e barra de nível. A ficha central fica em destaque; vizinhas inclinadas e esmaecidas (`rotateX` de 27° por posição, raio 280px, perspectiva 1100px; opacidade 1 / 0,62 / 0,22). O fichário é circular. Controles: setas para cima/baixo, um `input type="range"` para percorrer e clique direto na ficha.

### 4. Experiência — `telas/desktop-04-experiencia.png`
Linha do tempo em duas páginas, do mais antigo ao atual. Cada item: período em mono, cargo em Newsreader 22px, empresa em amarelo e descrição (14px/1,6). O item atual tem ponto cheio amarelo e etiqueta "ATUAL".

### 5. Projetos — `telas/desktop-05-projetos.png`
Esquerda: **carrossel 3D** de molduras de navegador (barra com três pontos e o domínio, depois a capa 16:10). A ativa fica de frente; as outras deslocam 58% da largura, recuam 260px e giram 40°, com opacidade 0,8. Setas e contador "01 / 02 · Nome".
Direita: "Projeto 01 de 02", nome, descrição, tags e ações ("Ver online ↗", "Repositório ↗").

### 6. Contato — `telas/desktop-06-contato.png`
Esquerda: "Vamos conversar?", frase de apoio e os links sociais em linhas largas.
Direita: formulário como página de carta — selo decorativo, campos Nome e Email com linha inferior, Mensagem sobre papel pautado, botão "Enviar mensagem". Erros aparecem sob cada campo; o sucesso aparece ao lado do botão.

## Fundo animado

Camada atrás do livro, sem interação:

- Estrelas em dois grupos que piscam em ritmos diferentes (3,4s e 5,2s).
- Lua clara (104px) no alto à esquerda, com halo.
- Silhueta de cidade em duas camadas na base (32% da altura), com janelas amarelas que piscam.
- Duas faixas de névoa deslizando devagar (48s e 64s).
- Três morcegos pequenos em amarelo esmaecido cruzando a tela (27s, 34s e 47s), ondulando e batendo as asas.
- Gradiente escuro na base para assentar a barra de navegação.

## Morcego da capa

Corpo + duas asas separadas. Cada asa gira em `rotateY` em torno do ombro (16° ↔ −60°, perspectiva 520px, 0,34s alternado) e o conjunto flutua 12px (1,7s alternado). Cor `--ac`, com os ossos das asas e os olhos na cor da capa. O desenho (paths SVG) está no protótipo.

## Responsivo

Abaixo de **860px** de largura:

- Página passa a 400×720 e a tela mostra **uma página por vez**; o livro desliza meia página para mostrar o lado esquerdo ou o direito.
- "Seguinte" vai da página esquerda para a direita e só então vira a folha; "anterior" faz o inverso.
- A barra inferior mostra só o capítulo atual entre as duas setas.
- As páginas ganham rolagem interna vertical; a roda do mouse deixa de virar páginas e a inclinação 3D e a paralaxe são desligadas.

Referências: `telas/celular-01-capa.png`, `celular-02-skills-estantes.png`, `celular-03-skills-fichas.png`, `celular-04-contato.png`.

## Acessibilidade e movimento reduzido

- Controles reais (`button`, `a`, `input` com `label`); `aria-label` nos botões só de ícone; `aria-current` no capítulo ativo.
- Contraste de texto ≥ 4,5:1 (a paleta já respeita).
- `prefers-reduced-motion: reduce`: sem animações nem transições (a página troca na hora), sem paralaxe; morcegos e névoa ficam parados em posição visível.
- Anel de foco visível: `--st` no cenário, `--lk` sobre o papel, `--ac` sobre a capa.

## Dados — o protótipo é fixo, o site é dinâmico

O conteúdo do protótipo foi copiado do site em 18/12/2026 só para desenhar. Na implementação, tudo continua vindo de `usePortfolioContent()` e `useLanguage()`:

| No design | No código atual |
|---|---|
| Nome, título, local, "desde" | `profile.fullName`, `headline`/`headlineEn`, `location`, `sinceYear` |
| Bio | `profile.bioPt` / `bioEn` |
| Selo "Ex Libris" com iniciais | Usar `profile.profileImageUrl` quando existir; o selo é o fallback |
| Lista de fatos do "Sobre" | Não existe na API: usar `profile.stats` nesse lugar |
| Estantes de skills | Agrupar por `skill.category` (os seis grupos do protótipo foram inventados para o desenho) |
| Monograma da ficha | Ícone via `getSkillIconUrls(iconName)`, com `SkillMonogram` como fallback |
| Nível | `skill.level` (0 esconde porcentagem e barra) |
| Experiências | `experiences` (dividir entre as duas páginas; ver "Pontos em aberto") |
| Projetos | `projects`: `coverImageUrl` na moldura, senão prévia embutida como hoje (`buildPreviewUrl`) |
| "Abrir prévia" | Não está desenhado: manter o `ProjectPreviewModal` atual e acrescentar o botão nas ações quando `canPreview` |
| Links do contato | `profile.socialLinks` |
| Envio do formulário | `sendPublicContactMessage`, com os estados de envio/erro/sucesso que já existem |
| PT/EN | `useLanguage()`; todo texto novo precisa das duas versões |
| Currículo | `profile.resumeFileUrl` não está no desenho: manter o botão no topo, ao lado do idioma |

## Pontos em aberto (decidir na implementação)

1. **Quantidade variável de conteúdo.** O desenho assume 4 experiências, 2 projetos e uma bio de ~900 caracteres. Com mais itens, a página deve rolar por dentro em vez de cortar.
2. **Categorias de skills.** Depende do que estiver cadastrado em `skill.category`.
3. **Prévia ao vivo dos projetos.** O canvas não aceita iframe, então as molduras aparecem vazias nas capturas.
4. **three.js.** O livro é todo em CSS 3D. Se `three` ficar sem uso depois de remover o `HeroBlob`, dá para tirar a dependência.
