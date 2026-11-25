# Instruções e skills locais

Este diretório orienta agentes que trabalham na plataforma ITES. O projeto é o portal institucional e o sistema de gestão de demandas da Incubadora Tecnológica de Economia Solidária do IFRJ Campus Niterói.

## Documentos locais

- [AGENTS.md](AGENTS.md): domínio, arquitetura, segurança, persistência e fluxo de trabalho.
- [DESIGN.md](DESIGN.md): identidade e experiência visual do portal, da gestão e do editor.
- [interface-review.md](interface-review.md): mapa da navegação, descoberta de projetos/páginas e roteiro de inspeção visual.
- [Contexto Spring Boot](skills/spring-boot-architecture-guardian/references/local-context.md): resumo dos padrões observados no backend atual.

## Skills disponíveis

- As skills `spring-boot-*` tratam arquitetura, contratos, persistência JDBC/Flyway, segurança, validação, erros, qualidade e testes do backend.
- `beui` ajuda a localizar componentes do registry; os componentes usados pela aplicação estão em `web/src/components/` e devem ser consultados antes de instalar ou substituir qualquer item.
- As skills `vercel-*` são material de referência reutilizável para React. A aplicação usa React, TypeScript e Vite no navegador; orientações específicas de Next.js, React Server Components ou renderização no servidor não se aplicam automaticamente.

As referências extensas de skills de terceiros foram mantidas como material genérico. Elas não substituem os contratos, a arquitetura ou as instruções específicas deste repositório. Ao encontrar divergência, siga o código, a documentação atual e o pedido da tarefa.

## Registro do trabalho

- [Logs](logs/README.md): registro de cada tarefa concluída, incluindo verificações e assunto do commit.
- [Backlog](backlog/README.md): itens identificados nas categorias `fix`, `feat` e `docs`, com status `pending` ou `finished`.

Cada alteração deve ser commitada em uma unidade coesa. Em um workspace com mais de um agente, faça stage apenas dos arquivos da própria tarefa.
