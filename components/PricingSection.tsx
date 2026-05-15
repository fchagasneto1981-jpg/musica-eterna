import { CheckoutButton } from "./CheckoutButton";
import { SectionHeading } from "./SectionHeading";

const plans = [
  {
    id: "essencial",
    name: "Essencial",
    price: "R$ 39,90",
    highlight: "1 estilo musical",
    description: "Para quem já sabe o estilo que quer e deseja uma homenagem simples, bonita e acessível.",
    items: [
      "1 música personalizada",
      "1 estilo musical escolhido ou definido pelo sistema",
      "Letra, melodia e voz",
      "Arquivo em áudio",
      "Entrega digital",
      "Sem revisão após a produção"
    ],
    button: "Comprar Essencial — R$ 39,90",
  },
  {
    id: "premium",
    name: "Premium",
    price: "R$ 69,90",
    highlight: "2 estilos musicais",
    badge: "Mais escolhido",
    featured: true,
    description: "Para quem quer receber a mesma história em dois climas diferentes e escolher a opção que mais emociona.",
    items: [
      "2 músicas da mesma história",
      "2 estilos musicais escolhidos ou definidos pelo sistema",
      "Letra, melodia e voz",
      "Arquivos em áudio",
      "Capa personalizada simples",
      "Entrega digital",
      "Sem revisão após a produção"
    ],
    button: "Comprar Premium — R$ 69,90",
  },
  {
    id: "surpresa_completa",
    name: "Surpresa Completa",
    price: "R$ 99,90",
    highlight: "3 estilos musicais",
    badge: "Maior impacto emocional",
    description:
      "Para quem quer mais opções de emoção e deseja receber a mesma história em até três estilos musicais diferentes.",
    items: [
      "3 músicas da mesma história",
      "Até 3 estilos musicais escolhidos ou definidos pelo sistema",
      "Letra, melodia e voz",
      "Arquivos em áudio",
      "Capa personalizada",
      "Mensagem pronta para enviar junto",
      "Entrega digital",
      "Sem revisão após a produção"
    ],
    button: "Comprar Surpresa Completa — R$ 99,90",
  },
  {
    id: "presente_completo",
    name: "Presente Completo",
    price: "R$ 149,90",
    highlight: "Música + videoclipe com fotos",
    badge: "Experiência completa",
    premium: true,
    description:
      "Para quem quer transformar a homenagem em um momento pronto para emocionar, com música personalizada, fotos, transições e mensagem especial.",
    items: [
      "1 música personalizada",
      "1 estilo musical escolhido ou definido pelo sistema",
      "Letra, melodia e voz",
      "Videoclipe com fotos enviadas pelo cliente",
      "Transições emocionais",
      "Frases ou trechos da música na tela",
      "Capa inicial personalizada",
      "Mensagem final de homenagem",
      "Versão para WhatsApp, Instagram ou telão",
      "Entrega digital",
      "Sem revisão após a produção"
    ],
    button: "Comprar Presente Completo — R$ 149,90",
  }
];

export function PricingSection() {
  return (
    <section id="pacotes" className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
      <SectionHeading eyebrow="Pacotes" title="Escolha como sua história vai virar música." centered>
        <p>
          Escolha o pacote ideal para transformar sua história em uma canção personalizada.
        </p>
      </SectionHeading>

      <div className="mt-8 grid gap-4 lg:grid-cols-4">
        {plans.map((plan) => (
          <article
            key={plan.name}
            className={`glass-card relative flex flex-col rounded-[1.75rem] p-4 transition hover:-translate-y-1 ${
              plan.featured ? "border-[#F2DDA0]/55 bg-champagne/[0.08]" : ""
            } ${plan.premium ? "border-[#F2DDA0]/75 bg-[#D8B46A]/[0.10] shadow-glow" : ""}`}
          >
            {plan.badge ? (
              <span className="mb-3 w-fit rounded-full border border-champagne/30 bg-champagne/15 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#F2DDA0]">
                {plan.badge}
              </span>
            ) : null}
            <h3 className="font-display text-2xl text-cream">{plan.name}</h3>
            <p className="mt-2 text-sm font-semibold text-champagne">{plan.highlight}</p>
            <p className="mt-4 text-4xl font-black text-cream">{plan.price}</p>
            <p className="mt-3 text-sm leading-6 text-muted">{plan.description}</p>
            <ul className="mt-4 flex flex-1 flex-col gap-2 text-sm leading-6 text-cream/90">
              {plan.items.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-champagne" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5">
              <CheckoutButton packageId={plan.id}>{plan.button}</CheckoutButton>
            </div>
          </article>
        ))}
      </div>

      <p className="glass-card mt-5 rounded-3xl p-4 text-sm leading-7 text-muted">
        Para manter os valores acessíveis, os pacotes de lançamento não incluem revisão após a produção. A música será
        criada com base nas informações enviadas no formulário. Revise bem nomes, datas, frases e detalhes antes de
        finalizar o pedido.
      </p>
    </section>
  );
}
