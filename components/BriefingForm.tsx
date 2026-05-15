"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { WHATSAPP_NUMBER, isPlaceholder } from "@/lib/constants";

const packages = [
  "Essencial",
  "Premium",
  "Surpresa Completa",
  "Presente Completo"
];

const occasions = [
  "Aniversário",
  "Aniversário de namoro",
  "Casamento",
  "Pedido de casamento",
  "Pedido de perdão",
  "Homenagem para mãe/pai",
  "Homenagem para filho(a)",
  "Homenagem póstuma",
  "Amizade",
  "Reconciliação",
  "Outro"
];

const musicStyles = [
  "Sertanejo romântico",
  "Gospel/inspiracional",
  "Pop romântico",
  "Piano emocional",
  "Voz e violão",
  "Pagode romântico",
  "Forró/Piseiro",
  "MPB emocional",
  "Outro",
  "Deixar o sistema escolher"
];

const tones = [
  "Romântica",
  "Emocionante",
  "Alegre",
  "Gospel/inspiracional",
  "Saudosa",
  "Pedido de perdão",
  "Gratidão",
  "Surpresa divertida",
  "Deixar o sistema escolher"
];

const videoOptions = {
  photoDelivery: ["Pelo WhatsApp após enviar este formulário", "Por link de pasta/Drive", "Ainda vou separar as fotos"],
  photoCount: ["5 a 10 fotos", "10 a 20 fotos", "20 a 30 fotos", "Ainda não sei"],
  photoOrder: [
    "Pode organizar na melhor ordem",
    "Quero começar com fotos antigas e terminar com recentes",
    "Quero indicar a ordem depois"
  ],
  videoFormat: ["Vertical para WhatsApp/Stories", "Quadrado para feed", "Horizontal para TV/telão", "Deixar o sistema escolher"],
  visualStyle: ["Romântico", "Família/emocionante", "Gospel/inspiracional", "Alegre/festa", "Saudade/homenagem", "Deixar o sistema escolher"]
};

type FormState = {
  orderCode: string;
  recipientName: string;
  giverName: string;
  whatsapp: string;
  email: string;
  packageName: string;
  occasion: string;
  styles: string[];
  reference: string;
  story: string;
  mustInclude: string;
  tone: string;
  notes: string;
  noRevisionAccepted: boolean;
  originalityAccepted: boolean;
  photoDelivery: string;
  photoCount: string;
  photoOrder: string;
  videoFormat: string;
  visualStyle: string;
  videoPhrases: string;
  photoAuthorization: boolean;
};

type OrderInfo = {
  order_code: string;
  package_name: string;
  package_price: number;
  payment_status: string;
  production_status: string;
  styles_count: number;
  has_video: boolean;
};

const initialState: FormState = {
  orderCode: "",
  recipientName: "",
  giverName: "",
  whatsapp: "",
  email: "",
  packageName: packages[0],
  occasion: occasions[0],
  styles: [],
  reference: "",
  story: "",
  mustInclude: "",
  tone: tones[0],
  notes: "",
  noRevisionAccepted: false,
  originalityAccepted: false,
  photoDelivery: videoOptions.photoDelivery[0],
  photoCount: videoOptions.photoCount[1],
  photoOrder: videoOptions.photoOrder[0],
  videoFormat: videoOptions.videoFormat[0],
  visualStyle: videoOptions.visualStyle[0],
  videoPhrases: "",
  photoAuthorization: false
};

export function BriefingForm({ initialOrderCode = "" }: { initialOrderCode?: string }) {
  const [form, setForm] = useState<FormState>({ ...initialState, orderCode: initialOrderCode });
  const [order, setOrder] = useState<OrderInfo | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!initialOrderCode) return;
    let cancelled = false;
    async function loadOrder() {
      setStatus("loading");
      try {
        const response = await fetch(`/api/orders/${encodeURIComponent(initialOrderCode)}`);
        const data = (await response.json()) as { order?: OrderInfo; error?: string };
        if (!response.ok || !data.order) throw new Error(data.error ?? "Pedido não encontrado.");
        if (cancelled) return;
        setOrder(data.order);
        setForm((current) => ({
          ...current,
          orderCode: data.order!.order_code,
          packageName: data.order!.package_name,
          styles: current.styles.slice(0, data.order!.styles_count)
        }));
        setStatus("idle");
      } catch (error) {
        if (cancelled) return;
        setStatus("error");
        setMessage(error instanceof Error ? error.message : "Não foi possível carregar o pedido.");
      }
    }
    loadOrder();
    return () => {
      cancelled = true;
    };
  }, [initialOrderCode]);

  const isGiftComplete = order ? order.has_video : form.packageName === "Presente Completo";
  const maxStyles = useMemo(() => {
    if (order) return order.styles_count;
    if (form.packageName === "Premium") return 2;
    if (form.packageName === "Surpresa Completa") return 3;
    return 1;
  }, [form.packageName, order]);

  const styleHelpText = isGiftComplete
    ? "O Presente Completo inclui 1 estilo musical + videoclipe com fotos."
    : `Selecione até ${maxStyles} ${maxStyles === 1 ? "estilo" : "estilos"} ou deixe o sistema escolher.`;

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function toggleStyle(style: string) {
    setForm((current) => {
      const hasStyle = current.styles.includes(style);
      if (hasStyle) return { ...current, styles: current.styles.filter((item) => item !== style) };
      if (style === "Deixar o sistema escolher") return { ...current, styles: [style] };
      const withoutAuto = current.styles.filter((item) => item !== "Deixar o sistema escolher");
      return { ...current, styles: [...withoutAuto, style].slice(0, maxStyles) };
    });
  }

  function whatsappHref() {
    if (isPlaceholder(WHATSAPP_NUMBER)) return "#";
    const text = `Olá! Recebemos a história da sua homenagem do pedido ${form.orderCode}. Agora vamos iniciar a produção da sua música personalizada.`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.orderCode) {
      alert("Informe o código do pedido para enviar sua história.");
      return;
    }
    if (isGiftComplete && !form.photoAuthorization) {
      alert("Confirme a autorização de uso das fotos para continuar.");
      return;
    }

    try {
      setStatus("saving");
      const response = await fetch(`/api/orders/${encodeURIComponent(form.orderCode)}/story`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = (await response.json()) as { success?: boolean; error?: string };
      if (!response.ok || !data.success) throw new Error(data.error ?? "Erro ao salvar história.");
      setStatus("saved");
      setMessage("História recebida. Obrigado por enviar os detalhes da homenagem.");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Erro ao salvar história.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="glass-card rounded-[2rem] p-5 sm:p-8">
      {order && order.payment_status !== "pago" ? (
        <p className="mb-6 rounded-2xl border border-champagne/30 bg-champagne/10 p-4 text-sm leading-7 text-muted">
          Seu pagamento ainda pode estar em confirmação. Você pode contar sua história agora, mas a produção começa após
          a confirmação do pagamento.
        </p>
      ) : null}

      {message ? (
        <div className={`mb-6 rounded-2xl border p-4 text-sm leading-7 ${status === "error" ? "border-red-400/40 bg-red-500/10 text-red-100" : "border-champagne/30 bg-champagne/10 text-cream"}`}>
          {message}
          {status === "saved" ? (
            <div className="mt-4">
              <a href={whatsappHref()} className="ghost-button">
                Falar pelo WhatsApp
              </a>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        <TextField label="Código do pedido" value={form.orderCode} onChange={(value) => update("orderCode", value)} required />
        <TextField label="Nome de quem vai receber a música" value={form.recipientName} onChange={(value) => update("recipientName", value)} placeholder="Ex: Ana, João, minha mãe, meu esposo..." required />
        <TextField label="Nome de quem está presenteando" value={form.giverName} onChange={(value) => update("giverName", value)} placeholder="Ex: Francisco" required />
        <TextField label="WhatsApp para contato e entrega" value={form.whatsapp} onChange={(value) => update("whatsapp", value)} required />
        <TextField label="E-mail para entrega" value={form.email} type="email" onChange={(value) => update("email", value)} required />
        <SelectField label="Pacote comprado" value={form.packageName} onChange={(value) => update("packageName", value)} options={packages} disabled={Boolean(order)} />
        <SelectField label="Ocasião da homenagem" value={form.occasion} onChange={(value) => update("occasion", value)} options={occasions} />
      </div>

      <fieldset className="mt-6">
        <legend className="label">Estilos musicais escolhidos</legend>
        <p className="help mb-3">{styleHelpText}</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {musicStyles.map((style) => (
            <label key={style} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-champagne/20 bg-black/20 p-3 text-sm text-cream">
              <input
                type="checkbox"
                checked={form.styles.includes(style)}
                onChange={() => toggleStyle(style)}
                className="h-4 w-4 accent-[#D8B46A]"
              />
              {style}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-5">
        <TextArea
          label="Música, artista ou estilo de referência"
          help="Use apenas como inspiração de clima e emoção. Não copiamos letra, melodia ou arranjo de músicas existentes."
          value={form.reference}
          onChange={(value) => update("reference", value)}
          placeholder="Ex: gosto do clima da música..., quero algo estilo..., prefiro algo com piano emocionante..."
        />
        <TextArea
          label="História que deve virar música"
          help="Conte como a pessoa entrou na sua vida, momentos marcantes, lembranças, dificuldades vencidas, qualidades dela e o sentimento que você quer transmitir."
          value={form.story}
          onChange={(value) => update("story", value)}
          required
          rows={8}
        />
        <TextArea
          label="Frases, datas, apelidos ou palavras que precisam aparecer"
          value={form.mustInclude}
          onChange={(value) => update("mustInclude", value)}
          placeholder="Ex: meu amor, 12/08/2020, nossa promessa, minha princesa..."
        />
      </div>

      <div className="mt-6">
        <SelectField label="Tom desejado da música" value={form.tone} onChange={(value) => update("tone", value)} options={tones} />
      </div>

      {isGiftComplete ? (
        <section className="mt-8 rounded-[1.75rem] border border-champagne/30 bg-champagne/[0.07] p-5">
          <h2 className="font-display text-2xl text-cream">Detalhes do videoclipe com fotos</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <SelectField label="Como deseja enviar as fotos?" value={form.photoDelivery} onChange={(value) => update("photoDelivery", value)} options={videoOptions.photoDelivery} />
            <SelectField label="Quantidade aproximada de fotos" value={form.photoCount} onChange={(value) => update("photoCount", value)} options={videoOptions.photoCount} />
            <SelectField label="Ordem das fotos" value={form.photoOrder} onChange={(value) => update("photoOrder", value)} options={videoOptions.photoOrder} />
            <SelectField label="Formato desejado do vídeo" value={form.videoFormat} onChange={(value) => update("videoFormat", value)} options={videoOptions.videoFormat} />
            <SelectField label="Estilo visual do videoclipe" value={form.visualStyle} onChange={(value) => update("visualStyle", value)} options={videoOptions.visualStyle} />
          </div>
          <div className="mt-5">
            <TextArea
              label="Frases que podem aparecer no vídeo"
              value={form.videoPhrases}
              onChange={(value) => update("videoPhrases", value)}
              placeholder="Ex: Nossa história começou em..., você é muito especial para mim..., obrigado por tudo..."
            />
          </div>
          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-champagne/20 bg-black/20 p-4 text-sm leading-6 text-muted">
            <input
              type="checkbox"
              required={isGiftComplete}
              checked={form.photoAuthorization}
              onChange={(event) => update("photoAuthorization", event.target.checked)}
              className="mt-1 h-4 w-4 accent-[#D8B46A]"
            />
            Confirmo que tenho autorização para enviar as fotos e autorizo o uso exclusivo delas para a criação do
            videoclipe contratado.
          </label>
        </section>
      ) : null}

      <div className="mt-6">
        <TextArea label="Observações finais" value={form.notes} onChange={(value) => update("notes", value)} />
      </div>

      <div className="mt-6 grid gap-3">
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-champagne/20 bg-black/20 p-4 text-sm leading-6 text-muted">
          <input
            type="checkbox"
            required
            checked={form.noRevisionAccepted}
            onChange={(event) => update("noRevisionAccepted", event.target.checked)}
            className="mt-1 h-4 w-4 accent-[#D8B46A]"
          />
          Confirmo que revisei nomes, datas e informações enviadas. Entendo que os pacotes de lançamento não incluem
          revisão após a produção.
        </label>
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-champagne/20 bg-black/20 p-4 text-sm leading-6 text-muted">
          <input
            type="checkbox"
            required
            checked={form.originalityAccepted}
            onChange={(event) => update("originalityAccepted", event.target.checked)}
            className="mt-1 h-4 w-4 accent-[#D8B46A]"
          />
          Confirmo que a música será original e que qualquer referência enviada serve apenas como inspiração de clima e
          emoção.
        </label>
      </div>

      <button type="submit" disabled={status === "saving" || status === "loading"} className="gold-button mt-7 w-full disabled:cursor-wait disabled:opacity-70">
        {status === "saving" ? "Enviando história..." : "Enviar história da minha música"}
      </button>
    </form>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label>
      <span className="label">{label}</span>
      <input className="field" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} type={type} required={required} />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  disabled = false
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  disabled?: boolean;
}) {
  return (
    <label>
      <span className="label">{label}</span>
      <select className="field disabled:opacity-70" value={value} onChange={(event) => onChange(event.target.value)} disabled={disabled}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  placeholder,
  help,
  required = false,
  rows = 4
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  help?: string;
  required?: boolean;
  rows?: number;
}) {
  return (
    <label>
      <span className="label">{label}</span>
      {help ? <span className="mb-2 block text-sm leading-6 text-muted">{help}</span> : null}
      <textarea className="field min-h-32 resize-y" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} required={required} rows={rows} />
    </label>
  );
}
