import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { findOrderByCode, supabaseRequest } from "@/lib/supabase-server";

export async function PATCH(request: NextRequest, context: { params: Promise<{ orderCode: string }> }) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  try {
    const { orderCode } = await context.params;
    const order = await findOrderByCode(orderCode);
    if (!order) return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
    const data = await request.json();
    const now = new Date().toISOString();

    if (data.production_status || data.payment_status) {
      await supabaseRequest("orders", {
        method: "PATCH",
        query: `id=eq.${order.id}`,
        body: {
          ...(data.production_status ? { production_status: data.production_status } : {}),
          ...(data.payment_status ? { payment_status: data.payment_status } : {}),
          updated_at: now
        }
      });
    }

    if (data.production) {
      const existing = await supabaseRequest<Array<{ id: string }>>("production", {
        query: `order_id=eq.${order.id}&limit=1`
      });
      const body = { order_id: order.id, ...data.production, updated_at: now };
      if (existing[0]) {
        await supabaseRequest("production", { method: "PATCH", query: `id=eq.${existing[0].id}`, body });
      } else {
        await supabaseRequest("production", { method: "POST", body });
      }
    }

    if (data.reaction_program) {
      const existing = await supabaseRequest<Array<{ id: string }>>("reaction_program", {
        query: `order_id=eq.${order.id}&limit=1`
      });
      const body = { order_id: order.id, ...data.reaction_program, updated_at: now };
      if (existing[0]) {
        await supabaseRequest("reaction_program", { method: "PATCH", query: `id=eq.${existing[0].id}`, body });
      } else {
        await supabaseRequest("reaction_program", { method: "POST", body });
      }
    }

    if (data.admin_notes) {
      const existing = await supabaseRequest<Array<{ id: string }>>("admin_notes", {
        query: `order_id=eq.${order.id}&limit=1`
      });
      const body = { order_id: order.id, ...data.admin_notes, updated_at: now };
      if (existing[0]) {
        await supabaseRequest("admin_notes", { method: "PATCH", query: `id=eq.${existing[0].id}`, body });
      } else {
        await supabaseRequest("admin_notes", { method: "POST", body });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao atualizar pedido.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
