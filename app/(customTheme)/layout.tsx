import { ThemeCustomProvider } from '@/hooks/use-theme-custom';

export default function CustomThemeLayout({
  children, // will be a page or nested layout
}: {
  children: React.ReactNode;
}) {
  return <ThemeCustomProvider>{children}</ThemeCustomProvider>;
}
