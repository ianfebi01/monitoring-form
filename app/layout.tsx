import type { Metadata } from 'next';
import './globals.css';
import Sidebar from '@/components/Layouts/Sidebar';
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: 'Monitoring Form | SPS4 & Pemakaian Material',
  description: 'Executive dashboard and form management system for SPS4 implementation and material usage.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body className="bg-white text-navy flex min-h-screen font-primary">
        <Sidebar />
        <main className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-white">
          {children}
        </main>
      </body>
    </html>
  );
}
