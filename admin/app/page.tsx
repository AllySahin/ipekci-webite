import { BarChart3, Image, MapPin, Users, TrendingUp } from 'lucide-react';

const stats = [
  { label: 'Toplam Turlar', value: '45', icon: MapPin, color: 'bg-blue-500' },
  { label: 'Aktif Sliderlar', value: '8', icon: Image, color: 'bg-green-500' },
  { label: 'Toplam Ziyaretçi', value: '12,456', icon: Users, color: 'bg-purple-500' },
  { label: 'Bu Ay Rezervasyon', value: '234', icon: TrendingUp, color: 'bg-orange-500' },
];

export default function AdminDashboard() {
  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-navy mb-2">Dashboard</h2>
        <p className="text-gray-600">Hoş geldiniz! Site istatistiklerinizi ve yönetim araçlarınızı buradan kontrol edebilirsiniz.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-gold hover:shadow-xl transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <BarChart3 className="w-5 h-5 text-gray-400" />
              </div>
              <div className="text-3xl font-bold text-navy mb-1">{stat.value}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <h3 className="text-xl font-bold text-navy mb-4">Hızlı İşlemler</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/admin/slider?action=add"
            className="flex items-center gap-3 p-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all"
          >
            <Image className="w-5 h-5" />
            <span className="font-semibold">Yeni Slider Ekle</span>
          </a>
          <a
            href="/admin/turlar?action=add"
            className="flex items-center gap-3 p-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all"
          >
            <MapPin className="w-5 h-5" />
            <span className="font-semibold">Yeni Tur Ekle</span>
          </a>
          <a
            href="/admin/ayarlar"
            className="flex items-center gap-3 p-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all"
          >
            <Users className="w-5 h-5" />
            <span className="font-semibold">Site Ayarları</span>
          </a>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-navy mb-4">Son Aktiviteler</h3>
        <div className="space-y-3">
          <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800">Yeni tur eklendi: Ramazan Umresi 2024</p>
              <p className="text-xs text-gray-500">2 saat önce</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800">Slider güncellendi: Hero Banner</p>
              <p className="text-xs text-gray-500">5 saat önce</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800">Yeni rezervasyon alındı</p>
              <p className="text-xs text-gray-500">1 gün önce</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
