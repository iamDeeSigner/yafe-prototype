import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { AgentationDevOnly } from "@/components/AgentationDevOnly";
import { CSSStudioDevOnly } from "@/components/CSSStudioDevOnly";

export const metadata: Metadata = {
  title: {
    default: "YAFE · Elevated essentials for the woman going places",
    template: "%s · YAFE",
  },
  description:
    "Workwear cut for the week you're about to have. A fit note on every piece, fair prices every day. Dress for who you're becoming.",
};

export const viewport: Viewport = {
  themeColor: "#FBF8F4",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-NG" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-paper text-ink font-sans">
        <AppProvider>
          <Navbar />
          <main id="main" tabIndex={-1} className="flex-1 pt-[72px] min-[861px]:pt-[88px] outline-none">
            {children}
          </main>
          <Footer />
          <AgentationDevOnly />
          <CSSStudioDevOnly />
        </AppProvider>
      </body>
    </html>
  );
}
