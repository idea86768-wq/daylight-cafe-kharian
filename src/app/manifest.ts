import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Daylight Cafe Kharian",
    short_name: "Daylight Cafe",
    description: "Good Food, Great Mood. Order pizzas, burgers, shawarma and coffee in Kharian.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbf6ec",
    theme_color: "#14532D",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon.svg", sizes: "192x192", type: "image/svg+xml" },
      { src: "/icon.svg", sizes: "512x512", type: "image/svg+xml" },
    ],
  };
}
