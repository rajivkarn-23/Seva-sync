import type { Metadata } from "next";
import { Outfit, Inter } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SevaSync — Emergency Dispatch",
  description: "Smart Emergency Resource Allocation Platform. AI-powered volunteer dispatch for crisis response.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${inter.variable} dark antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-[#0c1324] text-[#dce1fb] font-outfit selection:bg-indigo-500/30">
        {children}
      </body>
    </html>
  );
}
