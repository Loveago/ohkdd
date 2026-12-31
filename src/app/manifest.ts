import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "okdata. — Ghana Data Dispatch",
    short_name: "okdata.",
    description:
      "Fast, reliable data bundle dispatch for MTN, Telecel, and AirtelTigo across Ghana.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#10100E",
    theme_color: "#C84B2A",
    categories: ["business", "finance", "utilities"],
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
    shortcuts: [
      {
        name: "Buy Data",
        short_name: "Buy",
        url: "/dashboard/buy-now",
        icons: [{ src: "/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Bulk Order",
        short_name: "Bulk",
        url: "/dashboard/send",
        icons: [{ src: "/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Orders",
        short_name: "Orders",
        url: "/dashboard/orders",
        icons: [{ src: "/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Wallet & Billing",
        short_name: "Wallet",
        url: "/dashboard/billing",
        icons: [{ src: "/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
