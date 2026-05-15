import { NextRequest, NextResponse } from "next/server";
import { supabaseRequest } from "@/lib/supabase-server";

function mapPaymentStatus(status?: string) {
  if (status === "approved") return "pago";
  if (status === "pending" || status === "in_process" || status === "authorized") return "pendente";
  if (status === "cancelled") return "cancelado";
  if (status === "rejected" || status === "refunded" || status === "charged_back") return "falhou";
  return "pendente";
}

export async function POST(request: NextRequest) {
  try {
    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!accessToken) return NextResponse.json({ error: "Mercado Pago não configurado." }, { status: 500 });

    const url = new URL(request.url);
    const body = await request.json().catch(() => ({}));
    const type = body.type ?? body.topic ?? url.searchParams.get("type") ?? url.searchParams.get("topic");
    const paymentId = body.data?.id ?? body.id ?? url.searchParams.get("data.id") ?? url.searchParams.get("id");

    if (type !== "payment" || !paymentId) {
      return NextResponse.json({ received: true });
    }

    const paymentResponse = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store"
    });

    if (!paymentResponse.ok) {
      const message = await paymentResponse.text();
      throw new Error(`Mercado Pago payment ${paymentResponse.status}: ${message}`);
    }

    const payment = (await paymentResponse.json()) as {
      status?: string;
      external_reference?: string;
      metadata?: { order_code?: string };
    };
    const orderCode = payment.external_reference ?? payment.metadata?.order_code;
    if (!orderCode) return NextResponse.json({ received: true, warning: "Sem external_reference." });

    await supabaseRequest("orders", {
      method: "PATCH",
      query: `order_code=eq.${encodeURIComponent(orderCode)}`,
      body: {
        payment_status: mapPaymentStatus(payment.status),
        updated_at: new Date().toISOString()
      }
    });

    return NextResponse.json({ received: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro no webhook.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
