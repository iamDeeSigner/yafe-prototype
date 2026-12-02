import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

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
  const DevTools =
    process.env.NODE_ENV === "development" ? (await import("@/components/DevTools")).default : null;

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
          <main id="main" tabIndex={-1} className="flex-1 pt-[72px] min-[861px]:pt-[88px] outline-none">
            {children}
          </main>
          <Footer />
          {DevTools && <DevTools />}
        </AppProvider>
      </body>
    </html>
  );
}
