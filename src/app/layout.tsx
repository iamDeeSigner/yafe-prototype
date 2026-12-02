import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import OfflineNotice from "@/components/states/OfflineNotice";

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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Dev-only tools (Agentation, CSS Studio). The import sits behind the
  // NODE_ENV check, so production builds never reference them.
  // YAFE_NO_DEVTOOLS=1 turns them off for screenshot checks.
  const DevTools =
    process.env.NODE_ENV === "development" && !process.env.YAFE_NO_DEVTOOLS
      ? (await import("@/components/DevTools")).default
      : null;

  return (
    <html lang="en-NG" className="h-full antialiased">
      <head>
        {/* Quality: lets people leave comments on the site. It stays off on
            any host not switched on in the project's Quality settings. */}
        <script
          async
          src="https://embed.usequality.app/loader.js"
          data-site-id="qs_live_54e833ba84f53c09600b9deb"
          data-api-origin="https://server.usequality.app"
        />
      </head>
      <body className="min-h-full flex flex-col bg-paper text-ink font-sans">
        <AppProvider>
          <Navbar />
          <main id="main" tabIndex={-1} className="flex-1 overflow-x-clip pt-[67px] lg:pt-[93px] outline-none">
            {children}
          </main>
          <Footer />
          <WhatsAppButton />
          <OfflineNotice />
          {DevTools && <DevTools />}
        </AppProvider>
      </body>
    </html>
  );
}
