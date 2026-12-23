import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AKRAM TECHNOLOGIES Platform",
  description: "One secure workspace for AkramSite AI, AkramShield AI and AkramBook AI.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
