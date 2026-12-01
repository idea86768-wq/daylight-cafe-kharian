import MessagesClient, { type AdminMessageRow } from "@/components/admin/MessagesClient";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  if (!supabaseConfigured()) {
    return <MessagesClient messages={[]} demo />;
  }

  const { data } = await getSb()
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  const messages: AdminMessageRow[] = ((data ?? []) as Record<string, unknown>[]).map((row) => ({
    id: String(row.id),
    name: String(row.name ?? ""),
    phone: String(row.phone ?? ""),
    message: String(row.message ?? ""),
    read: row.read === true,
    createdAt: String(row.created_at ?? new Date().toISOString()),
  }));

  return <MessagesClient messages={messages} demo={false} />;
}
