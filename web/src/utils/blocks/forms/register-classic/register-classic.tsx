export function RegisterClassicBlock() {
  return (
    <section className="builder-block bg-background">
      <div className="mx-auto max-w-4xl">
        <h2 className="text-2xl font-semibold tracking-tight">
          Acesso à plataforma
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
          Para acessar a plataforma, entre com uma conta existente. A criação
          de contas é feita pela equipe administradora da ITES.
        </p>
        <a
          href="/entrar"
          className="mt-5 inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Entrar
        </a>
      </div>
    </section>
  )
}
