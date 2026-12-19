# Prompt para o agente de código

Copie o bloco abaixo e envie ao agente, com este repositório aberto na branch `design/redesign-livro-3d` (ou em uma branch criada a partir dela).

```text
Você vai implementar o redesign da vitrine pública deste portfólio (React 18 + TypeScript + Vite + Tailwind 3).

OBJETIVO
Substituir a experiência atual (src/site/DepthPortfolio.tsx, a "viagem em profundidade") por um livro 3D: o portfólio é um livro, cada seção é uma dupla de páginas e navegar é virar a página. Paleta final: "Sombra" (preto, grafite e amarelo), com fundo noturno animado.

LEIA ANTES DE ESCREVER CÓDIGO
1. design/redesign-livro-3d/README.md — a especificação completa: tokens, medidas, estrutura das folhas, navegação, cada tela, fundo animado, responsivo, acessibilidade e o mapeamento design → dados do código atual.
2. design/redesign-livro-3d/telas/*.png — as telas de referência (6 em desktop, 4 em celular). Olhe todas.
3. design/redesign-livro-3d/prototipo/livro.dc.html — fonte do protótipo. É a referência exata de medidas, cores, textos, paths SVG e lógica de estado. Ele NÃO roda sozinho (formato de canvas de design): leia como referência, não copie como está. O README explica a sintaxe. Ignore as paletas que não sejam "Sombra".
4. O código atual em src/site, src/context e src/lib/portfolio-api.ts, para entender de onde vêm os dados.

ESCOPO
- Criar a nova vitrine em src/site (por exemplo BookPortfolio.tsx + componentes por capítulo) e ligá-la em src/pages/Portfolio/index.tsx.
- Manter todo o conteúdo dinâmico: usePortfolioContent() e useLanguage(). Nada de texto de perfil, skills, experiências ou projetos fixo no código; os dados do protótipo são só ilustração.
- Manter o que já funciona e não aparece no desenho: envio real do formulário (sendPublicContactMessage, com estados de envio/erro/sucesso), modal de prévia de projeto, botão de currículo, estatísticas do perfil, links sociais vindos da API. O README diz onde cada um entra.
- Todo texto de interface em PT e EN via t(pt, en).
- Não tocar em src/pages/Admin nem no contrato da API.
- Remover o código antigo da vitrine que ficar sem uso (DepthPortfolio, HeroBlob, estilos órfãos em site.css). Se "three" ficar sem nenhum import, remova a dependência; se ainda for usada, deixe.

REQUISITOS
- Livro em CSS 3D (perspective, preserve-3d, rotateY nas folhas), sem biblioteca nova de animação ou 3D.
- Navegação: barra de capítulos, botões no rodapé das páginas, roda do mouse (uma página por gesto), setas do teclado e os botões da capa.
- Skills: fichário giratório vertical agrupado por skill.category. Projetos: carrossel 3D de molduras. Contato: formulário em página de carta com validação por campo.
- Fundo noturno animado e morcego animado na capa, conforme o README.
- Abaixo de 860px: uma página por vez, rolagem interna na página, sem inclinação/paralaxe.
- prefers-reduced-motion: sem animações, troca de página instantânea, tudo utilizável.
- Acessível: controles reais, foco visível, só as faces visíveis do livro interativas e na ordem de tabulação, contraste AA.
- Conteúdo maior que o do desenho (mais experiências, bio longa, muitos projetos) não pode cortar nem estourar a página: role por dentro.
- O morcego é um animal genérico. Não use emblema, nome ou marca de nenhum personagem.

COMO TRABALHAR
1. Comece me mostrando um plano curto: componentes, como o estado do livro será modelado e o que será removido. Espere meu ok.
2. Implemente em commits pequenos, na ordem: estrutura do livro e virada de página → capa → capítulos → fundo animado → responsivo → acessibilidade e movimento reduzido → limpeza.
3. Depois de cada etapa, rode `npm run build` e `npm run lint` e corrija o que aparecer.
4. Rode `npm run dev` e confira no navegador, em 1440×900 e em 390×844, comparando com as imagens de telas/. Teste virar páginas pelos quatro caminhos, o fichário, o carrossel e o envio do formulário.
5. Não invente conteúdo nem mude textos sem necessidade. Quando o desenho e os dados reais não baterem, siga os dados e me avise.

ENTREGA
- Pull request para main com: resumo do que mudou, capturas das seis telas em desktop e de pelo menos duas em celular, e uma lista do que ficou diferente do desenho e por quê.
- Diga claramente o que você não conseguiu testar.
```
