"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/lib/auth/auth-context";
import { FavoritesSync } from "@/components/favorites-sync";

export function Providers({ children }: { children: React.ReactNode }) {
  // Create QueryClient once per client mount (enables API data caching and request deduplication).
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60_000, // Metadata changes infrequently → cache for 1 minute.
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={client}>
      <AuthProvider>
        <FavoritesSync />
        {children}
      </AuthProvider>
    </QueryClientProvider>
  );
}
