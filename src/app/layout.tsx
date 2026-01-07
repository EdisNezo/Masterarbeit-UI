import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css"; // Stelle sicher, dass die globalen Stile importiert werden

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Technostress Assistant",
  description: "Ihr KI-Partner zur Bewältigung von technischem Stress",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
