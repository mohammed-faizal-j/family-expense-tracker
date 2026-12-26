import type { MetadataRoute } from "next";

/**
 * Web app manifest — served at /manifest.webmanifest and linked automatically
 * from the root layout. Together with /sw.js and the icons in public/icons,
 * this is what makes Expense Tracker installable as a standalone app.
 */
export default function manifest(): MetadataRoute.Manifest {
  const description =
    "A warm, simple ledger for the whole family: track expenses and income in rupees, set monthly budgets, and never miss a recurring bill.";

  const shortcutIcon = {
    src: "/icons/shortcut-96.png",
    sizes: "96x96",
    type: "image/png",
  };

  return {
    id: "/",
    name: "Expense Tracker — Family ledger",
    short_name: "Expense Tracker",
    description,
    lang: "en-IN",
    dir: "ltr",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#08090a",
    theme_color: "#08090a",
    categories: ["finance", "productivity"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Add expense",
        short_name: "Add expense",
        description: "Record what the household spent",
        url: "/expenses?new=1",
        icons: [shortcutIcon],
      },
      {
        name: "Dashboard",
        short_name: "Dashboard",
        description: "This month’s household overview",
        url: "/dashboard",
        icons: [shortcutIcon],
      },
      {
        name: "Bills",
        short_name: "Bills",
        description: "See what’s due and mark bills paid",
        url: "/bills",
        icons: [shortcutIcon],
      },
      {
        name: "Reports",
        short_name: "Reports",
        description: "Spending and income trends",
        url: "/reports",
        icons: [shortcutIcon],
      },
    ],
  };
}
