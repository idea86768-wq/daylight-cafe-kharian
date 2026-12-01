import SettingsForm from "@/components/admin/SettingsForm";
import { loadDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const doc = await loadDoc();
  return <SettingsForm initial={doc.settings} demo={false} />;
}
