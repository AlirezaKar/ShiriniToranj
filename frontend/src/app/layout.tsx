import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { DIRECTION, LANG } from "@/lib/constants/locale";
import { vazirmatn } from "@/lib/fonts";
import { getCategories } from "@/lib/api/server-cache";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { DesktopBackBar } from "@/components/layout/DesktopBackBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileFloatingDock } from "@/components/layout/MobileFloatingDock";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { SupportWidget } from "@/components/support/SupportWidget";
import { JsonLd } from "@/lib/seo/JsonLd";
import { rootMetadata } from "@/lib/seo/metadata";
import { organizationSchema } from "@/lib/seo/schemas";
import "./globals.css";

export const metadata: Metadata = rootMetadata();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let categories: Awaited<ReturnType<typeof getCategories>> = [];
  try {
    categories = await getCategories();
  } catch {
    /* API may be offline during first setup */
  }

  return (
    <html
      lang={LANG}
      dir={DIRECTION}
      className={`${vazirmatn.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className={`${vazirmatn.className} min-h-full max-w-full font-sans`}>
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(d)document.documentElement.classList.add("dark")}catch(e){}})();`,
          }}
        />
        <JsonLd data={organizationSchema()} />
        <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <div className="flex min-h-full flex-col overflow-x-clip">
              <SiteHeader categories={categories} />
              <DesktopBackBar />
              <main className="flex flex-grow flex-col pb-[calc(5.25rem+var(--product-sticky-stack,0px)+env(safe-area-inset-bottom,0px))] transition-[padding] duration-200 lg:pb-0">
                {children}
              </main>
              <MobileFloatingDock />
              <SiteFooter />
              <ScrollToTop />
              <SupportWidget />
            </div>
          </CartProvider>
        </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
