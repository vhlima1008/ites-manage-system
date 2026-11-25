---
name: git-commit-history-analysis
description: Analise o histórico Git e organize alterações locais ou em stash em commits seguros e atômicos, seguindo as convenções do repositório. Use ao revisar mudanças pendentes ou criar commits.
---

# Git Commit History Analysis & Intelligent Commit Organization

## Objetivo e limites

Use esta skill quando o desenvolvedor pedir para analisar convenções de commit, organizar alterações locais ou criar um ou mais commits. Priorize consistência histórica, atomicidade e preservação do trabalho; não tente apenas deixar a árvore de trabalho limpa.

Não commite todos os arquivos só porque estão presentes. Inclua apenas mudanças completas, coesas e seguras dentro do escopo autorizado. Deixe alterações inacabadas, ambíguas ou potencialmente problemáticas intactas e explique o que precisa de revisão. Não faça push.

Para um único commit simples solicitado explicitamente, mantenha a análise proporcional, mas confira a convenção do repositório, o estado atual e o diff que será commitado. Se o desenvolvedor pedir somente um relatório do histórico, não crie commits.

## 1. Identifique a convenção do repositório

Antes de preparar alterações, examine mensagens recentes, descrições, arquivos afetados e padrões de agrupamento. Identifique prefixos, escopos, idioma, capitalização, pontuação e formato recorrentes. Determine se o projeto segue Conventional Commits ou outra convenção. Dê preferência a padrões estáveis e recorrentes; não introduza uma convenção nova quando já houver uma identificável.

Leia as instruções do repositório, incluindo `.agents/AGENTS.md`, e use a skill local `conventional-commit` quando disponível. Neste repositório, tarefas de agente concluídas também exigem log e atualização do backlog conforme `.agents/AGENTS.md`.

## 2. Inventarie o trabalho pendente sem modificá-lo

Inspecione:

- alterações staged;
- alterações tracked ainda unstaged;
- arquivos untracked;
- nomes e resumos dos stashes existentes e, quando pertinente, o conteúdo dos patches;
- código e documentação próximos que ajudem a entender a finalidade das mudanças.

Comece por operações somente de leitura, como `git status`, `git log`, `git diff`, `git diff --cached`, `git stash list` e `git stash show`. Trate arquivos de outros agentes, do desenvolvedor, artefatos gerados e arquivos untracked preexistentes como protegidos até que finalidade e autorização estejam claras.

Inspecione stashes sem aplicá-los ou removê-los. Não restaure um stash apenas para incluí-lo em um commit. Se a restauração tiver sido solicitada explicitamente, compare o conteúdo com a árvore atual primeiro; se houver risco de conflito ou sobrescrita, pare e relate o conflito em vez de forçar a operação. Preserve os stashes salvo autorização explícita para removê-los.

## 3. Determine o que está pronto

Agrupe as mudanças pela finalidade real, não apenas pelo diretório ou pela proximidade temporal. Cada commit deve representar uma correção, funcionalidade, refatoração, teste ou atualização documental coesa, ou um conjunto estritamente relacionado. Separe mudanças independentes e respeite suas dependências e ordem. Evite tanto fragmentação trivial quanto commits grandes que misturem assuntos.

Antes de preparar um grupo, inspecione sua implementação e determine se está completo e seguro. Avalie, em contexto, marcadores TODO/FIXME, integrações ausentes, dependências não resolvidas, inconsistências, regressões, código temporário de depuração e refatorações aparentemente incompletas. Esses sinais exigem investigação, mas não determinam automaticamente que a mudança está inacabada.

Não conserte, descarte, resete nem reescreva trabalho apenas para torná-lo commitável. Se a intenção ou a completude continuar incerta, deixe a mudança intacta para revisão do desenvolvedor. Não commite funcionalidade sabidamente incompleta.

## 4. Prepare e valide um grupo por vez

Prepare somente os caminhos ou hunks do grupo selecionado. Use stage parcial quando um arquivo contiver mudanças independentes. Nunca use `git add .` ou `git add -A` indiscriminadamente.

Antes de cada commit:

1. Revise o diff staged e confirme que contém somente o grupo pretendido.
2. Procure segredos, credenciais, dados pessoais, arquivos temporários e artefatos gerados.
3. Execute validações leves e pertinentes quando disponíveis e permitidas pela tarefa e pelas instruções do repositório. Não execute a suíte de testes do produto sem solicitação ou exigência de prioridade superior.
4. Se uma falha ou incerteza impedir confiança na segurança, deixe o grupo sem commit e informe o motivo.
5. Escreva uma mensagem concisa e compatível com o histórico. Se o projeto seguir Conventional Commits, use o formato recorrente `<tipo>(<escopo>): <descrição>` e o idioma observado.

Não altere código-fonte apenas para reorganizar commits. Não use `amend`, `squash`, `rebase` nem reescreva commits existentes. Nunca use comandos Git destrutivos, como `git reset --hard`, `git clean` ou operações forçadas para descartar alterações. Não faça push.

Crie commits somente quando o desenvolvedor tiver pedido ou quando as instruções do projeto exigirem commitar a tarefa concluída. Não peça novamente uma autorização persistente do desenvolvedor para commitar.

## 5. Confira o resultado e relate exclusões

Depois dos commits, inspecione o histórico resultante e o estado final de `git status`. Confirme que as mudanças excluídas continuam disponíveis e inalteradas, e que os stashes foram preservados. Não diga que a árvore está limpa se ainda houver trabalho pendente.

Relate de forma concisa em português brasileiro:

- **Convenção identificada:** formato, idioma, prefixos, escopos e padrões de agrupamento observados.
- **Commits criados:** hash curto, mensagem e finalidade incluída.
- **Itens deixados de fora:** caminhos ou grupos e motivo; indique o que requer revisão do desenvolvedor.
- **Estado final:** alterações staged, unstaged e untracked, além do estado dos stashes.
- **Validações:** comandos e resultados reais, incluindo limitações relevantes.

## Princípio orientador

Uma árvore parcialmente commitada, com trabalho inacabado claramente identificado, é melhor que uma árvore limpa com mudanças incompletas, não relacionadas ou mal agrupadas. Preserve o trabalho primeiro; commite somente o que estiver pronto.
