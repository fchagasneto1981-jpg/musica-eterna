export function VideoClipSection() {
  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 lg:px-10">
      <div className="glass-card grid items-center gap-6 rounded-[2rem] p-6 lg:grid-cols-[1fr_auto]">
        <div>
          <p className="eyebrow">Presente Completo</p>
          <h2 className="mt-3 font-display text-3xl leading-tight text-cream sm:text-4xl">
            Música + videoclipe com fotos
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-8 text-muted">
            Envie fotos especiais e receba um videoclipe com transições, frases e sua música personalizada.
          </p>
          <p className="mt-3 text-sm leading-7 text-muted">
            Suas fotos são usadas exclusivamente para a criação do pedido e não são publicadas sem autorização.
          </p>
        </div>
        <a href="#pacotes" className="gold-button">
          Ver Presente Completo
        </a>
      </div>
    </section>
  );
}
