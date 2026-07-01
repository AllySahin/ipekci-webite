'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, Image, MapPin, Users, Settings, MessageSquare, UserCircle, Building2, Star } from 'lucide-react';
import LogoutButton from '@/components/LogoutButton';

const menuItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/slider', label: 'Slider Yönetimi', icon: Image },
  { href: '/turlar', label: 'Tur Yönetimi', icon: MapPin },
  { href: '/musteriler', label: 'Müşteriler', icon: UserCircle },
  { href: '/toplu-mesaj', label: 'Toplu Mesaj', icon: MessageSquare },
  { href: '/yorumlar', label: 'Yorumlar', icon: Star },
  { href: '/ekip', label: 'Ekip Üyeleri', icon: Users },
  { href: '/temsilciler', label: 'Bölge Temsilcileri', icon: Building2 },
  { href: '/galeri', label: 'Galeri', icon: Image },
  { href: '/ayarlar', label: 'Ayarlar', icon: Settings },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/login';

  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Top Header */}
      <header className="bg-navy text-white fixed top-0 left-0 right-0 h-16 flex items-center justify-between px-6 z-50 shadow-lg">
        <div className="flex items-center gap-3">
          <LayoutDashboard className="w-6 h-6 text-gold" />
          <h1 className="text-xl font-bold">İpekçi Turizm - Admin Panel</h1>
        </div>
        <LogoutButton />
      </header>

      <div className="flex pt-16">
        {/* Sidebar */}
        <aside className="fixed left-0 top-16 bottom-0 w-64 bg-white border-r border-gray-200 shadow-lg overflow-y-auto">
          <nav className="p-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gold/10 hover:text-gold transition-colors group"
                >
                  <Icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="ml-64 flex-1 p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
