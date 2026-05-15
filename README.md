# Música Eterna

Landing page e fluxo operacional para vender músicas personalizadas sob encomenda.

## Como rodar local

```bash
npm install
npm run build
npm run dev
```

Abra:

```txt
http://localhost:3000
```

## Variáveis de ambiente

Crie um arquivo `.env.local` com base em `.env.example`:

```env
MERCADOPAGO_ACCESS_TOKEN=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ADMIN_PASSWORD=
```

Regras importantes:

- `MERCADOPAGO_ACCESS_TOKEN` fica somente no server-side.
- `SUPABASE_SERVICE_ROLE_KEY` fica somente no server-side.
- O site não coleta cartão. O pagamento acontece no Mercado Pago Checkout Pro.
- Clientes não têm login nesta fase.
- `/admin` é protegido com `ADMIN_PASSWORD`.

## Fluxo

1. Cliente escolhe um pacote.
2. O site cria um pedido no Supabase.
3. O site cria uma preferência no Mercado Pago.
4. Cliente paga no Mercado Pago.
5. Mercado Pago retorna para `/obrigado?pedido=CODIGO`.
6. Cliente clica em “Contar minha história agora”.
7. Cliente envia a história da homenagem em `/briefing?pedido=CODIGO`.
8. O pedido aparece em `/admin`.

## Mercado Pago

No painel do Mercado Pago, use o access token da sua conta em:

```env
MERCADOPAGO_ACCESS_TOKEN=
```

Em produção, configure:

```env
NEXT_PUBLIC_SITE_URL=https://seu-dominio.vercel.app
```

O webhook preparado é:

```txt
https://seu-dominio.vercel.app/api/mercadopago/webhook
```

## Supabase

Use `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` no ambiente da Vercel. A service role não deve ser exposta no frontend.

SQL inicial sugerido:

```sql
create extension if not exists "pgcrypto";

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique not null,
  customer_name text,
  customer_whatsapp text,
  customer_email text,
  package_name text not null,
  package_price numeric(10,2) not null,
  payment_status text not null default 'aguardando_pagamento',
  production_status text not null default 'Pedido iniciado',
  styles_count integer not null default 1,
  has_video boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create table if not exists briefings (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  recipient_name text,
  giver_name text,
  occasion text,
  selected_styles text[],
  reference_song text,
  desired_tone text,
  story text,
  required_phrases text,
  final_notes text,
  no_revision_accepted boolean,
  originality_accepted boolean,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create unique index if not exists briefings_order_id_key on briefings(order_id);

create table if not exists production (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  song_title text,
  final_lyrics text,
  lyrics_status text,
  final_song_link text,
  cover_link text,
  delivery_notes text,
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create unique index if not exists production_order_id_key on production(order_id);

create table if not exists present_complete (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  photo_send_method text,
  photo_count text,
  photo_order text,
  video_format text,
  video_visual_style text,
  video_phrases text,
  photos_link text,
  video_link text,
  photo_authorization boolean,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create unique index if not exists present_complete_order_id_key on present_complete(order_id);

create table if not exists reaction_program (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  invited boolean default false,
  accepted boolean default false,
  accepted_at timestamptz,
  video_received boolean default false,
  video_link text,
  image_authorized boolean default false,
  video_status text,
  benefit_type text,
  benefit_value text,
  benefit_status text,
  benefit_released_at timestamptz,
  internal_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create unique index if not exists reaction_program_order_id_key on reaction_program(order_id);

create table if not exists admin_notes (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  priority text,
  difficulty text,
  notes text,
  pending_items text,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create unique index if not exists admin_notes_order_id_key on admin_notes(order_id);
```

## Admin

Acesse:

```txt
/admin
```

Use a senha definida em:

```env
ADMIN_PASSWORD=
```

O painel permite:

- ver pedidos e status;
- filtrar e buscar;
- abrir WhatsApp com código do pedido;
- copiar texto para GPT;
- copiar dados simples da história;
- salvar letra final;
- copiar prompts para ferramenta de música;
- alterar status de produção;
- marcar como entregue.

## Deploy na Vercel

1. Suba o projeto para um repositório.
2. Importe na Vercel.
3. Configure as variáveis de ambiente.
4. Faça o deploy.
5. Use a URL final em `NEXT_PUBLIC_SITE_URL`.
6. Confirme que o webhook está em HTTPS.

Antes de publicar:

```bash
npm run build
```
