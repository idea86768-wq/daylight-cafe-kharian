import BannersClient, { type AdminBannerRow } from "@/components/admin/BannersClient";
import { getSb, supabaseConfigured } from "@/lib/supabase/server";
import { SEED_BANNERS } from "@/lib/seed";

export const dynamic = "force-dynamic";

export default async function AdminBannersPage() {
  if (!supabaseConfigured()) {
    const banners: AdminBannerRow[] = SEED_BANNERS.map((banner, index) => ({
      id: `banner-${index}`,
      ...banner,
      active: true,
      sortOrder: index,
    }));
    return <BannersClient banners={banners} demo />;
  }

  const { data } = await getSb().from("banners").select("*").order("sort_order");

  const banners: AdminBannerRow[] = ((data ?? []) as Record<string, unknown>[]).map((row) => ({
    id: String(row.id),
    title: String(row.title ?? ""),
    subtitle: String(row.subtitle ?? ""),
    image: String(row.image ?? ""),
    buttonText: String(row.button_text ?? "Order Now"),
    buttonLink: String(row.button_link ?? "#menu"),
    active: row.active !== false,
    sortOrder: Number(row.sort_order ?? 0),
  }));

  return <BannersClient banners={banners} demo={false} />;
}
