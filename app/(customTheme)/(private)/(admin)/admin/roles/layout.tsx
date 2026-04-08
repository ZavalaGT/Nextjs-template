import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'Roles',
    template: '%s | My App',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function RolesLayout({ children }: { children: React.ReactNode }) {
  return <section>{children}</section>;
}
