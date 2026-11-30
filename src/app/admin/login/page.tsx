import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { getAdmin } from "@/lib/auth";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const admin = await getAdmin();
  if (admin) redirect("/admin");

  let setupPossible = false;
  let database = false;

  if (supabaseConfigured()) {
    database = true;
    try {
      const { count } = await getSb().from("admins").select("id", { count: "exact", head: true });
      setupPossible = (count ?? 0) === 0 && Boolean(process.env.ADMIN_SETUP_KEY);
    } catch {
      setupPossible = false;
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_20%_10%,#1f5a2b,#0b3a1e_65%)] px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-5 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gold text-2xl shadow-[0_5px_0_#8a6232]">
            ☕
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-cream">Daylight Cafe Admin</h1>
          <p className="text-xs font-semibold text-cream/50">Sign in to manage your cafe</p>
        </div>
        <LoginForm setupPossible={setupPossible} database={database} />
        <p className="mt-4 text-center text-[0.65rem] font-semibold text-cream/40">
          <a href="/" className="underline">
            ← Back to the website
          </a>
        </p>
      </div>
    </main>
  );
}
