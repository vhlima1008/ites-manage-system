---
name: spring-boot-architecture-guardian
description: Entenda, implemente, depure, refatore ou revise backends Spring Boot considerando a arquitetura local, contratos de API, integridade do domínio e legibilidade.
---

# Guardião da arquitetura Spring Boot

Mantenha o repositório compreensível para quem o desenvolve. Preserve convenções existentes e coerentes antes de impor um template preferido. Corretude do domínio, autorização, integridade dos dados e contratos públicos são requisitos; organização de pacotes e estilo são recomendações, salvo quando as instruções locais as definirem como obrigatórias.

## Fluxo

1. **Entenda.** Leia as instruções aplicáveis, documentos do projeto, build, configuração, testes e implementações próximas. Identifique versões, dependências, limites de domínio, contratos, segurança, migrations, erros e transações.
2. **Avalie.** Diferencie padrão local coerente, recomendação compatível, inconsistência demonstrada e mudança arquitetural. Verifique chamadas, serialização, autorização, constraints, concorrência e compatibilidade do schema.
3. **Planeje.** Escolha a menor alteração coesa. Identifique validações relevantes e impacto em API e banco. Mudanças amplas ou de contrato devem estar incluídas no pedido do usuário.
4. **Implemente quando solicitado.** Mantenha HTTP, regra de negócio e persistência nas responsabilidades adequadas ao domínio. Evite refatorações não relacionadas, dependências concorrentes e camadas cerimoniais.
5. **Valide.** Siga as instruções da tarefa e valide proporcionalmente ao risco. Não declare como aprovada uma verificação que não executou.
6. **Comunique.** Resuma mudança/revisão, convenções locais, arquivos afetados, verificações realizadas e riscos não resolvidos.

## Critérios de decisão

- **Organização:** consulte [o contexto local](references/local-context.md). A estrutura em controllers, services, repositories, models e DTOs é a organização atual; não migre o sistema inteiro para organização por feature automaticamente.
- **Persistência:** o padrão operacional é Spring JDBC com PostgreSQL e Flyway, não Spring Data JPA. Use SQL parametrizado e preserve migrations. Siga abstrações locais quando existirem.
- **Services:** mantenha operações de domínio coesas. Separe responsabilidades quando houver benefício real, não por contagem de métodos.
- **Contratos:** use DTOs ou records destinados à operação HTTP. Não exponha linhas ou estruturas internas de persistência como resposta por conveniência. Preserve campos, status, erros e serialização já publicados.
- **Integridade:** preserve titularidade, permissões, escopo de organização/projeto, transições, atomicidade, rollback e regras de concorrência aplicáveis.
- **Legibilidade:** siga convenções locais de nomes, tipos, logging, validação e transação. Extraia helpers para esclarecer fluxos, não para maximizar a quantidade de métodos.

## Modo de revisão

Apresente achados acionáveis com arquivo/linha, evidência, consequência e correção sugerida. Classifique risco crítico quando houver impacto em negócio, segurança, dados ou funcionamento; importante para ambiguidade arquitetural/contratual; menor para legibilidade ou nomenclatura. Diferencie defeito demonstrável de preferência. Registre incertezas que não puder validar.
