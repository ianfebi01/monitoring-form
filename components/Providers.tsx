'use client';

import { SessionProvider } from 'next-auth/react';
import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

export default function Providers( { children, session }: { children: React.ReactNode, session?: any } ) {
  const [queryClient] = useState( () => new QueryClient( {
    defaultOptions : {
      queries : {
        staleTime : 60 * 1000, // 1 minute
      },
    },
  } ) );

  return (
    <SessionProvider session={session}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </SessionProvider>
  );
}
