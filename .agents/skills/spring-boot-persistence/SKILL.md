---
name: spring-boot-persistence
description: Ao trabalhar com o banco PostgreSQL, preserve a integridade, o desempenho e os limites transacionais usando Spring JDBC e Flyway.
---

# Persistência JDBC e migrações

## Quando usar
Ao alterar consultas, persistência, schema, índices, constraints, triggers, transações ou migrations do servidor.

## Procedimento
1. Inspecione o schema e os repositories/services envolvidos.
2. Confirme se a regra é do domínio, do caso de uso ou da consulta.
3. Planeje a mudança compatível com dados existentes e com o PostgreSQL usado pela aplicação.
4. Faça a menor alteração coesa e valide no contexto de banco apropriado quando a tarefa solicitar.

## Regras
- O padrão operacional atual usa PostgreSQL e Spring JDBC (`JdbcTemplate`); não introduza JPA ou outro ORM por padrão.
- Prefira manter SQL e mapeamento de persistência em repositories. Não amplie acesso a SQL na camada HTTP.
- Use parâmetros para valores; valide e permita por lista explícita qualquer parte de SQL que não possa ser parametrizada, como identificador dinâmico ou ordenação.
- Consulte somente os campos necessários e preserve escopo de usuário, organização e projeto.
- Coloque limites, ordenação e paginação em coleções que possam crescer.
- Defina transações na operação de aplicação quando várias gravações precisarem de atomicidade.
- Investigue concorrência e locking quando atualizações puderem disputar o mesmo registro.
- Flyway em `server/src/main/resources/db/migration/` é a fonte operacional. Crie uma nova migration versionada; não edite uma migration aplicada ou que possa ter sido aplicada.
- Não confunda `database/coursework/academic/` com o banco do produto. O diretório `product/` oferece inspeção baseada nas migrations oficiais, não outro histórico de migração.

## Critérios de conclusão
- Preserve chaves, índices, constraints, gatilhos e regras transacionais relacionados.
- Quando a tarefa pedir verificação, valide migrations e comportamento em PostgreSQL compatível e relate o comando e o resultado.
