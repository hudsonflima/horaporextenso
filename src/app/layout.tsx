import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { themeBootstrap } from '../lib/theme.mjs';
import { getSeoSettings, SITE_NAME, SITE_TITLE, SITE_DESCRIPTION, SOCIAL_IMAGE } from '../lib/seo.mjs';

const { siteUrl, isIndexable } = getSeoSettings();
const socialImage = siteUrl ? `${siteUrl}${SOCIAL_IMAGE}` : undefined;

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  verification: {
    google: '3rToed02QFO0P1mQ2gghgS2NShnDf5k1rAeidoUPfSc',
  },
  ...(siteUrl ? {
    metadataBase: new URL(siteUrl),
    alternates: { canonical: `${siteUrl}/` },
  } : {}),
  robots: { index: isIndexable, follow: true },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    ...(siteUrl ? { url: `${siteUrl}/` } : {}),
    ...(socialImage ? {
      images: [{ url: socialImage, width: 1200, height: 630, alt: 'Ampulheta iluminada em tons de âmbar' }],
    } : {}),
  },
  twitter: {
    card: socialImage ? 'summary_large_image' : 'summary',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    ...(socialImage ? { images: [{ url: socialImage, alt: 'Ampulheta iluminada em tons de âmbar' }] } : {}),
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pt-BR" data-theme="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeBootstrap }} /></head>
      <body>{children}</body>
    </html>
  );
}
