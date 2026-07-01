import { Metadata } from 'next';
import AdminShell from '@/components/AdminShell';
import './globals.css';

export const metadata: Metadata = {
  title: 'Admin Panel | İpekçi Turizm',
  description: 'Site yönetim paneli',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body>
        <AdminShell>{children}</AdminShell>
      </body>
    </html>
  );
}
