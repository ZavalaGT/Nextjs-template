'use client';

import {
  BarChart3,
  CreditCard,
  Settings,
  Shield,
  Trash2,
  User,
  Users,
} from 'lucide-react';

import { BrandButton } from '@/components/custom-ui';
import { AdminOnly, RoleGate, UserOnly } from '@/components/role-gate';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/hooks/use-auth';
import type { UserProfile } from '@/types/auth';

interface ProfileContentProps {
  user: UserProfile;
}

const roleBadgeVariants: Record<string, string> = {
  admin: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  user: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
};

const roleLabels: Record<string, string> = {
  admin: 'Administrador',
  user: 'Usuario',
  administrator: 'Administrador',
};

export default function ProfileContent({ user }: ProfileContentProps) {
  const { logout } = useAuth();

  return (
    <div className="container mx-auto max-w-4xl space-y-6 py-8">
      {/* Header del perfil - Visible para todos */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="bg-primary/10 flex size-16 items-center justify-center rounded-full">
              <User className="text-primary size-8" />
            </div>
            <div className="flex-1">
              <CardTitle className="flex items-center gap-2">
                {user.email}
                <Badge className={roleBadgeVariants[user.user_type]}>
                  {roleLabels[user.user_type]}
                </Badge>
              </CardTitle>
              <CardDescription>ID: {user.id}</CardDescription>
            </div>
            <BrandButton variant="outline" onClick={() => logout()}>
              Cerrar sesion
            </BrandButton>
          </div>
        </CardHeader>
      </Card>

      {/* Configuracion basica - Visible para todos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="size-5" />
            Configuracion General
          </CardTitle>
          <CardDescription>Ajustes basicos de tu cuenta</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Correo electronico</p>
              <p className="text-muted-foreground text-sm">{user.email}</p>
            </div>
            <BrandButton variant="outline" size="sm">
              Cambiar
            </BrandButton>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Contrasena</p>
              <p className="text-muted-foreground text-sm">••••••••••</p>
            </div>
            <BrandButton variant="outline" size="sm">
              Cambiar
            </BrandButton>
          </div>
        </CardContent>
      </Card>

      {/* Panel de Usuario - Solo usuarios normales */}
      <UserOnly>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="size-5" />
              Mi Suscripcion
            </CardTitle>
            <CardDescription>Gestiona tu plan y beneficios</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Plan Gratuito</p>
                <p className="text-muted-foreground text-sm">
                  Acceso limitado a funcionalidades basicas
                </p>
              </div>
              <BrandButton>Mejorar plan</BrandButton>
            </div>
          </CardContent>
        </Card>
      </UserOnly>

      {/* Reportes - Solo Admin */}
      <RoleGate allowedRoles="admin">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="size-5" />
              Reportes y Analiticas
            </CardTitle>
            <CardDescription>Acceso a reportes detallados del sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <BrandButton variant="outline" className="h-auto justify-start py-4">
                <div className="text-left">
                  <p className="font-medium">Reporte de ventas</p>
                  <p className="text-muted-foreground text-sm">
                    Analisis detallado de transacciones
                  </p>
                </div>
              </BrandButton>
              <BrandButton variant="outline" className="h-auto justify-start py-4">
                <div className="text-left">
                  <p className="font-medium">Metricas de uso</p>
                  <p className="text-muted-foreground text-sm">
                    Estadisticas de actividad
                  </p>
                </div>
              </BrandButton>
            </div>
          </CardContent>
        </Card>
      </RoleGate>

      {/* Panel de Administrador - Solo admins */}
      <AdminOnly>
        <Card className="border-red-200 dark:border-red-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <Shield className="size-5" />
              Panel de Administrador
            </CardTitle>
            <CardDescription>Herramientas exclusivas de administracion</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <BrandButton variant="outline">
                <Users className="mr-2 size-4" />
                Gestionar usuarios
              </BrandButton>
              <BrandButton variant="outline">
                <Settings className="mr-2 size-4" />
                Configuracion del sistema
              </BrandButton>
            </div>
            <Separator />
            <div>
              <p className="mb-2 text-sm font-medium text-red-600 dark:text-red-400">
                Zona de peligro
              </p>
              <BrandButton variant="destructive" size="sm">
                <Trash2 className="mr-2 size-4" />
                Eliminar datos de prueba
              </BrandButton>
            </div>
          </CardContent>
        </Card>
      </AdminOnly>
    </div>
  );
}
