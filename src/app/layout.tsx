import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, DM_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ToastProvider } from "@/components/toast";
import { NavigationProgress } from "@/components/navigation-progress";
import { PwaInstallPrompt } from "@/components/pwa-install-prompt";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F4EF" },
    { media: "(prefers-color-scheme: dark)", color: "#10100E" },
  ],
};

export const metadata: Metadata = {
  title: "okdata. — Ghana Data Dispatch",
  description:
    "Ghana's precision data bundle dispatch platform for MTN, Telecel, and AirtelTigo.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "okdata.",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolage.variable} ${dmSans.variable} ${ibmPlexMono.variable} scroll-smooth overflow-x-hidden`}
    >
      <body className="min-h-screen overflow-x-hidden font-sans antialiased bg-[#F6F4EF] text-[#141413] dark:bg-[#10100E] dark:text-[#F2EFE9]">
        <NavigationProgress />
        <ThemeProvider>
          <ToastProvider>
            {children}
            <PwaInstallPrompt />
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
