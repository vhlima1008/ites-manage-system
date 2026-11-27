# FIX-001 — Separar credenciais de runtime e migração

- **Tipo:** fix
- **Status:** finished
- **Criado em:** 2026-11-25
- **Origem:** `docs/IMPLEMENTATION_STATUS.md`, limitações e próximos passos; `docs/deployment.md`

## Contexto

O backend e o Flyway usavam a mesma conta PostgreSQL, que tinha privilégios suficientes para alterar o schema. Isso ampliava o impacto de uma conexão de runtime comprometida.

## Escopo

Definir e implementar o menor arranjo seguro para que a conta usada em runtime tenha apenas os privilégios necessários, mantendo a aplicação das migrations sob credencial apropriada. Atualizar configuração e documentação afetadas.

## Critérios de aceite

- [x] A credencial de runtime não pode alterar o schema nem aplicar migrations.
- [x] O fluxo Flyway continua funcional com a credencial designada para migração.
- [x] A inicialização e os testes relevantes comprovam ambos os caminhos.
- [x] A documentação de configuração e implantação descreve a separação sem expor segredos.

## Conclusão

- **Log:** `.agents/logs/2026-11-27-segregacao-credenciais.md`.
- **Commit:** `fix(database): separa credenciais de runtime e migração`.
- **Verificações:** `./mvnw --batch-mode -o verify` em cópia gravável da árvore do servidor (47 testes, sucesso); `docker compose config --quiet`; `sh -n database/bootstrap_app_roles.sh`; Compose isolado com PostgreSQL 16 comprovou migrações V1–V30 sob `ites_migrator`, DML permitido e DDL negado para `ites_runtime`, DDL permitido ao migrador, rotas públicas 200, envio anônimo 201 e APIs internas 401.
