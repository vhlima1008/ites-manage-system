# Banco de Dados NoSQL — APD4

## 1. Objetivo e escopo

Esta seção documenta a solução NoSQL da APD4, que **complementa** a base relacional (APD1–APD3) sem substituí-la. Foi adotada a **Abordagem 1 — mapeamento de estruturas existentes**: o módulo de **gestão de demandas**, distribuído em quatro tabelas relacionais, é representado em MongoDB por uma única coleção.

| Item | Escolha |
|---|---|
| Modelo NoSQL | Orientado a documentos |
| SGBD | MongoDB 7 (compatível com MongoDB Atlas, camada gratuita) |
| Banco / coleção | `ites_nosql` / `demandas` |
| Origem dos dados | Mesmos registros fictícios do seed relacional (`database/coursework/02_seed.sql`) |
| Interface | `mongosh` (scripts `.js`) |

**Justificativa.** Uma demanda é sempre lida junto com o solicitante, a organização vinculada e o histórico de decisões; no modelo relacional isso exige JOIN entre `demands`, `users`, `organizations` e `demand_events`. O histórico só cresce e pertence a uma única demanda, o que o torna candidato natural a lista aninhada. No documento, a demanda completa é lida em uma operação, e situação e histórico mudam de forma atômica.

## 2. Mapeamento relacional → documento

| Estrutura relacional | Representação no documento | Cardinalidade |
|---|---|---|
| `demands` | documento raiz | — |
| `users` (solicitante) | subdocumento `solicitante` | N:1, embutido (cópia dos dados de contato) |
| `organizations` | subdocumento `organizacao` (pode ser `null`) | N:1 opcional, embutido |
| `demand_events` | lista `historico[]` | 1:N, embutido |

Campos foram traduzidos para português (`status` → `situacao`, etc.). `demanda_id_relacional` guarda a chave no PostgreSQL para rastreabilidade.

```json
{
  "codigo": "ITES-00000002",
  "demanda_id_relacional": 2,
  "solicitante": { "usuario_id": 2, "nome": "Marcos Vinícius Souza", "email": "pessoa02@example.invalid", "whatsapp": "(21) 98174-1526" },
  "organizacao": { "organizacao_id": 2, "nome": "Grupo Mãos da Baía", "setor_economico": "cultura", "email_contato": "contato02@example.invalid" },
  "condicao": "FORUM", "condicao_outra": null,
  "servico": "comercialização",
  "descricao": "Apoio para participar de feiras e eventos de comercialização em Niterói.",
  "urgencia": "HIGH", "situacao": "Aceita para atendimento", "nota_conclusao": null,
  "historico": [{
    "responsavel": { "usuario_id": 26, "nome": "Helena Coutinho Prado" },
    "situacao_anterior": "Pendente", "situacao_nova": "Aceita para atendimento",
    "justificativa": "Demanda alinhada às linhas de atuação da ITES; aceita para atendimento.",
    "ocorrido_em": "2026-10-02T13:00:00Z" }],
  "criado_em": "2026-10-02T12:00:00Z", "atualizado_em": "2026-10-02T13:00:00Z"
}
```

### Integridade (validador `$jsonSchema`, `validationLevel: strict`)

| Regra | Relacional | MongoDB |
|---|---|---|
| Descrição com no mínimo 10 caracteres | `CHECK (length(btrim(description)) >= 10)` | `descricao.minLength = 10` |
| Condição, urgência e situação em listas fechadas | `CHECK ... IN` | `enum` |
| Estados do histórico | `CHECK` em `demand_events` | `enum` em `historico.items` |
| Código único | `UNIQUE (code)` | índice único `ux_demandas_codigo` |
| Campos obrigatórios | `NOT NULL` | `required` |

As regras que o `$jsonSchema` não expressa (transições permitidas, justificativa obrigatória, nota de conclusão obrigatória) ficam na função `transicionarDemanda` de `03_crud.js`, equivalente ao gatilho `transition_guard` e ao procedimento `transition_demand`.

### Índices

| Índice | Campos | Finalidade |
|---|---|---|
| `ux_demandas_codigo` | `codigo` (único) | busca por código e unicidade |
| `ix_demandas_situacao_data` | `situacao`, `criado_em` desc | fila de triagem |
| `ix_demandas_solicitante_data` | `solicitante.usuario_id`, `criado_em` desc | demandas de uma pessoa |
| `ix_demandas_organizacao_situacao` | `organizacao.organizacao_id`, `situacao` | andamento por organização |
| `tx_demandas_busca` | `servico`, `descricao` (texto, português) | busca textual |

## 3. Artefatos (`database/nosql/`)

| Arquivo | Conteúdo |
|---|---|
| `compose.mongo.yaml` | MongoDB 7 local em Docker |
| `01_modelagem.js` | coleção, validador e índices |
| `02_seed.js` | 30 documentos (**gerado**) |
| `03_crud.js` | operações CRUD contextualizadas, com verificações |
| `04_consultas.js` | agregações equivalentes às consultas B1–B3 e C1–C3 da APD1 |
| `run_all.js` | executa as quatro etapas |
| `tools/gerar_seed.js` | gera `02_seed.js` a partir de `database/coursework/02_seed.sql` |

As 30 demandas NoSQL correspondem às 30 linhas de `demands` da APD1 (4 sem organização, 5 pendentes, 25 com um evento de histórico).

## 4. Como executar

Pré-requisitos: Docker (ou conta no MongoDB Atlas) e `mongosh`. Na raiz do repositório:

```sh
docker compose -f database/nosql/compose.mongo.yaml up -d
mongosh "mongodb://localhost:27017" --file database/nosql/run_all.js
```

Etapa por etapa: `01_modelagem.js`, `02_seed.js`, `03_crud.js`, `04_consultas.js`. No **Atlas**, use a URI `mongodb+srv://...` do cluster e não grave a senha no repositório.

Para gerar a evidência de execução:

```sh
mongosh "mongodb://localhost:27017" --file database/nosql/run_all.js \
  | tee docs/database/evidence/apd4-nosql-mongodb-execucao.txt
```

## 5. Operações CRUD (`03_crud.js`)

| Operação | Requisito funcional | Comando | Equivalente SQL |
|---|---|---|---|
| **Create** | Registrar nova demanda | `insertOne` com solicitante e organização embutidos | `INSERT` em `demands` |
| Create (erro) | Rejeitar descrição curta | validador recusa | `CHECK` |
| Create (erro) | Rejeitar código duplicado | erro `E11000` | `UNIQUE` |
| **Read** | Demanda completa | `findOne({codigo})` | `JOIN` de 4 tabelas |
| Read | Fila de triagem (A1) | `find` + `sort` + `limit` | `ORDER BY` |
| Read | Urgência alta em aberto (A2) | `$nin` | `NOT IN` |
| Read | Sem organização ou "outros" (A4) | `$or` | `IS NULL OR` |
| Read | Busca por palavras | `$text` | `LIKE` / `tsvector` |
| Read | Filtro em subdocumento | `organizacao.setor_economico` | `JOIN organizations` |
| **Update** | Observação de revisão | `updateOne` + `$set` | `UPDATE demands` |
| Update | Mudar situação com histórico | `transicionarDemanda`: `$set` + `$push` | `transition_demand` |
| Update (erro) | Transição inválida / conclusão sem nota | validação na função | `transition_guard` e `CHECK` |
| Update | Ajuste em lote | `updateMany` + `bulkWrite` para restaurar | `UPDATE ... WHERE` |
| Update | Elemento da lista | `historico.$` | `UPDATE demand_events` |
| **Delete** | Remover demanda de teste | `deleteOne` | `DELETE` |
| Delete | Código inexistente | `deletedCount = 0` | `DELETE` sem linhas |

O script falha com mensagem clara se algum resultado divergir do esperado e pode ser reexecutado: a coleção volta às 30 demandas iniciais.

## 6. Consultas e agregações (`04_consultas.js`)

| Consulta | Descrição | Estágios |
|---|---|---|
| Indicador | Demandas por situação | `$group`, `$sort` |
| B1 | Em atendimento por organização | `$match`, `$group` |
| B2 | Decisões por responsável | `$unwind`, `$group` com `$cond` |
| B3 | Serviços por setor (mais de uma demanda) | `$group`, `$match` (como `HAVING`) |
| C1 | Organizações com demanda aceita (`EXISTS`) | `$match`, `$group` |
| C2 | Solicitantes acima da média | `$group`, `$setWindowFields` (MongoDB 5.0+) |
| C3 | Demandas de urgência alta em artesanato (`IN`) | `$match` em subdocumento |

Nenhuma precisa de `JOIN`, pois os dados relacionados estão embutidos.

## 7. Trade-offs e limites

- **Duplicação controlada.** Dados do solicitante e da organização são instantâneos do momento do registro. A fonte oficial continua sendo o PostgreSQL; a sincronização entre as bases **não está implementada**.
- **Integridade na aplicação.** Sem chaves estrangeiras nem gatilhos neste escopo; as regras de transição estão em `transicionarDemanda`.
- **Histórico.** No PostgreSQL o gatilho `event_immutable` impede alterar eventos; no MongoDB a lista é editável (o `UPDATE 5` mostra isso), exigindo controle por permissões do banco ou da aplicação.
- **Atomicidade.** Cobre um documento (situação + histórico); operações entre documentos exigiriam transações.
- **Segurança.** Dados fictícios (`example.invalid`). Não há usuários nem papéis configurados no MongoDB local; no Atlas, crie um usuário restrito à base `ites_nosql`.
- **Escopo.** Só o módulo de demandas foi mapeado; usuários, papéis, permissões, páginas e auditoria permanecem no PostgreSQL.

## 8. Evidências

O arquivo `evidence/apd4-nosql-mongodb-execucao.txt` é gerado com o comando da seção 4 e deve ser versionado junto com os scripts.

## Projeção opcional do PostgreSQL operacional

`export_operational.sql` extrai um snapshot coerente em uma única consulta. `import_operational.js` recria a projeção em `ites_projecao.demandas`, usando uma coleção de estágio, índices e troca da coleção só após a carga. Essa base difere da demonstração `ites_nosql`: preserva UUIDs e códigos operacionais, recalcula os dados embutidos a cada carga e omite e-mail e WhatsApp. O PostgreSQL é autoritativo. A interface de produção continua lendo o PostgreSQL.

Execute com credenciais PostgreSQL de leitura para demandas, usuários, organizações e eventos, e credenciais MongoDB restritas à base de projeção. Conceda `read` aos consumidores e limite a escrita à identidade de importação. Use um único importador por base e proteja o snapshot, que contém dados operacionais.

```sh
umask 077
psql -XAt --file database/nosql/export_operational.sql > ites-operational.json
ITES_SNAPSHOT_FILE="$PWD/ites-operational.json" mongosh --file database/nosql/import_operational.js
```

Configure as conexões com o mecanismo de credenciais do ambiente. A carga é periódica apenas se o operador a agendar. Repita a extração e a importação juntas para atualizar dados e remover da projeção os registros que já não existirem na origem. Um erro de carga preserva a coleção publicada. Para liberar uma coleção de estágio deixada por interrupção abrupta, confirme que nenhum importador está ativo antes de removê-la.
