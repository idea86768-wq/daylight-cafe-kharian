import { getStorefront } from "@/lib/data";
import { StoreProvider } from "@/components/StoreProvider";
import AllProducts from "@/components/AllProducts";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const data = await getStorefront();
  return (
    <StoreProvider data={data}>
      <TopBar />
      <main>
        <AllProducts />
      </main>
      <Footer settings={data.settings} />
    </StoreProvider>
  );
}
