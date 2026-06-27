import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "VisaWatch, never miss a Singapore pass deadline",
  description:
    "Track every work pass, dependant pass, and renewal deadline in one place. Get reminded 90, 60, 30, and 7 days before anything expires, and ask plain-English questions about Singapore immigration.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
