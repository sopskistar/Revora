import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: { default: "Revora — Revenue flows both ways", template: "%s | Revora" },
  description: "Reserve-backed revenue settlement for digital marketplaces.",
  icons: { icon: "/brand/mark.svg" },
  openGraph: {
    title: "Revora — Revenue flows both ways",
    description: "Reserve-backed revenue settlement for digital marketplaces.",
    ...(siteUrl ? { images: ["/brand/social.png"] } : {}),
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
