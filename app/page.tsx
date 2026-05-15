import Link from "next/link";
import { DemoPlayers } from "@/components/DemoPlayers";
import { HeroVisual } from "@/components/HeroVisual";
import { PricingSection } from "@/components/PricingSection";
import { VideoClipSection } from "@/components/VideoClipSection";

const howItWorks = [
  ["Escolha o pacote", "Selecione a entrega ideal para a sua homenagem."],
  ["Conte sua história", "Depois do pagamento, envie nomes, datas, lembranças e estilo desejado."],
  ["Receba sua música", "A entrega digital chega pronta para emocionar e compartilhar."]
];

const styles = [
  "Sertanejo romântico",
  "Gospel/inspiracional",
  "Pop romântico",
  "Piano emocional",
  "Voz e violão",
  "Pagode romântico",
  "Forró/Piseiro",
  "MPB emocional",
  "Eletrônica sentimental",
  "Deixar o sistema escolher"
];

const trust = ["Pagamento seguro", "Pix e cartão", "Entrega digital", "Atendimento pelo WhatsApp", "História tratada com respeito"];

const faqs = [
  ["Preciso saber escrever a letra?", "Não. Você só precisa contar a história. A música será criada com base nas informações enviadas."],
  ["Posso escolher o estilo?", "Sim. Você pode escolher o estilo musical ou deixar o sistema decidir o clima mais adequado."],
  ["O que significa 1, 2 ou 3 estilos?", "É a mesma história transformada em versões musicais diferentes: Essencial com 1, Premium com 2 e Surpresa Completa com até 3 estilos."],
  ["Tem revisão?", "Não. Para manter os valores de lançamento acessíveis, os pacotes não incluem revisão após a produção."],
  ["A Surpresa Completa inclui vídeo?", "Não. A Surpresa Completa entrega até 3 estilos musicais. O videoclipe com fotos existe somente no Presente Completo."],
  ["Minhas fotos serão publicadas?", "Não. As fotos são usadas exclusivamente para criar o videoclipe contratado e não são publicadas sem autorização."]
];

export default function HomePage() {
  return (
    <main>
      <section className="mx-auto w-full max-w-7xl px-5 pb-12 pt-6 sm:px-8 lg:px-10">
        <nav className="mb-8 flex items-center justify-between gap-4">
          <Link href="/" className="font-display text-2xl text-cream">
            Música <span className="text-champagne">Eterna</span>
          </Link>
          <a href="#pacotes" className="ghost-button hidden sm:inline-flex">
            Ver pacotes
          </a>
        </nav>

        <div className="grid items-center gap-10 lg:grid-cols-[1.06fr_0.94fr]">
          <div>
            <p className="eyebrow">Homenagens originais sob encomenda</p>
            <h1 className="mt-5 font-display text-5xl leading-[0.98] text-cream sm:text-6xl lg:text-7xl">
              Transforme uma história especial em uma música inesquecível.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">
              Conte quem você quer homenagear, escolha o estilo musical e receba uma canção personalizada com letra,
              melodia e voz, feita para emocionar de verdade.
            </p>
            <p className="mt-4 max-w-2xl text-base leading-7 text-cream/80">
              Uma homenagem original para aniversários, namoro, casamento, pedido de perdão, família, amizade ou
              qualquer momento que merece ser lembrado.
            </p>
            <div className="mt-6 w-fit rounded-full border border-champagne/30 bg-champagne/10 px-4 py-2 text-sm font-bold text-[#F2DDA0]">
              Oferta de lançamento • a partir de R$ 39,90
            </div>
            <div className="mt-7 grid gap-3 sm:flex">
              <a href="#pacotes" className="gold-button">
                Criar minha música agora
              </a>
              <a href="#pacotes" className="ghost-button">
                Ver pacotes
              </a>
            </div>
          </div>
          <HeroVisual />
        </div>
      </section>

      <DemoPlayers />

      <section className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">Como funciona</p>
          <h2 className="section-title">Da história à música em poucos passos</h2>
        </div>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {howItWorks.map(([title, text], index) => (
            <article key={title} className="glass-card rounded-3xl p-5">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-champagne text-sm font-black text-night">
                {index + 1}
              </span>
              <h3 className="mt-4 font-display text-xl text-cream">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <PricingSection />
      <VideoClipSection />

      <section className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 lg:px-10">
        <div className="glass-card rounded-[2rem] p-5">
          <p className="eyebrow">Estilos musicais</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {styles.map((style) => (
              <span key={style} className="rounded-full border border-champagne/20 bg-black/20 px-3 py-2 text-sm text-cream">
                {style}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 lg:px-10">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {trust.map((item) => (
            <div key={item} className="glass-card rounded-3xl p-4 text-center text-sm font-semibold text-cream">
              {item}
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 lg:px-10">
        <div className="text-center">
          <p className="eyebrow">FAQ</p>
          <h2 className="section-title">Dúvidas frequentes</h2>
        </div>
        <div className="mt-7 grid gap-3">
          {faqs.map(([question, answer]) => (
            <details key={question} className="glass-card group rounded-3xl p-5">
              <summary className="cursor-pointer list-none font-display text-lg text-cream">
                {question}
                <span className="float-right text-champagne transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-7 text-muted">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-5 pb-20 pt-8 text-center sm:px-8 lg:px-10">
        <div className="glass-card rounded-[2rem] p-8 sm:p-10">
          <h2 className="font-display text-4xl leading-tight text-cream sm:text-5xl">Sua história pode virar música hoje.</h2>
          <a href="#pacotes" className="gold-button mt-7">
            Escolher meu pacote
          </a>
        </div>
      </section>
    </main>
  );
}
