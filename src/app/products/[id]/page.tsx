import { getStorefront } from "@/lib/data";
import { StoreProvider } from "@/components/StoreProvider";
import ProductDetail from "@/components/ProductDetail";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getStorefront();
  return (
    <StoreProvider data={data}>
      <TopBar />
      <main>
        <ProductDetail productId={id} />
      </main>
      <Footer settings={data.settings} />
    </StoreProvider>
  );
}
