import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "Build 11 by Matel Group — Hardware, Furniture Fittings & Adhesives",
    template: "%s | Build 11 by Matel Group",
  },
  description:
    "All-India retail & homeowner hardware showcase by Matel Group. Explore Pidilite, MG, Godrej, Hettich, Häfele, Europa, Ebco, Euro Paints & Raksh with live size combinations and WhatsApp inquiry. Stores in Rajkot & Ahmedabad.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#faf8f5] text-slate-900">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
