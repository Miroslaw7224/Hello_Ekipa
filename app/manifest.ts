import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ekipa Hello",
    short_name: "Ekipa Hello",
    start_url: "/",
    display: "standalone",
    orientation: "landscape",
    background_color: "#0b1530",
    theme_color: "#0b1530",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
