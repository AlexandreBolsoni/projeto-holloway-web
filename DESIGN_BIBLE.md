# Guia visual e de conteúdo do site do Projeto Holloway

Este guia descreve a identidade visual adotada em 30 de dezembro de 2026, a mesma do aplicativo. A logo e o ícone são os da versão 1.2.1. Ele substitui o guia anterior (cards, estrela militar, uma fonte de título por era).

A regra de "simetria bilateral estrita" do `AGENT_RULES.md` era do visual antigo. No visual novo, o texto fica à esquerda e a cena fica à direita. Onde os dois arquivos discordarem sobre aparência, vale este.

## 1. Ideia central

Cada página abre com uma cena do jogo: um veículo 3D iluminado, com o ano da era escrito em luz atrás dele. A cena some no fundo, sem moldura. O resto da página é texto claro sobre fundo escuro, com bastante espaço.

- Uma cor de destaque por era. Ela marca o item ativo, a ação principal e o dado que importa.
- Divisão por espaço e linha fina, não por caixas.
- Uma ação principal por tela. As outras são links sublinhados.
- Faixas de outra era entram com corte diagonal.

## 2. Páginas

| Endereço | Página | Era | Cena | Arquivo |
| :--- | :--- | :--- | :--- | :--- |
| `/` | O jogo | Segunda Guerra | Tanque, 1938 | `src/sections/EraWW2.tsx` |
| `/baixar` | Baixar | Guerra Fria | Caça a jato, 1953 | `src/sections/EraColdWar.tsx` |
| `/forum` | Fórum | Guerra Tecnológica | Caça, 2025 (na tela Entrar) | `src/components/CommunityHub.tsx` |
| `/apoiar` | Apoiar | Guerra Tecnológica | Navio, 2025 | `src/sections/EraTech.tsx` |

O fórum tem ainda `/forum/novo`, `/forum/topico/:id`, `/forum/imagens` e `/forum/imagens/nova`. Quem não entrou na conta vê a tela Entrar em todos eles, menos em `/forum/imagens`, onde aparecem as imagens do jogo (`OFFICIAL_IMAGES`). Os prints dos jogadores pedem conta. Endereço desconhecido leva para `/`.

## 3. Cores

As cores ficam em `src/index.css` e mudam pelo atributo `data-era` (na página ou em uma faixa). Nos componentes, use sempre os nomes, nunca o código da cor.

| Nome no Tailwind | Uso | `ww2` | `cold_war` | `tech` |
| :--- | :--- | :--- | :--- | :--- |
| `scene` | Fundo do topo, junto da cena | `#1a1005` | `#07201b` | `#0a1626` |
| `ground` | Fundo da página | `#1f1c15` | `#10211f` | `#080c15` |
| `glow` | Luz atrás da cena | `#6b3d0c` | `#1e5148` | `#0b3f73` |
| `ink` | Texto principal | `#efe6cc` | `#edf1ea` | `#f1f7fb` |
| `muted` | Texto secundário | `#c9c3b0` | `#a6b8b1` | `#a3b6cc` |
| `accent` | Destaque | `#ddb04e` | `#f0924a` | `#55d3ea` |
| `hairline` | Linhas finas | `ink` a 18% | `ink` a 18% | `ink` a 18% |

O botão principal também muda: creme e reto na Segunda Guerra, laranja e arredondado na Guerra Fria, só contorno ciano na Guerra Tecnológica.

## 4. Letras

- **Títulos, números e botões:** Barlow Condensed 600 (classe `title`).
- **Texto:** Inter 400 e 600.
- Maiúscula só no começo da frase e em nomes próprios.
- Texto corrido com 16 px ou mais. Datas e legendas, 14 ou 15 px.

## 5. Logo e ícone

O H é uma coluna (governo) e um míssil (guerra), com uma estrela no meio. Os arquivos vêm do jogo e ficam em `src/assets/marca`.

- `logo.webp`: logo em 3D. Só no topo da página "O jogo", no lugar do título.
- `logo-chapada.webp`: menu do topo, em todas as páginas.
- `selo.svg`: rodapé.
- `public/icon.svg`, `icon_192.png` e `icon.png`: aba do navegador e atalho no celular. É sempre o selo chapado, nunca o 3D.
- `public/compartilhar.jpg`: imagem que aparece quando alguém manda o link (1200 × 630).

Este item vale no lugar da regra do `AGENT_RULES.md` que pedia só o nome escrito como logo.

## 6. Peças prontas

- `SiteKit.tsx`: `Hero` (topo com cena), `Scene`, `Shelf` (itens em pé sobre uma linha), `PageTitle`, `SectionTitle`, `SiteFooter`.
- `index.css`: `.page-x` (margem lateral), `.button`, `.text-link`, `.field`, `.field-area`, `.band-both` e `.band-top` (corte diagonal).
- `Lightbox.tsx`: imagem ampliada. Fecha no botão e na tecla Esc.
- `ScreenshotStrip.tsx`: fileira de telas do jogo.
- Ícones: somente `lucide-react`.

As cenas ficam em `src/assets/cenas` e as miniaturas em `src/assets/minis`. Todas vêm do jogo: quando o jogo trocar a arte, troque aqui também.

## 7. Tamanhos de tela

- De 320 px até telas muito largas, sem rolagem lateral na página.
- No celular, a cena vem antes do texto e o botão principal aparece na primeira tela.
- Área de toque de 44 px ou mais.
- As animações da cena param quando a pessoa pede menos movimento no aparelho.

## 8. Conteúdo

- Textos e dados fixos ficam em `src/data/mockData.ts`. Versão, tamanho e data do APK são lidos do GitHub; os valores do arquivo só aparecem se essa consulta falhar.
- A cada versão nova, acrescente a entrada em `CHANGELOG` e troque as imagens em `public/screenshots`.
- Não invente jogadores, curtidas, comentários nem números. No fórum só aparecem os avisos fixados do Alto Comando, as imagens reais do jogo e o que as pessoas publicaram.
- Valores, metas e nomes da página Apoiar vêm do APOIA.se. O robô `scripts/sync-support.mjs` lê a campanha a cada meia hora (`.github/workflows/apoio.yml`) e grava `apoio.json` no ramo `dados`. Se a leitura falhar, a página não mostra valor nenhum. O APOIA.se não divulga quanto cada pessoa doou.

## 9. O que evitar

- Cara de painel administrativo ou de página de startup: grades de cards iguais, selos, etiquetas em maiúsculas.
- Propaganda exagerada ("jornada épica", "revolucionário"). Escreva em português direto.
- Blocos longos de texto e páginas com rolagem sem fim.
- `alert()` do navegador. Os avisos aparecem no rodapé da tela.
