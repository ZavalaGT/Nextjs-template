'use client';

import { Clock } from 'lucide-react';
import { useEffect } from 'react';
import { toast } from 'sonner';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useActivityTracker } from '@/hooks/use-activity-tracker';
import { useAuth } from '@/hooks/use-auth';
import { useSessionMonitor } from '@/hooks/use-session-monitor';

function formatTimeRemaining(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes > 0) {
    return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
  }
  return `${seconds}s`;
}

export function SessionExpiryDialog() {
  const { logout } = useAuth();
  const { isActive } = useActivityTracker();
  const {
    showWarning,
    timeRemaining,
    isExpired,
    silentRefreshCount,
    willAutoRenew,
    onExtend,
  } = useSessionMonitor(isActive);

  useEffect(() => {
    if (isExpired) {
      logout();
    }
  }, [isExpired, logout]);

  async function handleExtend() {
    try {
      const success = await onExtend();
      if (!success) {
        toast.error('No se pudo renovar la sesion. Inicia sesion de nuevo.');
        logout();
      }
    } catch (err) {
      console.warn('[session-monitor] handleExtend error:', err);
      toast.error('Error al renovar la sesion. Inicia sesion de nuevo.');
      logout();
    }
  }

  return (
    <AlertDialog open={showWarning}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia>
            <Clock className="text-muted-foreground" />
          </AlertDialogMedia>
          <AlertDialogTitle>Tu sesion esta por expirar</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="text-sm text-muted-foreground">
              <p>
                Tu sesion expirara en{' '}
                <span className="font-semibold">
                  {formatTimeRemaining(timeRemaining)}
                </span>
                . Puedes renovarla o cerrar sesion.
              </p>
              <p className="mt-2 text-xs">
                {willAutoRenew ? (
                  <>
                    Renovacion automatica activa ({silentRefreshCount}/3 renovaciones
                    usadas).
                  </>
                ) : (
                  <>
                    Renovacion automatica no disponible
                    {silentRefreshCount >= 3
                      ? ' (limite de renovaciones alcanzado).'
                      : ' (usuario inactivo).'}
                  </>
                )}
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => logout()}>Cerrar sesion</AlertDialogCancel>
          <AlertDialogAction onClick={handleExtend}>Renovar sesion</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
