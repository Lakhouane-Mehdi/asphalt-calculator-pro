import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import CookieBanner from "@/components/ui/CookieBanner";
import { ToastProvider } from "@/components/ui/Toast";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ThemeProvider, THEME_INIT_SCRIPT } from "@/contexts/ThemeContext";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: "Smart Field: Asphalt Calculator by Mehdi Lakhouane",
  description: "Field assistant for asphalt crews. Tonnage per layer to German RStO standards, truck cycles, cooling window and PDF quotes, invoices and placement reports. Developed by Mehdi Lakhouane.",
  applicationName: "Smart Field",
  authors: [{ name: "Mehdi Lakhouane", url: "https://mehdi-lakhouanes-projects.vercel.app" }],
  keywords: ["Asphalt Calculator", "Mehdi Lakhouane", "Smart Field", "Construction App", "Bitumen", "RStO", "German Standards", "Paving Tools"],
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    title: "Smart Field",
    statusBarStyle: "default",
  },
  openGraph: {
    title: "Smart Field by Mehdi Lakhouane",
    description: "Asphalt quantity, logistics and cooling calculator for paving crews.",
    siteName: "Smart Field",
    type: "website",
  }
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f3ef" },
    { media: "(prefers-color-scheme: dark)", color: "#171c1a" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="font-sans antialiased">
        <ThemeProvider>
          <LanguageProvider>
            <ToastProvider>
              {children}
              <CookieBanner />
            </ToastProvider>
          </LanguageProvider>
        </ThemeProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              "name": "Smart Field: Asphalt Calculator",
              "operatingSystem": "Web, iOS, Android",
              "applicationCategory": "ConstructionApplication",
              "author": {
                "@type": "Person",
                "name": "Mehdi Lakhouane",
                "jobTitle": "Software Engineer & Builder",
                "url": "https://mehdi-lakhouanes-projects.vercel.app"
              },
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
              },
              "description": "Professional asphalt calculator with German Standards, logistics tracking, and quality control tools. Created by Mehdi Lakhouane."
            }),
          }}
        />
      </body>
    </html>
  );
}
