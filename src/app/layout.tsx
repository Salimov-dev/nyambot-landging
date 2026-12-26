import type { Metadata } from "next";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { Providers } from "@/providers/providers";
import { YandexMetrika } from "@/components/ui/analytics/yandex-metrika";
import { AdClickCapture } from "@/components/ui/analytics/ad-click-capture";
import { ContactWidget } from "@/components/ui/contact-widget/contact-widget";
import { CHAT_ACTIVE } from "@/components/ui/contact-widget/contact-widget.events";
import { geistSans, geistMono } from "@/lib/fonts";
import { BRAND_CONFIG } from "@/config/brand.config";
import { SEO_CONFIG } from "@/config/seo.config";
import "./globals.css";

/** Ни canonical, ни og:url здесь не задаются: метаданные наследуются вниз по
 *  дереву, и адрес главной расползался бы по всем остальным страницам. Свой
 *  адрес каждая страница объявляет сама — главная в `page.tsx`. */
export const metadata: Metadata = {
  title: {
    default: SEO_CONFIG.title,
    template: `%s | ${BRAND_CONFIG.name}`,
  },
  description: SEO_CONFIG.description,
  metadataBase: new URL(BRAND_CONFIG.siteUrl),
  openGraph: {
    siteName: BRAND_CONFIG.siteName,
    type: "website",
    locale: "ru_RU",
    title: SEO_CONFIG.title,
    description: SEO_CONFIG.description,
    images: [
      {
        url: SEO_CONFIG.ogImage,
        width: SEO_CONFIG.ogImageWidth,
        height: SEO_CONFIG.ogImageHeight,
        alt: SEO_CONFIG.ogImageAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SEO_CONFIG.title,
    description: SEO_CONFIG.description,
    images: [SEO_CONFIG.ogImage],
  },
  icons: {
    icon: "/images/nyambot_logo.png",
    shortcut: "/images/nyambot_logo.png",
    apple: "/images/nyambot_logo_square.png",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        {/* До гидратации различаем первое посещение и восстановление чата. */}
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `try { if (localStorage.getItem("${CHAT_ACTIVE}")) document.currentScript.dataset.restoreChat = "1"; } catch {}`,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `if (!location.hash) { if ("scrollRestoration" in history) { history.scrollRestoration = "manual"; } window.scrollTo(0, 0); }`,
          }}
        />
      </head>
      <body>
        <AntdRegistry>
          <Providers>
            {children}
            {/* Кнопка связи на всех страницах (план аудита Гуляша, С7) */}
            <ContactWidget />
          </Providers>
        </AntdRegistry>
        <YandexMetrika />
        <AdClickCapture />
      </body>
    </html>
  );
}
