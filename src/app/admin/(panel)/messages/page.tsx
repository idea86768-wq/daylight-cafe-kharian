import MessagesClient, { type AdminMessageRow } from "@/components/admin/MessagesClient";
import { loadDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const doc = await loadDoc();
  const messages: AdminMessageRow[] = [...doc.messages]
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
    .slice(0, 200)
    .map((m) => ({
      id: m.id,
      name: m.name,
      phone: m.phone,
      message: m.message,
      read: m.read,
      createdAt: m.created_at,
    }));
  return <MessagesClient messages={messages} demo={false} />;
}
