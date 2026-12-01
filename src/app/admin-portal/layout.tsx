import type { Metadata } from 'next';
import { AdminSidebar } from '@/components/admin/AdminSidebar';

export const metadata: Metadata = {
  title: 'Craftora HQ | Security Level 5',
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = 'force-dynamic';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const secretPath = process.env.ADMIN_SECRET_PATH || 'craftora-hq-7f3k9x';
  const adminUsername = process.env.ADMIN_USERNAME || 'admin';

  return (
    <div className="relative flex min-h-screen bg-bg-0 text-txt-0">
      <div aria-hidden className="pointer-events-none fixed inset-0 bg-lime-top-glow opacity-60" />
      {/* Sidebar */}
      <AdminSidebar secretPath={secretPath} adminUsername={adminUsername} />

      {/* Main Content Area */}
      <main className="relative min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-10">
          {children}
        </div>
      </main>
    </div>
  );
}
