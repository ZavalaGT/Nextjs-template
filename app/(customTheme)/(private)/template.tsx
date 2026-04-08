import { PrivateShell } from '@/components/templates/private/private-shell';

export default function PrivateTemplate({ children }: { children: React.ReactNode }) {
  return <PrivateShell>{children}</PrivateShell>;
}
