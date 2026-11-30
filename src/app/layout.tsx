import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Daylight Cafe Kharian – Good Food, Great Mood | Order Online",
  description:
    "Pizzas, burgers, shawarma, loaded fries, pasta and coffee in Kharian. Open daily till 3:30 AM · 4.8★ on Google · Delivery, pickup and dine-in. Order online from Daylight Cafe.",
  keywords: [
    "Daylight Cafe Kharian",
    "cafe Kharian",
    "pizza Kharian",
    "burgers Kharian",
    "food delivery Kharian",
    "late night cafe Kharian",
    "best cafe GT Road Kharian",
  ],
  applicationName: "Daylight Cafe Kharian",
  authors: [{ name: "Daylight Cafe Kharian" }],
  openGraph: {
    type: "website",
    locale: "en_PK",
    url: siteUrl,
    siteName: "Daylight Cafe Kharian",
    title: "Daylight Cafe Kharian – Good Food, Great Mood",
    description:
      "Hot pizzas, juicy burgers and late-night coffee in Kharian. Open daily till 3:30 AM.",
    images: [{ url: "/food/interior.jpg", width: 1392, height: 752, alt: "Inside Daylight Cafe Kharian" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Daylight Cafe Kharian – Good Food, Great Mood",
    description: "Pizzas, burgers, shawarma & coffee in Kharian. Open till 3:30 AM.",
    images: ["/food/interior.jpg"],
  },
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#14532D",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Nunito:wght@400;600;700;800&display=swap"
        />
        <link rel="preload" as="image" href="/mascot/pose-thumbsup.webp" />
      </head>
      <body>{children}</body>
    </html>
  );
}
