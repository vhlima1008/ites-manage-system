# 1. Requisitos selecionados para teste

Foram selecionadas **6 funcionalidades** da aplicação, a partir das histórias de usuário em [`docs/requirements/user-stories.md`](../requirements/user-stories.md). Elas cobrem as jornadas centrais do MVP: o visitante, o solicitante e a equipe que analisa as demandas.

| Funcionalidade | História | Suíte | Por que foi escolhida |
|---|---|---|---|
| Autenticação | HU02 | ST01 | Porta de entrada de todas as áreas protegidas |
| Registrar demanda | HU04 | ST02 | Principal funcionalidade do solicitante; tem regras de tamanho e campos condicionais |
| Acompanhar minhas demandas | HU05 | ST03 | Garante o isolamento dos dados entre solicitantes |
| Analisar e decidir demandas | HU06 e HU07 | ST04 | Fluxo de situações, justificativas e controle de acesso |
| Portal público | HU01 | ST05 | Única parte acessada sem login; não pode expor rascunhos |

## Critérios de aceitação testados

### HU02 — Autenticar-se e acessar recursos autorizados

- **CA01:** conta ativa com credenciais válidas estabelece sessão e dá acesso às rotas permitidas.
- **CA02:** credenciais inválidas negam o acesso, sem criar sessão.
- **CA03:** sem autenticação, rotas protegidas não são acessadas (redirecionamento ao login).
- **Regra da interface:** o e-mail precisa ter formato válido, com domínio final de pelo menos 2 caracteres, e a senha é obrigatória.

### HU04 — Registrar uma demanda (UC01)

- **CA01:** com os campos obrigatórios válidos, a demanda é salva para o solicitante e recebe código único (`ITES-` + 12 caracteres).
- **CA02:** a situação inicial é **Pendente**.
- **CA03:** a condição "Outra" exige a descrição da condição.
- **CA04:** dados ausentes ou inválidos geram aviso e não criam demanda.
- **Regra do banco:** `length(btrim(description)) >= 10`, ou seja, a descrição tem no mínimo 10 caracteres sem contar os espaços das pontas.

### HU05 — Acompanhar minhas demandas

- **CA01:** a área de demandas lista **somente** as demandas do próprio solicitante (RB02, RNF03).
- **CA02:** a situação atual e a justificativa da decisão ficam visíveis ao solicitante.

### HU06 e HU07 — Localizar, classificar e decidir demandas

- **HU06 CA01:** o analista autorizado consulta a fila de demandas (inclusive sem filtro, que é o padrão da tela).
- **HU06 CA02:** o filtro por situação mostra só as demandas daquela situação.
- **HU06 CA04:** quem não tem autorização não consulta a fila.
- **HU07 CA01:** a partir de Pendente, só Aceita, Recusada ou Cancelada (RB04); a decisão registra a justificativa.
- **HU07 CA03:** a conclusão exige nota de conclusão (RB05).
- **HU07 CA04:** sem justificativa ou sem nota, a operação é recusada e a situação não muda.
- **M3 (documento da ITES):** o perfil **Gestor de demandas** analisa, aceita e recusa demandas.

### HU01 — Consultar o portal institucional

- **CA01 / CA04:** o visitante vê a versão publicada da página inicial sem login.
- **CA03:** uma página sem versão publicada não exibe conteúdo de rascunho.
