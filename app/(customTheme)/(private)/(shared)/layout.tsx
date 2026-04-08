/**
 * Shared Layout
 * For routes accessible by multiple roles (admin, user)
 * Authentication is verified by parent (private) layout
 */
export default function SharedLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
