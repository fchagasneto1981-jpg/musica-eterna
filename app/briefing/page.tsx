import Link from "next/link";
import { BriefingForm } from "@/components/BriefingForm";

export default async function BriefingPage({
  searchParams
}: {
  searchParams: Promise<{ pedido?: string }>;
}) {
  const { pedido } = await searchParams;

  return (
    <main className="section-shell">
      <nav className="mb-10 flex items-center justify-between gap-4">
        <Link href="/" className="font-display text-2xl text-cream">
          Música <span className="text-champagne">Eterna</span>
        </Link>
        <Link href="/" className="ghost-button">
          Voltar
        </Link>
      </nav>

      <section className="mx-auto max-w-4xl text-center">
        <p className="eyebrow">História da homenagem</p>
        <h1 className="mt-4 font-display text-4xl leading-tight text-cream sm:text-6xl">
          Conte sua história
        </h1>
        <p className="mx-auto mt-5 max-w-3xl text-base leading-8 text-muted">
          Quanto mais detalhes você enviar, mais personalizada e emocionante sua música pode ficar.
        </p>
      </section>

      <div className="mx-auto mt-10 max-w-5xl">
        <BriefingForm initialOrderCode={pedido ?? ""} />
      </div>
    </main>
  );
}
