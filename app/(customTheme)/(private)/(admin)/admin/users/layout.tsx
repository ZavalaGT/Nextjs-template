import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'Usuarios',
    template: '%s | My App',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function UsersLayout({ children }: { children: React.ReactNode }) {
  return <section>{children}</section>;
}
