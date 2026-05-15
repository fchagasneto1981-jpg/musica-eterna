import { requiredEnv } from "./server-env";

type SupabaseOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  query?: string;
  prefer?: string;
};

export type OrderRecord = {
  id: string;
  order_code: string;
  customer_name: string | null;
  customer_whatsapp: string | null;
  customer_email: string | null;
  package_name: string;
  package_price: number;
  payment_status: string;
  production_status: string;
  styles_count: number;
  has_video: boolean;
  created_at: string;
  updated_at: string | null;
};

export type BriefingRecord = {
  id: string;
  order_id: string;
  recipient_name: string | null;
  giver_name: string | null;
  occasion: string | null;
  selected_styles: string[] | null;
  reference_song: string | null;
  desired_tone: string | null;
  story: string | null;
  required_phrases: string | null;
  final_notes: string | null;
  no_revision_accepted: boolean | null;
  originality_accepted: boolean | null;
  created_at: string;
  updated_at: string | null;
};

export type ProductionRecord = {
  id: string;
  order_id: string;
  song_title: string | null;
  final_lyrics: string | null;
  lyrics_status: string | null;
  final_song_link: string | null;
  cover_link: string | null;
  delivery_notes: string | null;
  delivered_at: string | null;
  created_at: string;
  updated_at: string | null;
};

export type PresentCompleteRecord = {
  id: string;
  order_id: string;
  photo_send_method: string | null;
  photo_count: string | null;
  photo_order: string | null;
  video_format: string | null;
  video_visual_style: string | null;
  video_phrases: string | null;
  photos_link: string | null;
  video_link: string | null;
  photo_authorization: boolean | null;
  created_at: string;
  updated_at: string | null;
};

export type ReactionProgramRecord = {
  id: string;
  order_id: string;
  invited: boolean | null;
  accepted: boolean | null;
  accepted_at: string | null;
  video_received: boolean | null;
  video_link: string | null;
  image_authorized: boolean | null;
  video_status: string | null;
  benefit_type: string | null;
  benefit_value: string | null;
  benefit_status: string | null;
  benefit_released_at: string | null;
  internal_notes: string | null;
  created_at: string;
  updated_at: string | null;
};

export type AdminNoteRecord = {
  id: string;
  order_id: string;
  priority: string | null;
  difficulty: string | null;
  notes: string | null;
  pending_items: string | null;
  created_at: string;
  updated_at: string | null;
};

export type FullOrder = OrderRecord & {
  briefing?: BriefingRecord | null;
  production?: ProductionRecord | null;
  present_complete?: PresentCompleteRecord | null;
  reaction_program?: ReactionProgramRecord | null;
  admin_notes?: AdminNoteRecord | null;
};

function supabaseConfig() {
  const url = requiredEnv("SUPABASE_URL").replace(/\/$/, "");
  const serviceRole = requiredEnv("SUPABASE_SERVICE_ROLE_KEY");
  return { url, serviceRole };
}

export async function supabaseRequest<T>(path: string, options: SupabaseOptions = {}): Promise<T> {
  const { url, serviceRole } = supabaseConfig();
  const query = options.query ? `?${options.query}` : "";
  const response = await fetch(`${url}/rest/v1/${path}${query}`, {
    method: options.method ?? "GET",
    headers: {
      apikey: serviceRole,
      Authorization: `Bearer ${serviceRole}`,
      "Content-Type": "application/json",
      Prefer: options.prefer ?? "return=representation"
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store"
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Supabase ${response.status}: ${message}`);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function findOrderByCode(orderCode: string) {
  const rows = await supabaseRequest<OrderRecord[]>("orders", {
    query: `order_code=eq.${encodeURIComponent(orderCode)}&limit=1`
  });
  return rows[0] ?? null;
}

export async function loadFullOrder(orderCode: string): Promise<FullOrder | null> {
  const order = await findOrderByCode(orderCode);
  if (!order) return null;
  const [briefings, productions, presentRows, reactionRows, noteRows] = await Promise.all([
    supabaseRequest<BriefingRecord[]>("briefings", { query: `order_id=eq.${order.id}&limit=1` }),
    supabaseRequest<ProductionRecord[]>("production", { query: `order_id=eq.${order.id}&limit=1` }),
    supabaseRequest<PresentCompleteRecord[]>("present_complete", { query: `order_id=eq.${order.id}&limit=1` }),
    supabaseRequest<ReactionProgramRecord[]>("reaction_program", { query: `order_id=eq.${order.id}&limit=1` }),
    supabaseRequest<AdminNoteRecord[]>("admin_notes", { query: `order_id=eq.${order.id}&limit=1` })
  ]);

  return {
    ...order,
    briefing: briefings[0] ?? null,
    production: productions[0] ?? null,
    present_complete: presentRows[0] ?? null,
    reaction_program: reactionRows[0] ?? null,
    admin_notes: noteRows[0] ?? null
  };
}

export async function loadAdminOrders(): Promise<FullOrder[]> {
  const orders = await supabaseRequest<OrderRecord[]>("orders", {
    query: "select=*&order=created_at.desc&limit=300"
  });
  if (orders.length === 0) return [];
  const ids = orders.map((order) => order.id).join(",");
  const query = `order_id=in.(${ids})`;
  const [briefings, productions, presentRows, reactionRows, noteRows] = await Promise.all([
    supabaseRequest<BriefingRecord[]>("briefings", { query }),
    supabaseRequest<ProductionRecord[]>("production", { query }),
    supabaseRequest<PresentCompleteRecord[]>("present_complete", { query }),
    supabaseRequest<ReactionProgramRecord[]>("reaction_program", { query }),
    supabaseRequest<AdminNoteRecord[]>("admin_notes", { query })
  ]);

  return orders.map((order) => ({
    ...order,
    briefing: briefings.find((item) => item.order_id === order.id) ?? null,
    production: productions.find((item) => item.order_id === order.id) ?? null,
    present_complete: presentRows.find((item) => item.order_id === order.id) ?? null,
    reaction_program: reactionRows.find((item) => item.order_id === order.id) ?? null,
    admin_notes: noteRows.find((item) => item.order_id === order.id) ?? null
  }));
}
