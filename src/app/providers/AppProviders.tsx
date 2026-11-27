import type { ReactNode } from "react";
import { BrowserRouter } from "react-router-dom";
import { QueryProvider } from "@/app/providers/QueryProvider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SessionBootstrap } from "@/app/providers/SessionBootstrap";

interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Titik komposisi untuk seluruh provider global aplikasi.
 * Tambahkan provider baru (theme, auth context, dsb) di sini secara eksplisit
 * agar urutan provider mudah ditelusuri.
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <BrowserRouter>
      <QueryProvider>
        <TooltipProvider delayDuration={200}>
          <SessionBootstrap />
          {children}
        </TooltipProvider>
      </QueryProvider>
    </BrowserRouter>
  );
}
