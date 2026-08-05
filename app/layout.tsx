import type { Metadata } from 'next';
import './globals.css';
import Providers from '@/components/Providers';

export const metadata: Metadata = {
  title       : 'Monitoring Form | SPS4 & Pemakaian Material',
  description : 'Executive dashboard and form management system for SPS4 implementation and material usage.',
};

export default function RootLayout( {
  children,
}: {
  children: React.ReactNode;
} ) {
  return (
    <html lang="en">
      <body className="bg-white text-navy font-primary">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
