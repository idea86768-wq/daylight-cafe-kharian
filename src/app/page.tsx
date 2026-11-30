import About from "@/components/About";
import Banners from "@/components/Banners";
import CartDrawer from "@/components/CartDrawer";
import Categories from "@/components/Categories";
import CheckoutModal from "@/components/CheckoutModal";
import Footer from "@/components/Footer";
import Mascot from "@/components/Mascot";
import MenuBook from "@/components/MenuBook";
import Offers from "@/components/Offers";
import ProductSheet from "@/components/ProductSheet";
import Products from "@/components/Products";
import { StoreProvider } from "@/components/StoreProvider";
import Toasts from "@/components/Toasts";
import TopBar from "@/components/TopBar";
import WhatsAppFab from "@/components/WhatsAppFab";
import { getStorefront } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getStorefront();
  const { settings } = data;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CafeOrCoffeeShop",
    name: settings.cafeName,
    slogan: settings.tagline,
    description:
      "Cafe and fast food restaurant in Kharian serving pizzas, burgers, shawarma, fries, pasta, desserts and coffee. Open daily until 3:30 AM.",
    image: "/food/interior.jpg",
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    telephone: `+92${settings.phone.replace(/^0/, "")}`,
    priceRange: settings.priceRange,
    servesCuisine: ["Pizza", "Burgers", "Fast Food", "Coffee"],
    address: {
      "@type": "PostalAddress",
      streetAddress: "Noor Plaza, Main GT Road, opposite NADRA Utern",
      addressLocality: "Kharian",
      addressRegion: "Punjab",
      postalCode: "50090",
      addressCountry: "PK",
    },
    sameAs: [settings.instagram, settings.facebook],
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "11:00",
      closes: "03:30",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: settings.rating,
      reviewCount: settings.reviewCount,
    },
    hasMenu: "#menu",
    acceptsReservations: false,
    paymentAccepted: "Cash, JazzCash, Easypaisa",
  };

  return (
    <StoreProvider data={data}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TopBar />
      <main>
        <Banners />
        <Categories />
        <Products />
        <MenuBook />
        <Offers />
        <About />
      </main>
      <Footer settings={settings} />
      <WhatsAppFab whatsapp={settings.whatsapp} />
      <Mascot />
      <CartDrawer />
      <CheckoutModal />
      <ProductSheet />
      <Toasts />
    </StoreProvider>
  );
}
