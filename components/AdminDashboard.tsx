"use client";

import { useMemo, useState } from "react";
import type { FullOrder } from "@/lib/supabase-server";
import { ADMIN_FILTERS, PRODUCTION_STATUSES, paymentLabel } from "@/lib/statuses";
import { WHATSAPP_NUMBER, isPlaceholder } from "@/lib/constants";

type Props = {
  initialOrders: FullOrder[];
};

function money(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function isToday(date: string) {
  return new Date(date).toDateString() === new Date().toDateString();
}

function isThisWeek(date: string) {
  const item = new Date(date).getTime();
  const now = Date.now();
  return now - item <= 7 * 24 * 60 * 60 * 1000;
}

function styles(order: FullOrder) {
  return order.briefing?.selected_styles?.join(", ") || "Não informado";
}

function customerName(order: FullOrder) {
  return order.customer_name || order.briefing?.giver_name || "Não informado";
}

function recipientName(order: FullOrder) {
  return order.briefing?.recipient_name || "Não informado";
}

function whatsappLink(order: FullOrder, message: string) {
  const phone = order.customer_whatsapp?.replace(/\D/g, "") || WHATSAPP_NUMBER;
  if (!phone || isPlaceholder(phone)) return "#";
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function gptPrompt(order: FullOrder) {
  return `Crie uma letra de música profissional, emocional e personalizada em português para ser produzida em ferramenta de geração musical.

A música deve ser original, cantável, emocionante e feita com base na história abaixo.

Não copie letra, melodia, estrutura, artista ou música existente. A música de referência, se houver, deve servir apenas para entender clima, sentimento e direção artística.

DADOS DO PEDIDO:
Código do pedido: ${order.order_code}
Pacote: ${order.package_name}
Valor: ${money(order.package_price)}
Nome de quem vai receber a música: ${recipientName(order)}
Nome de quem está presenteando: ${customerName(order)}
Ocasião: ${order.briefing?.occasion || "Não informado"}
Estilo musical desejado: ${styles(order)}
Música/artista de referência: ${order.briefing?.reference_song || "Não informado"}
Tom desejado: ${order.briefing?.desired_tone || "Não informado"}

HISTÓRIA:
${order.briefing?.story || "Não informado"}

FRASES, DATAS, APELIDOS OU PALAVRAS QUE DEVEM APARECER:
${order.briefing?.required_phrases || "Não informado"}

OBSERVAÇÕES:
${order.briefing?.final_notes || "Não informado"}

ESTRUTURA DESEJADA:
- Título da música
- Verso 1
- Pré-refrão
- Refrão forte e marcante
- Verso 2
- Ponte
- Refrão final

REGRAS:
- Criar uma letra original em português.
- Não copiar músicas existentes.
- Não copiar letra, melodia, estrutura, artista ou arranjo de referência.
- Usar os nomes e detalhes pessoais com naturalidade.
- Fazer uma letra emocional, cantável e bem estruturada.
- O refrão deve ser simples, forte, memorável e fácil de cantar.
- Evitar frases genéricas demais.
- Não mencionar IA.
- Não mencionar que foi encomendada.
- A letra deve parecer feita por uma pessoa sensível, com carinho e intenção.
- Entregar apenas a letra final com título e estrutura.`;
}

function simplePrompt(order: FullOrder) {
  return `Código do pedido: ${order.order_code}
Nome do cliente: ${customerName(order)}
Nome do homenageado: ${recipientName(order)}
Pacote: ${order.package_name}
Estilos: ${styles(order)}
História: ${order.briefing?.story || "Não informado"}
Frases importantes: ${order.briefing?.required_phrases || "Não informado"}
Observações: ${order.briefing?.final_notes || "Não informado"}`;
}

function musicToolPrompt(order: FullOrder, style: string, lyrics: string) {
  return `Crie uma faixa musical original em português baseada na letra abaixo.

Estilo musical: ${style}
Clima: ${order.briefing?.desired_tone || "emocional"}
Interpretação: emocional, humana e expressiva.
Produção: profissional, limpa e envolvente.
O refrão deve ser marcante e fácil de lembrar.
Não copiar nenhuma música, melodia, artista, letra, arranjo ou obra existente.

Letra:
${lyrics}`;
}

export function AdminDashboard({ initialOrders }: Props) {
  const [orders, setOrders] = useState(initialOrders);
  const [selected, setSelected] = useState<FullOrder | null>(initialOrders[0] ?? null);
  const [filter, setFilter] = useState("Todos");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState("");
  const [lyrics, setLyrics] = useState(selected?.production?.final_lyrics ?? "");
  const [activeTab, setActiveTab] = useState("Resumo");

  const summary = useMemo(() => {
    const today = orders.filter((order) => isToday(order.created_at));
    const week = orders.filter((order) => isThisWeek(order.created_at));
    return {
      today: today.length,
      week: week.length,
      revenue: orders.filter((order) => order.payment_status === "pago").reduce((sum, order) => sum + Number(order.package_price), 0),
      waiting: orders.filter((order) => order.payment_status === "aguardando_pagamento").length,
      paid: orders.filter((order) => order.payment_status === "pago").length,
      story: orders.filter((order) => order.production_status === "História recebida").length,
      production: orders.filter((order) => ["Criar letra", "Letra criada", "Gerar música", "Música gerada", "Revisar internamente"].includes(order.production_status)).length,
      ready: orders.filter((order) => order.production_status === "Pronto para entrega").length,
      delivered: orders.filter((order) => order.production_status === "Entregue").length,
      reactionAccepted: orders.filter((order) => order.reaction_program?.accepted).length,
      videos: orders.filter((order) => order.reaction_program?.video_received).length
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const haystack = [
        order.order_code,
        customerName(order),
        order.customer_whatsapp,
        order.customer_email,
        recipientName(order),
        order.briefing?.occasion
      ].join(" ").toLowerCase();
      if (query && !haystack.includes(query.toLowerCase())) return false;
      if (filter === "Todos") return true;
      if (filter === "Hoje") return isToday(order.created_at);
      if (filter === "Esta semana") return isThisWeek(order.created_at);
      if (filter === "Aguardando pagamento") return order.payment_status === "aguardando_pagamento";
      if (filter === "Pago") return order.payment_status === "pago";
      if (filter === "Benefício pendente") return order.reaction_program?.benefit_status === "pendente";
      if (filter === "Vídeo recebido") return Boolean(order.reaction_program?.video_received);
      if (filter === "Cancelado") return order.production_status === "Cancelado" || order.payment_status === "cancelado";
      return order.production_status === filter;
    });
  }, [filter, orders, query]);

  async function copy(text: string, label = "Copiado!") {
    await navigator.clipboard.writeText(text);
    setCopied(label);
    window.setTimeout(() => setCopied(""), 1800);
  }

  async function updateOrder(orderCode: string, payload: Record<string, unknown>) {
    const response = await fetch(`/api/admin/orders/${orderCode}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      alert("Não foi possível atualizar o pedido.");
      return;
    }
    window.location.reload();
  }

  function selectOrder(order: FullOrder) {
    setSelected(order);
    setLyrics(order.production?.final_lyrics ?? "");
    setActiveTab("Resumo");
  }

  return (
    <main className="section-shell max-w-none">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Painel administrativo</p>
          <h1 className="mt-3 font-display text-4xl text-cream">Pedidos Música Eterna</h1>
        </div>
        {copied ? <span className="rounded-full bg-champagne px-4 py-2 text-sm font-bold text-night">{copied}</span> : null}
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Metric label="Pedidos hoje" value={summary.today} />
        <Metric label="Pedidos da semana" value={summary.week} />
        <Metric label="Receita estimada" value={money(summary.revenue)} />
        <Metric label="Aguardando pagamento" value={summary.waiting} />
        <Metric label="Pagos" value={summary.paid} />
        <Metric label="História recebida" value={summary.story} />
        <Metric label="Em produção" value={summary.production} />
        <Metric label="Prontos para entrega" value={summary.ready} />
        <Metric label="Entregues" value={summary.delivered} />
        <Metric label="Aceitaram Histórias Reais" value={summary.reactionAccepted} />
        <Metric label="Vídeos recebidos" value={summary.videos} />
      </section>

      <section className="mt-8 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="glass-card overflow-hidden rounded-[2rem]">
          <div className="grid gap-3 border-b border-champagne/15 p-4 md:grid-cols-[220px_1fr]">
            <select className="field" value={filter} onChange={(event) => setFilter(event.target.value)}>
              {ADMIN_FILTERS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <input
              className="field"
              placeholder="Buscar por código, cliente, WhatsApp, e-mail, homenageado ou ocasião"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="max-h-[720px] overflow-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead className="sticky top-0 bg-[#10091a] text-champagne">
                <tr>
                  {["Código", "Data", "Cliente", "WhatsApp", "Pacote", "Valor", "Pagamento", "Produção", "Estilos", "Ocasião", "Histórias Reais", "Vídeo", "Ações"].map((head) => (
                    <th key={head} className="px-4 py-3 font-semibold">{head}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="border-t border-white/10 align-top text-muted">
                    <td className="px-4 py-3 font-bold text-cream">{order.order_code}</td>
                    <td className="px-4 py-3">{new Date(order.created_at).toLocaleDateString("pt-BR")}</td>
                    <td className="px-4 py-3">{customerName(order)}</td>
                    <td className="px-4 py-3">{order.customer_whatsapp || "-"}</td>
                    <td className="px-4 py-3">{order.package_name}</td>
                    <td className="px-4 py-3">{money(order.package_price)}</td>
                    <td className="px-4 py-3">{paymentLabel(order.payment_status)}</td>
                    <td className="px-4 py-3">{order.production_status}</td>
                    <td className="px-4 py-3">{order.styles_count}</td>
                    <td className="px-4 py-3">{order.briefing?.occasion || "-"}</td>
                    <td className="px-4 py-3">{order.reaction_program?.accepted ? "Sim" : "Não"}</td>
                    <td className="px-4 py-3">{order.reaction_program?.video_received ? "Sim" : "Não"}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button className="ghost-button min-h-10 px-3 py-2" onClick={() => selectOrder(order)}>Ver detalhes</button>
                        <a className="ghost-button min-h-10 px-3 py-2" href={whatsappLink(order, `Olá! Aqui é da Música Eterna sobre o pedido ${order.order_code}.`)} target="_blank">WhatsApp</a>
                        <button className="ghost-button min-h-10 px-3 py-2" onClick={() => copy(gptPrompt(order))}>Copiar para GPT</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {selected ? (
          <aside className="glass-card rounded-[2rem] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="eyebrow">Detalhe do pedido</p>
                <h2 className="mt-2 font-display text-3xl text-cream">{selected.order_code}</h2>
              </div>
              <select
                className="field max-w-xs"
                value={selected.production_status}
                onChange={(event) => updateOrder(selected.order_code, { production_status: event.target.value })}
              >
                {PRODUCTION_STATUSES.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {["Resumo", "História da homenagem", "Produção", "Entrega", "Presente Completo", "Histórias Reais", "Observações internas"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-full border px-3 py-2 text-xs font-bold ${activeTab === tab ? "border-champagne bg-champagne text-night" : "border-champagne/20 text-muted"}`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="mt-6 text-sm leading-7 text-muted">
              {activeTab === "Resumo" ? (
                <InfoGrid
                  items={[
                    ["Código", selected.order_code],
                    ["Cliente", customerName(selected)],
                    ["WhatsApp", selected.customer_whatsapp || "-"],
                    ["E-mail", selected.customer_email || "-"],
                    ["Pacote", selected.package_name],
                    ["Valor", money(selected.package_price)],
                    ["Pagamento", paymentLabel(selected.payment_status)],
                    ["Produção", selected.production_status],
                    ["Homenageado", recipientName(selected)],
                    ["Ocasião", selected.briefing?.occasion || "-"],
                    ["Estilos", styles(selected)]
                  ]}
                />
              ) : null}

              {activeTab === "História da homenagem" ? (
                <div className="space-y-4">
                  <InfoGrid
                    items={[
                      ["Quem recebe", recipientName(selected)],
                      ["Quem presenteia", customerName(selected)],
                      ["Ocasião", selected.briefing?.occasion || "-"],
                      ["Estilos", styles(selected)],
                      ["Referência", selected.briefing?.reference_song || "-"],
                      ["Tom", selected.briefing?.desired_tone || "-"],
                      ["Aceite sem revisão", selected.briefing?.no_revision_accepted ? "Sim" : "Não"],
                      ["Aceite originalidade", selected.briefing?.originality_accepted ? "Sim" : "Não"]
                    ]}
                  />
                  <TextBlock title="História completa" text={selected.briefing?.story} />
                  <TextBlock title="Frases, datas e apelidos" text={selected.briefing?.required_phrases} />
                  <TextBlock title="Observações finais" text={selected.briefing?.final_notes} />
                  <button className="gold-button" onClick={() => copy(simplePrompt(selected), "Dados copiados!")}>Copiar história simples</button>
                </div>
              ) : null}

              {activeTab === "Produção" ? (
                <div className="space-y-4">
                  <label>
                    <span className="label">Letra final</span>
                    <textarea className="field min-h-72" value={lyrics} onChange={(event) => setLyrics(event.target.value)} />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button className="gold-button" onClick={() => updateOrder(selected.order_code, { production: { final_lyrics: lyrics, lyrics_status: "salva" } })}>Salvar letra</button>
                    <button className="ghost-button" onClick={() => copy(lyrics || "", "Letra copiada!")}>Copiar letra</button>
                    <button className="ghost-button" onClick={() => copy(gptPrompt(selected))}>Copiar para GPT</button>
                    <button className="ghost-button" onClick={() => updateOrder(selected.order_code, { production_status: "Letra criada" })}>Marcar letra criada</button>
                    <button className="ghost-button" onClick={() => updateOrder(selected.order_code, { production_status: "Música gerada" })}>Marcar música gerada</button>
                    <button className="ghost-button" onClick={() => updateOrder(selected.order_code, { production_status: "Pronto para entrega" })}>Pronto para entrega</button>
                  </div>
                  <div className="grid gap-2">
                    {(selected.briefing?.selected_styles?.length ? selected.briefing.selected_styles : ["Estilo escolhido"]).map((style) => (
                      <button
                        key={style}
                        className="ghost-button justify-start"
                        onClick={() => {
                          if (!lyrics.trim()) {
                            alert("Cole ou salve a letra final antes de copiar o texto para a ferramenta de música.");
                            return;
                          }
                          copy(musicToolPrompt(selected, style, lyrics), `Prompt ${style} copiado!`);
                        }}
                      >
                        Copiar prompt — {style}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {activeTab === "Entrega" ? (
                <div className="space-y-3">
                  {[
                    `Olá, ${customerName(selected)}! Recebemos a história da sua homenagem do pedido ${selected.order_code}. Agora vamos iniciar a produção da sua música personalizada.`,
                    `Olá, ${customerName(selected)}! Passando para avisar que sua música personalizada do pedido ${selected.order_code} já está em produção.`,
                    selected.has_video
                      ? `Olá, ${customerName(selected)}! Seu Presente Completo do pedido ${selected.order_code} ficou pronto.\n\nPreparei a música personalizada e o videoclipe com fotos conforme as informações enviadas.\n\nSegue o material para você usar na homenagem.\n\nMuito obrigado por confiar na Música Eterna.`
                      : `Olá, ${customerName(selected)}! Sua música personalizada do pedido ${selected.order_code} ficou pronta.\n\nPreparei com carinho com base nas informações que você enviou.\n\nSegue o arquivo para você conferir e enviar para a pessoa homenageada.\n\nMuito obrigado por confiar na Música Eterna.`
                  ].map((text, index) => (
                    <button key={index} className="ghost-button w-full justify-start whitespace-normal text-left" onClick={() => copy(text)}>
                      Copiar mensagem {index + 1}
                    </button>
                  ))}
                  <button className="gold-button" onClick={() => updateOrder(selected.order_code, { production_status: "Entregue", production: { delivered_at: new Date().toISOString() } })}>Marcar como entregue</button>
                </div>
              ) : null}

              {activeTab === "Presente Completo" ? (
                selected.has_video ? (
                  <InfoGrid
                    items={[
                      ["Envio das fotos", selected.present_complete?.photo_send_method || "-"],
                      ["Quantidade", selected.present_complete?.photo_count || "-"],
                      ["Ordem", selected.present_complete?.photo_order || "-"],
                      ["Formato", selected.present_complete?.video_format || "-"],
                      ["Estilo visual", selected.present_complete?.video_visual_style || "-"],
                      ["Frases no vídeo", selected.present_complete?.video_phrases || "-"],
                      ["Autorização", selected.present_complete?.photo_authorization ? "Sim" : "Não"]
                    ]}
                  />
                ) : (
                  <p>Este pedido não é Presente Completo.</p>
                )
              ) : null}

              {activeTab === "Histórias Reais" ? (
                <div className="space-y-4">
                  <TextBlock
                    title="Texto do programa"
                    text="Em alguns pedidos de lançamento, o cliente pode ser convidado a gravar a reação da pessoa homenageada recebendo a música. Caso envie o vídeo, autorize o uso da imagem e o material seja aprovado, poderá receber o benefício promocional combinado."
                  />
                  <button className="ghost-button" onClick={() => copy(`Oi, ${customerName(selected)}! Aqui é da Música Eterna sobre o pedido ${selected.order_code}.\n\nEstamos montando nossos primeiros exemplos reais de reação.\n\nSe você for entregar a música como surpresa, gostaríamos de te convidar para gravar a reação da pessoa homenageada.\n\nCaso você envie o vídeo, autorize o uso da imagem e o material seja aprovado para divulgação, você poderá receber o benefício promocional combinado.\n\nA participação é opcional. Sua música será produzida normalmente mesmo se você não participar.`)}>
                    Copiar convite
                  </button>
                  <button className="ghost-button" onClick={() => copy(`Quando for enviar o vídeo, envie pelo WhatsApp informando seu código de pedido: ${selected.order_code}.\n\nSe possível, grave com boa iluminação e som audível.`)}>
                    Copiar orientação de envio
                  </button>
                  <button className="ghost-button" onClick={() => copy("Autorizo a Música Eterna a usar o vídeo enviado, incluindo imagem, voz e conteúdo gravado, em redes sociais, site, anúncios e materiais de divulgação. Declaro que tenho autorização das pessoas que aparecem no vídeo.")}>
                    Copiar termo curto
                  </button>
                </div>
              ) : null}

              {activeTab === "Observações internas" ? (
                <TextBlock title="Observações" text={selected.admin_notes?.notes || "Sem observações internas."} />
              ) : null}
            </div>
          </aside>
        ) : null}
      </section>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="glass-card rounded-3xl p-4">
      <p className="text-xs uppercase tracking-[0.18em] text-muted">{label}</p>
      <strong className="mt-2 block text-2xl text-cream">{value}</strong>
    </div>
  );
}

function InfoGrid({ items }: { items: Array<[string, string]> }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {items.map(([label, value]) => (
        <div key={label} className="rounded-2xl border border-white/10 bg-black/20 p-3">
          <dt className="text-xs uppercase tracking-[0.14em] text-champagne">{label}</dt>
          <dd className="mt-1 text-cream">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function TextBlock({ title, text }: { title: string; text?: string | null }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
      <h3 className="font-display text-xl text-cream">{title}</h3>
      <p className="mt-3 whitespace-pre-wrap text-muted">{text || "Não informado"}</p>
    </div>
  );
}
