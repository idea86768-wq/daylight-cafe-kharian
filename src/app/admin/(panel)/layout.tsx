import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { getAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return <AdminShell email={admin.email} name={admin.name}>{children}</AdminShell>;
}
