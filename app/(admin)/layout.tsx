import React from 'react';
import Sidebar from '@/components/Layouts/Sidebar';

export default function AdminLayout( {
  children,
}: {
  children: React.ReactNode;
} ) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-white">
        {children}
      </main>
    </div>
  );
}
