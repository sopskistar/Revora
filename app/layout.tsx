import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: { default: "Revora — Split the revenue. Share the refund.", template: "%s | Revora" },
  description: "Protect customer refunds and adjust everyone’s earnings when a marketplace sale is refunded.",
  icons: { icon: "/brand/mark.svg" },
  openGraph: {
    title: "Revora — Split the revenue. Share the refund.",
    description: "Protect customer refunds and adjust everyone’s earnings when a marketplace sale is refunded.",
    ...(siteUrl ? { images: ["/brand/social.png"] } : {}),
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><head><link rel="preload" href="/fonts/manrope.woff2" as="font" type="font/woff2" crossOrigin="anonymous" /></head><body>{children}</body></html>;
}
