# Regras de Execução — Projeto Holloway (Site Oficial)

## 1. Modo Autônomo (Fila de Prompts)
- Execute todas as tarefas diretamente nos arquivos do projeto **sem pedir confirmação** e sem parar para apresentar planos antes de codar.
- Ao final de **cada prompt**, execute `npm run build` no terminal. Se houver qualquer erro de TypeScript, importação ou CSS, corrija automaticamente até o build passar com 0 erros.

## 2. Stack e Arquitetura Travadas
- **Stack obrigatória:** React + TypeScript + Vite + Tailwind CSS + `lucide-react` (apenas para ícones) + `firebase` (SDK web e configuração de Firebase Hosting para o projeto `projeto-holloway`).
- **Escopo atual (Protótipo Visual):** NÃO instale Firebase, Supabase, rotas de autenticação ou qualquer backend nesta fase. Todos os dados (textos, versão do APK, meta financeira, changelog e prints de exemplo) devem ficar centralizados em `src/data/mockData.ts`.
- **Nomenclatura fixa de arquivos:**
  - `src/data/mockData.ts` (dados estáticos)
  - `src/components/EraNav.tsx` (barra de navegação fixa das 3 eras)
  - `src/sections/EraWW2.tsx` (Aba 1: O Jogo)
  - `src/sections/EraColdWar.tsx` (Aba 2: Download)
  - `src/sections/EraTech.tsx` (Aba 3: Apoio & Biblioteca Mock)

## 3. Qualidade Visual, Simetria Estrita e Código
- Siga estritamente o arquivo `DESIGN_BIBLE.md` para cores, tipografia, bordas e tom de voz.
- **Ordem de Serviço — Simetria 100% & Responsividade Multi-Tela (Celular, Tablet e Computador):**
  - Mantenha **simetria bilateral estrita** entre componentes e dentro de cada componente (cabeçalhos centralizados sobre o eixo principal, pares de botões com larguras e alturas idênticas, grades sem colunas órfãs vazias e cartões de mesma linha com alturas iguais `h-full`).
  - Garanta adaptação impecável em **Celulares (`360px–480px`)**, **Tablets (`640px–1024px`)** e **Desktop (`1024px+`)**, mantendo a tipografia principal `PROJETO HOLLOWAY` como única logo principal (ícone do app restrito à aba do navegador e rodapé).
- Nunca use `alert()` nativo do navegador. Para interações de protótipo (como copiar Pix ou clicar em "Enviar Print"), use feedbacks visuais limpos (toast discreto ou modal estilizado no tema da era).