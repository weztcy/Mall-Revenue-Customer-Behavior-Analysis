import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mall Revenue & Customer Behavior Analysis",
  description:
    "Dashboard analitik performa pendapatan mal, bauran kategori produk, segmentasi demografis pelanggan, dan metode pembayaran.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#080d18] text-slate-100 font-sans selection:bg-indigo-500/30">
        {children}
      </body>
    </html>
  );
}
