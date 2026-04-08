import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Inicio',
  description:
    'Bienvenido a My App - Aplicación web con autenticación, roles y panel de administración.',
};

export default function HomePage() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center">
      <main className="flex flex-col items-center gap-4">
        <h1 className="text-2xl font-bold">My App</h1>
        <Link href="/auth/login" className="text-primary underline underline-offset-4">
          Ir al login
        </Link>
      </main>
    </div>
  );
}
