import Navbar from "@/components/navbar/Navbar";
import CategoryQuickBar from "@/components/navbar/CategoryQuickBar";
import Footer from "@/components/navbar/Footer";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { Providers } from "./providers";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Warimas — Warungnya Orang Rumah",
  description:
    "Belanja kebutuhan harian segar, lengkap, harga warung transparan, dan diantar cepat sampai rumah.",
};

export default function RootLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-screen flex-col antialiased">
        <Providers>
          <Suspense fallback={null}>
            <Navbar />
            <CategoryQuickBar />
          </Suspense>
          <div className="flex-1">{children}</div>
          {modal}
          <Footer />
          <Toaster richColors position="top-center" />
        </Providers>
      </body>
    </html>
  );
}
