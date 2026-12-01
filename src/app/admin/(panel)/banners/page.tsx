import BannersClient, { type AdminBannerRow } from "@/components/admin/BannersClient";
import { loadDoc } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminBannersPage() {
  const doc = await loadDoc();
  const banners: AdminBannerRow[] = [...doc.banners].sort((a, b) => a.sortOrder - b.sortOrder).map((b) => ({
    id: b.id,
    title: b.title,
    subtitle: b.subtitle,
    image: b.image,
    buttonText: b.buttonText,
    buttonLink: b.buttonLink,
    active: b.active,
    sortOrder: b.sortOrder,
  }));
  return <BannersClient banners={banners} demo={false} />;
}
