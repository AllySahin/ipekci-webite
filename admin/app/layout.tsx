import { Metadata } from 'next';
import Link from 'next/link';
import { LayoutDashboard, Image, MapPin, Users, FileText, Settings, LogOut, MessageSquare, UserCircle, Building2, Star } from 'lucide-react';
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

  return (
    <html lang="tr">
      <body>
        <div className="min-h-screen bg-gray-100">
          {/* Top Header */}
          <header className="bg-navy text-white fixed top-0 left-0 right-0 h-16 flex items-center justify-between px-6 z-50 shadow-lg">
            <div className="flex items-center gap-3">
              <LayoutDashboard className="w-6 h-6 text-gold" />
              <h1 className="text-xl font-bold">İpekçi Turizm - Admin Panel</h1>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors">
              <LogOut className="w-4 h-4" />
              <span>Çıkış Yap</span>
            </button>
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
      </body>
    </html>
  );
}
