import { getStorefront } from "@/lib/data";
import { StoreProvider } from "@/components/StoreProvider";
import AllProducts from "@/components/AllProducts";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import CheckoutModal from "@/components/CheckoutModal";
import ProductSheet from "@/components/ProductSheet";
import Toasts from "@/components/Toasts";

export const dynamic = "force-dynamic";

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ table?: string }>;
}) {
  const sp = await searchParams;
  const table = sp?.table;
  const data = await getStorefront();
  return (
    <StoreProvider data={data}>
      <TopBar />
      <main>
        {table && (
          <div className="mx-auto mt-3 max-w-5xl px-3 sm:px-5">
            <div className="rounded-2xl bg-forest px-4 py-2.5 text-center font-display text-sm font-extrabold text-cream">
              🪑 Table {table} · Scan &amp; order from our menu
            </div>
          </div>
        )}
        <AllProducts title="Menu" />
      </main>
      <Footer settings={data.settings} />
      <CartDrawer />
      <CheckoutModal />
      <ProductSheet />
      <Toasts />
    </StoreProvider>
  );
}
