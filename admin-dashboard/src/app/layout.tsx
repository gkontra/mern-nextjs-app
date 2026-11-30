import type { Metadata } from 'next';
import '@/styles/main.scss';

export const metadata: Metadata = {
  title: {
    template: '%s · MEARN-Admin',
    default: 'MEARN-Admin',
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="de" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
