'use client';

import { useEffect } from 'react';

import { Button } from '@/components/ui/button';
import { logger } from '@/lib/logger';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    logger.error('Application error', error, { digest: error.digest });
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-destructive">Error</h1>
        <h2 className="mt-4 text-2xl font-semibold">Algo salió mal</h2>
        <p className="mt-2 text-muted-foreground">
          Ha ocurrido un error inesperado. Por favor, intenta de nuevo.
        </p>
        {process.env.NODE_ENV === 'development' && (
          <pre className="mt-4 max-w-lg overflow-auto rounded bg-muted p-4 text-left text-xs">
            {error.message}
          </pre>
        )}
        <div className="mt-8 flex gap-4 justify-center">
          <Button variant="outline" onClick={() => (window.location.href = '/')}>
            Ir al inicio
          </Button>
          <Button onClick={reset}>Intentar de nuevo</Button>
        </div>
      </div>
    </div>
  );
}
