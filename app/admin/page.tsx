import { AdminDashboard } from "@/components/AdminDashboard";
import { AdminLogin } from "@/components/AdminLogin";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { loadAdminOrders } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) return <AdminLogin />;

  try {
    const orders = await loadAdminOrders();
    return <AdminDashboard initialOrders={orders} />;
  } catch (error) {
    return (
      <main className="section-shell">
        <section className="glass-card rounded-[2rem] p-8">
          <p className="eyebrow">Admin</p>
          <h1 className="mt-3 font-display text-4xl text-cream">Configuração necessária</h1>
          <p className="mt-4 text-muted">
            Não foi possível carregar os pedidos. Verifique as variáveis do Supabase e as tabelas do banco.
          </p>
          <pre className="mt-5 overflow-auto rounded-2xl bg-black/30 p-4 text-sm text-muted">
            {error instanceof Error ? error.message : "Erro desconhecido"}
          </pre>
        </section>
      </main>
    );
  }
}
