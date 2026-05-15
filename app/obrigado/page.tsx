import Link from "next/link";

export default async function ObrigadoPage({
  searchParams
}: {
  searchParams: Promise<{ pedido?: string; status?: string }>;
}) {
  const { pedido } = await searchParams;
  const storyHref = pedido ? `/briefing?pedido=${encodeURIComponent(pedido)}` : "/briefing";

  return (
    <main className="section-shell grid min-h-screen place-items-center">
      <section className="glass-card mx-auto max-w-3xl rounded-[2rem] p-8 text-center sm:p-12">
        <p className="eyebrow">Próximo passo</p>
        <h1 className="mt-4 font-display text-5xl leading-tight text-cream">Pedido iniciado com sucesso</h1>
        {pedido ? (
          <p className="mt-5 rounded-2xl border border-champagne/25 bg-champagne/10 px-4 py-3 text-lg font-bold text-[#F2DDA0]">
            Seu código de pedido é: {pedido}
          </p>
        ) : null}
        <p className="mt-5 text-xl leading-8 text-muted">Agora conte sua história para criarmos sua música personalizada.</p>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-cream/80">
          Preencha as informações com carinho. É com base nelas que vamos transformar nomes, lembranças, datas e
          sentimentos em uma canção original.
        </p>
        <Link href={storyHref} className="gold-button mt-8">
          Contar minha história agora
        </Link>
      </section>
    </main>
  );
}
