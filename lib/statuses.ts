export const PRODUCTION_STATUSES = [
  "Pedido iniciado",
  "Aguardando pagamento",
  "Pago",
  "História recebida",
  "Criar letra",
  "Letra criada",
  "Gerar música",
  "Música gerada",
  "Revisar internamente",
  "Pronto para entrega",
  "Entregue",
  "Aguardando fotos",
  "Aguardando vídeo de reação",
  "Vídeo recebido",
  "Vídeo aprovado",
  "Benefício liberado",
  "Cancelado"
] as const;

export const PAYMENT_STATUSES = ["aguardando_pagamento", "pago", "pendente", "falhou", "cancelado"] as const;

export const ADMIN_FILTERS = [
  "Todos",
  "Hoje",
  "Esta semana",
  "Aguardando pagamento",
  "Pago",
  "História recebida",
  "Criar letra",
  "Letra criada",
  "Gerar música",
  "Música gerada",
  "Revisar internamente",
  "Pronto para entrega",
  "Entregue",
  "Aguardando fotos",
  "Vídeo recebido",
  "Benefício pendente",
  "Cancelado"
] as const;

export function normalizeProductionStatus(status: string) {
  return PRODUCTION_STATUSES.find((item) => item === status) ?? "Pedido iniciado";
}

export function paymentLabel(status?: string | null) {
  const labels: Record<string, string> = {
    aguardando_pagamento: "Aguardando pagamento",
    pago: "Pago",
    pendente: "Pendente",
    falhou: "Falhou",
    cancelado: "Cancelado"
  };

  return labels[status ?? ""] ?? "Aguardando pagamento";
}
