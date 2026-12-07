import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { themeBootstrap } from '../lib/theme.mjs';

export const metadata: Metadata = {
  title: 'Hora por Extenso | Conversor de horas',
  description: 'Converta horas e minutos em palavras de forma rápida, gratuita e em português.',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pt-BR" data-theme="dark" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeBootstrap }} /></head>
      <body>{children}</body>
    </html>
  );
}
