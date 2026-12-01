import TablesClient from "@/components/admin/TablesClient";
import { loadDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminTablesPage() {
  const doc = await loadDoc();
  const tables = [...(doc.tables ?? [])].sort((a, b) => a.number - b.number).map((t) => ({
    id: t.id,
    number: t.number,
    createdAt: t.created_at,
  }));
  return <TablesClient tables={tables} />;
}
