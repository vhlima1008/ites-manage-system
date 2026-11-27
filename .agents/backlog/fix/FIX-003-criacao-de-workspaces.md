# FIX-003 — Criar workspaces com propriedade e recursos iniciais

- **Tipo:** fix
- **Status:** finished
- **Criado em:** 2026-11-25
- **Origem:** solicitação para resolver o sistema de workspaces usando `~/projects/board` como referência

## Contexto

O seletor de organização já permitia escolher workspaces existentes, mas a aplicação não oferecia um fluxo completo para criá-los. A criação legada da ITES registrava o criador como `MEMBER` e não provisionava os recursos padrão nem os grants usados pela autorização do workspace.

## Escopo

- Criar workspace pela API e disponibilizar a ação no seletor da aplicação.
- Exibir criação inicial quando a conta ainda não tem organizações.
- Provisionar o criador como proprietário com recursos padrão e permissões iniciais.
- Atualizar a listagem de workspaces após a criação legada de organização na área ITES.

## Critérios de aceite

- [x] Uma conta pode criar e selecionar um workspace, inclusive quando ainda não tem organizações.
- [x] O criador recebe vínculo `OWNER`, recursos padrão e grants iniciais em uma operação transacional.
- [x] A criação legada da ITES usa o mesmo provisionamento.
- [x] As alterações específicas deste item são commitadas e registradas em log.

## Conclusão

- **Log:** `.agents/logs/2026-11-27-rotas-publicas-e-workspaces.md`.
- **Commit:** `feat(ites): publica demandas e organiza projetos`.
- **Verificações:** frontend com 50 testes, typecheck, lint e build; backend com 47 testes; criação e seleção de workspace cobertas por Testcontainers; smoke do Compose validou rotas públicas e APIs internas protegidas.
