import { NextRequest, NextResponse } from "next/server";
import { findOrderByCode, supabaseRequest } from "@/lib/supabase-server";

export async function POST(request: NextRequest, context: { params: Promise<{ orderCode: string }> }) {
  try {
    const { orderCode } = await context.params;
    const order = await findOrderByCode(orderCode);
    if (!order) return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });

    const data = await request.json();
    const now = new Date().toISOString();
    const briefingBody = {
      order_id: order.id,
      recipient_name: data.recipientName,
      giver_name: data.giverName,
      occasion: data.occasion,
      selected_styles: data.styles ?? [],
      reference_song: data.reference,
      desired_tone: data.tone,
      story: data.story,
      required_phrases: data.mustInclude,
      final_notes: data.notes,
      no_revision_accepted: Boolean(data.noRevisionAccepted),
      originality_accepted: Boolean(data.originalityAccepted),
      updated_at: now
    };

    const existingBriefing = await supabaseRequest<Array<{ id: string }>>("briefings", {
      query: `order_id=eq.${order.id}&limit=1`
    });
    if (existingBriefing[0]) {
      await supabaseRequest("briefings", {
        method: "PATCH",
        query: `id=eq.${existingBriefing[0].id}`,
        body: briefingBody
      });
    } else {
      await supabaseRequest("briefings", { method: "POST", body: briefingBody });
    }

    if (order.has_video) {
      const presentBody = {
        order_id: order.id,
        photo_send_method: data.photoDelivery,
        photo_count: data.photoCount,
        photo_order: data.photoOrder,
        video_format: data.videoFormat,
        video_visual_style: data.visualStyle,
        video_phrases: data.videoPhrases,
        photo_authorization: Boolean(data.photoAuthorization),
        updated_at: now
      };
      const existingPresent = await supabaseRequest<Array<{ id: string }>>("present_complete", {
        query: `order_id=eq.${order.id}&limit=1`
      });
      if (existingPresent[0]) {
        await supabaseRequest("present_complete", {
          method: "PATCH",
          query: `id=eq.${existingPresent[0].id}`,
          body: presentBody
        });
      } else {
        await supabaseRequest("present_complete", { method: "POST", body: presentBody });
      }
    }

    await supabaseRequest("orders", {
      method: "PATCH",
      query: `id=eq.${order.id}`,
      body: {
        customer_name: data.giverName,
        customer_whatsapp: data.whatsapp,
        customer_email: data.email,
        production_status: "História recebida",
        updated_at: now
      }
    });

    return NextResponse.json({ success: true, order_code: order.order_code });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao salvar história.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
