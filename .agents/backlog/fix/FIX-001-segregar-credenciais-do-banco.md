# FIX-001 — Separar credenciais de runtime e migração

- **Tipo:** fix
- **Status:** pending
- **Criado em:** 2026-11-25
- **Origem:** `docs/IMPLEMENTATION_STATUS.md`, limitações e próximos passos; `docs/deployment.md`

## Contexto

A documentação atual registra que a aplicação ainda precisa separar a credencial operacional da credencial que aplica migrations Flyway antes da implantação de produção.

## Escopo

Definir e implementar o menor arranjo seguro para que a conta usada em runtime tenha apenas os privilégios necessários, mantendo a aplicação das migrations sob credencial apropriada. Atualizar configuração e documentação afetadas.

## Critérios de aceite

- [ ] A credencial de runtime não pode alterar o schema nem aplicar migrations.
- [ ] O fluxo Flyway continua funcional com a credencial designada para migração.
- [ ] A inicialização e os testes relevantes comprovam ambos os caminhos.
- [ ] A documentação de configuração e implantação descreve a separação sem expor segredos.
