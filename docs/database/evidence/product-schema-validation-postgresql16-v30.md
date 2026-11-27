# Validação do schema operacional V30 em PostgreSQL 16

## Ambiente e comando

Em 27/11/2026, o percurso `database/coursework/run_product.sql` foi executado em um PostgreSQL 16 descartável, sem porta de rede publicada e com o repositório montado em modo somente leitura. O banco foi criado vazio; apenas as migrações Flyway V1–V30 foram aplicadas.

O comando executado no contêiner foi:

```sh
psql -v ON_ERROR_STOP=1 -U postgres -d ites_product_coursework \
  -f /workspace/database/coursework/run_product.sql
```

A saída integral está em [product-schema-validation-postgresql16-v30.txt](product-schema-validation-postgresql16-v30.txt).

## Resultado

- Migrações V1–V30 aplicadas sem erro.
- 36 tabelas de aplicação encontradas.
- 17 permissões cadastradas e associadas ao papel `ADMINISTRATOR`.
- Seis gatilhos operacionais listados, incluindo a validação de intake público.
- Estrutura `public_demand_intakes`, coluna `projects.route_prefix` e índice de prefixos públicos confirmados.
- A validação gravou uma demanda anônima acompanhada do intake correspondente; a constraint diferida foi executada antes da limpeza dos dados de teste.
- A transição válida de demanda foi aceita; a transição inválida e as alterações na auditoria imutável foram rejeitadas.
- As 11 consultas operacionais executaram sem erro.

Este percurso valida o schema, não os provisionadores de runtime. Como as migrations não inserem dados de negócio, projetos e publicações aparecem vazios nesse banco; o backend provisiona `ITES` e `Demandas` quando encontra um administrador ativo e sua organização padrão.

## Reprodutibilidade

As instruções completas estão em [database/coursework/README.md](../../../database/coursework/README.md). O banco não possui `flyway_schema_history` e é somente para inspeção; não deve ser conectado à aplicação.
