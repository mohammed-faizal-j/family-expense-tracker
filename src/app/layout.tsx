import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { PwaManager } from "@/components/pwa/PwaManager";
import { ToastProvider } from "@/components/ui/ToastProvider";
import "./globals.css";

const display = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const body = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Expense Tracker — Family expense tracker",
    template: "%s · Expense Tracker",
  },
  description:
    "A warm, simple ledger for the whole family: track expenses and income in rupees, set monthly budgets, and never miss a recurring bill.",
  applicationName: "Expense Tracker",
  appleWebApp: {
    capable: true,
    title: "Expense Tracker",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#08090a",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  // Let the installed app draw behind the phone's status bar / home indicator;
  // the layout adds safe-area padding where needed (headers, bottom tab bar).
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-dvh font-sans antialiased">
        <PwaManager />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
