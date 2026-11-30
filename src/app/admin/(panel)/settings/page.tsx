import SettingsForm from "@/components/admin/SettingsForm";
import { getSettings } from "@/lib/data";
import { supabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getSettings();
  return <SettingsForm initial={settings} demo={!supabaseConfigured()} />;
}
