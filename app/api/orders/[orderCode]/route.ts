import { NextRequest, NextResponse } from "next/server";
import { loadFullOrder } from "@/lib/supabase-server";

export async function GET(_request: NextRequest, context: { params: Promise<{ orderCode: string }> }) {
  try {
    const { orderCode } = await context.params;
    const order = await loadFullOrder(orderCode);
    if (!order) return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });

    return NextResponse.json({
      order: {
        order_code: order.order_code,
        package_name: order.package_name,
        package_price: order.package_price,
        payment_status: order.payment_status,
        production_status: order.production_status,
        styles_count: order.styles_count,
        has_video: order.has_video
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao buscar pedido.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
