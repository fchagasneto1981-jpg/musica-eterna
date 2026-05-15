import { NextRequest, NextResponse } from "next/server";
import { createOrderCode } from "@/lib/order-code";
import { getPackage } from "@/lib/packages";
import { siteUrl } from "@/lib/server-env";
import { supabaseRequest } from "@/lib/supabase-server";

export async function POST(request: NextRequest) {
  try {
    const { packageId } = (await request.json()) as { packageId?: string };
    const selectedPackage = getPackage(packageId);
    if (!selectedPackage) {
      return NextResponse.json({ error: "Pacote inválido." }, { status: 400 });
    }

    const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!accessToken) {
      return NextResponse.json({ error: "MERCADOPAGO_ACCESS_TOKEN não configurado." }, { status: 500 });
    }

    const orderCode = createOrderCode();
    const [order] = await supabaseRequest<Array<{ id: string; order_code: string }>>("orders", {
      method: "POST",
      body: {
        order_code: orderCode,
        package_name: selectedPackage.name,
        package_price: selectedPackage.price,
        payment_status: "aguardando_pagamento",
        production_status: "Pedido iniciado",
        styles_count: selectedPackage.stylesCount,
        has_video: selectedPackage.hasVideo
      }
    });

    const baseUrl = siteUrl().replace(/\/$/, "");
    const preferenceResponse = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        items: [
          {
            title: `Música Eterna - ${selectedPackage.name}`,
            quantity: 1,
            currency_id: "BRL",
            unit_price: selectedPackage.price
          }
        ],
        external_reference: order.order_code,
        back_urls: {
          success: `${baseUrl}/obrigado?pedido=${order.order_code}&status=success`,
          failure: `${baseUrl}/pagamento-falhou?pedido=${order.order_code}`,
          pending: `${baseUrl}/pagamento-pendente?pedido=${order.order_code}`
        },
        auto_return: "approved",
        notification_url: `${baseUrl}/api/mercadopago/webhook`,
        metadata: {
          order_code: order.order_code,
          package_id: selectedPackage.id
        }
      })
    });

    if (!preferenceResponse.ok) {
      const message = await preferenceResponse.text();
      throw new Error(`Mercado Pago ${preferenceResponse.status}: ${message}`);
    }

    const preference = (await preferenceResponse.json()) as { init_point?: string; sandbox_init_point?: string };
    const initPoint = preference.init_point ?? preference.sandbox_init_point;
    if (!initPoint) throw new Error("Mercado Pago não retornou init_point.");

    return NextResponse.json({ init_point: initPoint, order_code: order.order_code });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao iniciar checkout.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
