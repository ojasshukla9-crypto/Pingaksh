import type { Metadata } from "next";
import { Cormorant_Garamond, Montserrat } from "next/font/google";
import Script from "next/script";
import { siteConfig } from "@/data/siteConfig";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  alternates: {
    canonical: "./",
  },
  title: {
    default: "Pingaksh – A Boutique Stay | Badi, Udaipur, Rajasthan",
    template: "%s | Pingaksh – A Boutique Stay, Udaipur",
  },
  description:
    "Pingaksh – A Boutique Stay at Tiger Hills, Badi, Udaipur, Rajasthan. Contemporary royal Rajasthani hospitality featuring hand-painted ceilings, sandstone courtyards, Aravalli mountain sunset views, and direct WhatsApp enquiries.",
  icons: {
    icon: "/images/logo.png",
    apple: "/images/logo.png",
  },
  keywords: [
    "Boutique stay in Udaipur",
    "Hotels in Udaipur",
    "Boutique accommodation Udaipur",
    "Stay in Badi Udaipur",
    "Tiger Hills Udaipur stay",
    "Family accommodation in Udaipur",
    "Pingaksh Udaipur",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteConfig.siteUrl,
    siteName: "Pingaksh – A Boutique Stay",
    title: "Pingaksh – A Boutique Stay | Experience the Charm of Udaipur",
    description:
      "Intimate boutique accommodation in Badi, Udaipur with hand-painted Rajasthani interiors, dining conservatory, and rooftop Aravalli sunset views.",
    images: [
      {
        url: "/images/property/about-exterior-sunset.webp",
        width: 1024,
        height: 683,
        alt: "Pingaksh – A Boutique Stay exterior in Badi, Udaipur",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pingaksh – A Boutique Stay | Badi, Udaipur",
    description:
      "Experience the charm of Udaipur at Pingaksh – A Boutique Stay in Badi.",
    images: ["/images/property/about-exterior-sunset.webp"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaId = siteConfig.googleAnalyticsId;

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${montserrat.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-soft-cream text-espresso selection:bg-walnut selection:text-soft-cream">
        {children}
        {gaId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
