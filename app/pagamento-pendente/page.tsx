import Link from "next/link";
import { WHATSAPP_NUMBER, isPlaceholder } from "@/lib/constants";

export default async function PagamentoPendentePage({
  searchParams
}: {
  searchParams: Promise<{ pedido?: string }>;
}) {
  const { pedido } = await searchParams;
  const message = encodeURIComponent(`Olá! Aqui é da Música Eterna sobre o pedido ${pedido ?? ""}.`);
  const whatsappHref = isPlaceholder(WHATSAPP_NUMBER) ? "#" : `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;

  return (
    <main className="section-shell grid min-h-screen place-items-center">
      <section className="glass-card mx-auto max-w-3xl rounded-[2rem] p-8 text-center sm:p-12">
        <p className="eyebrow">Pagamento</p>
        <h1 className="mt-4 font-display text-5xl leading-tight text-cream">Pagamento em análise ou pendente</h1>
        {pedido ? <p className="mt-5 text-lg font-bold text-champagne">Código do pedido: {pedido}</p> : null}
        <p className="mt-5 text-base leading-8 text-muted">
          Assim que o pagamento for confirmado, sua música poderá entrar em produção. Se desejar, você já pode falar
          conosco pelo WhatsApp usando seu código de pedido.
        </p>
        <div className="mt-8 grid gap-3 sm:flex sm:justify-center">
          <a href={whatsappHref} className="gold-button">
            Falar pelo WhatsApp
          </a>
          <Link href={pedido ? `/briefing?pedido=${pedido}` : "/briefing"} className="ghost-button">
            Contar minha história
          </Link>
        </div>
      </section>
    </main>
  );
}
