'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Eye, EyeOff, Calendar, DollarSign, Save, X } from 'lucide-react';

interface Tour {
  id: number;
  title_tr: string;
  title_ar: string;
  description_tr: string;
  description_ar: string;
  category: string;
  departure_city: string;
  departure_date: string;
  return_date: string;
  days: number;
  nights: number;
  price_2_person: number;
  price_3_person: number;
  price_4_person: number;
  airline: string;
  hotel_makkah?: string;
  hotel_madinah?: string;
  kaaba_distance?: number;
  masjid_distance?: number;
  hotel_name?: string;
  image: string;
  package_name_tr: string;
  package_name_ar: string;
  included_tr: string[];
  included_ar: string[];
  excluded_tr: string[];
  excluded_ar: string[];
  itinerary_tr: Array<{ day: number; title: string; description: string }>;
  itinerary_ar: Array<{ day: number; title: string; description: string }>;
  isActive: boolean;
  featured: boolean;
}

const categories = ['Umre', 'Hac', 'Kültür', 'Termal', 'Yaz Tatili', 'Kış'];

export default function TourManagement() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTour, setEditingTour] = useState<Tour | null>(null);
  const [filter, setFilter] = useState('all');
  const [activeTab, setActiveTab] = useState<'basic' | 'details' | 'pricing' | 'itinerary'>('basic');
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState<Partial<Tour>>({
    title_tr: '',
    title_ar: '',
    description_tr: '',
    description_ar: '',
    category: 'Umre',
    departure_city: 'İstanbul',
    departure_date: '',
    return_date: '',
    days: 7,
    nights: 6,
    price_2_person: 0,
    price_3_person: 0,
    price_4_person: 0,
    airline: '',
    hotel_makkah: '',
    hotel_madinah: '',
    kaaba_distance: 0,
    masjid_distance: 0,
    image: '',
    package_name_tr: '',
    package_name_ar: '',
    included_tr: [],
    included_ar: [],
    excluded_tr: [],
    excluded_ar: [],
    itinerary_tr: [],
    itinerary_ar: [],
    isActive: true,
    featured: false,
  });

  // Veritabanından turları yükle
  useEffect(() => {
    fetchTours();
  }, []);

  const fetchTours = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/tours');
      if (response.ok) {
        const data = await response.json();
        setTours(data);
      }
    } catch (error) {
      console.error('Turlar yüklenirken hata:', error);
      alert('Turlar yüklenirken bir hata oluştu!');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bu turu silmek istediğinizden emin misiniz?')) return;

    try {
      const response = await fetch(`/api/tours/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setTours(tours.filter(t => t.id !== id));
        alert('Tur başarıyla silindi!');
      } else {
        alert('Tur silinirken bir hata oluştu!');
      }
    } catch (error) {
      console.error('Silme hatası:', error);
      alert('Tur silinirken bir hata oluştu!');
    }
  };

  const toggleActive = async (id: number) => {
    const tour = tours.find(t => t.id === id);
    if (!tour) return;

    try {
      const response = await fetch(`/api/tours/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !tour.isActive }),
      });

      if (response.ok) {
        setTours(tours.map(t => 
          t.id === id ? { ...t, isActive: !t.isActive } : t
        ));
      } else {
        alert('Durum güncellenirken bir hata oluştu!');
      }
    } catch (error) {
      console.error('Güncelleme hatası:', error);
      alert('Durum güncellenirken bir hata oluştu!');
    }
  };

  const handleSave = async () => {
    try {
      const method = editingTour ? 'PUT' : 'POST';
      const url = editingTour ? `/api/tours/${editingTour.id}` : '/api/tours';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const savedTour = await response.json();
        
        if (editingTour) {
          setTours(tours.map(t => t.id === editingTour.id ? savedTour : t));
          alert('Tur başarıyla güncellendi!');
        } else {
          setTours([...tours, savedTour]);
          alert('Tur başarıyla eklendi!');
        }
        
        setIsFormOpen(false);
        setActiveTab('basic');
        fetchTours(); // Listeyi yenile
      } else {
        const error = await response.json();
        alert('Kaydetme hatası: ' + (error.error || 'Bilinmeyen hata'));
      }
    } catch (error) {
      console.error('Kaydetme hatası:', error);
      alert('Tur kaydedilirken bir hata oluştu!');
    }
  };

  const handleEdit = (tour: Tour) => {
    setEditingTour(tour);
    setFormData(tour);
    setIsFormOpen(true);
  };

  const handleAddNew = () => {
    setEditingTour(null);
    setFormData({
      title_tr: '',
      title_ar: '',
      description_tr: '',
      description_ar: '',
      category: 'Umre',
      departure_city: 'İstanbul',
      departure_date: '',
      return_date: '',
      days: 7,
      nights: 6,
      price_2_person: 0,
      price_3_person: 0,
      price_4_person: 0,
      airline: '',
      hotel_makkah: '',
      hotel_madinah: '',
      kaaba_distance: 0,
      masjid_distance: 0,
      image: '',
      package_name_tr: '',
      package_name_ar: '',
      included_tr: [],
      included_ar: [],
      excluded_tr: [],
      excluded_ar: [],
      itinerary_tr: [],
      itinerary_ar: [],
      isActive: true,
      featured: false,
    });
    setIsFormOpen(true);
  };

  const addListItem = (field: keyof Tour) => {
    const current = (formData[field] as string[]) || [];
    setFormData({ ...formData, [field]: [...current, ''] });
  };

  const updateListItem = (field: keyof Tour, index: number, value: string) => {
    const current = [...((formData[field] as string[]) || [])];
    current[index] = value;
    setFormData({ ...formData, [field]: current });
  };

  const removeListItem = (field: keyof Tour, index: number) => {
    const current = (formData[field] as string[]) || [];
    setFormData({ ...formData, [field]: current.filter((_, i) => i !== index) });
  };

  const addItineraryDay = (lang: 'tr' | 'ar') => {
    const field = `itinerary_${lang}` as keyof Tour;
    const current = (formData[field] as Array<{ day: number; title: string; description: string }>) || [];
    setFormData({
      ...formData,
      [field]: [...current, { day: current.length + 1, title: '', description: '' }]
    });
  };

  const updateItinerary = (lang: 'tr' | 'ar', index: number, key: 'title' | 'description', value: string) => {
    const field = `itinerary_${lang}` as keyof Tour;
    const current = [...((formData[field] as Array<{ day: number; title: string; description: string }>) || [])];
    current[index] = { ...current[index], [key]: value };
    setFormData({ ...formData, [field]: current });
  };

  const isUmreOrHac = formData.category === 'Umre' || formData.category === 'Hac';

  const filteredTours = filter === 'all' 
    ? tours 
    : tours.filter(t => t.category === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-gold mx-auto mb-4"></div>
          <p className="text-gray-600">Turlar yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-navy mb-2">Tur Yönetimi</h2>
          <p className="text-gray-600">Tüm turları buradan ekleyebilir ve düzenleyebilirsiniz</p>
        </div>
        <button
          onClick={handleAddNew}
          className="flex items-center gap-2 bg-gold hover:bg-gold-dark text-white px-6 py-3 rounded-lg font-semibold transition-all hover:shadow-lg"
        >
          <Plus className="w-5 h-5" />
          Yeni Tur Ekle
        </button>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
        <div className="flex items-center gap-3 overflow-x-auto">
          <span className="text-sm font-semibold text-gray-700 whitespace-nowrap">Kategori:</span>
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
              filter === 'all' 
                ? 'bg-gold text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Tümü
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
                filter === cat 
                  ? 'bg-gold text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Tour Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl my-8">
            <div className="bg-navy text-white p-6 rounded-t-xl flex items-center justify-between sticky top-0 z-10">
              <h3 className="text-2xl font-bold">
                {editingTour ? 'Tur Düzenle' : 'Yeni Tur Ekle'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="hover:bg-white/10 p-2 rounded">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 bg-gray-50 sticky top-[88px] z-10">
              <div className="flex gap-2 px-6">
                {(['basic', 'details', 'pricing', 'itinerary'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`px-6 py-3 font-semibold border-b-2 transition-colors ${
                      activeTab === tab ? 'border-gold text-gold' : 'border-transparent text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {tab === 'basic' && 'Temel Bilgiler'}
                    {tab === 'details' && 'Detaylar'}
                    {tab === 'pricing' && 'Fiyatlandırma'}
                    {tab === 'itinerary' && 'Program'}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6 max-h-[calc(100vh-300px)] overflow-y-auto">
              {/* Basic Tab */}
              {activeTab === 'basic' && (
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Başlık (Türkçe) *
                      </label>
                      <input
                        type="text"
                        value={formData.title_tr}
                        onChange={(e) => setFormData({ ...formData, title_tr: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        العنوان (عربي) *
                      </label>
                      <input
                        type="text"
                        value={formData.title_ar}
                        onChange={(e) => setFormData({ ...formData, title_ar: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                        dir="rtl"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Açıklama (Türkçe) *
                      </label>
                      <textarea
                        value={formData.description_tr}
                        onChange={(e) => setFormData({ ...formData, description_tr: e.target.value })}
                        rows={4}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        الوصف (عربي) *
                      </label>
                      <textarea
                        value={formData.description_ar}
                        onChange={(e) => setFormData({ ...formData, description_ar: e.target.value })}
                        rows={4}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                        dir="rtl"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Kategori *
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                      >
                        {categories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Kalkış Şehri *
                      </label>
                      <input
                        type="text"
                        value={formData.departure_city}
                        onChange={(e) => setFormData({ ...formData, departure_city: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Kalkış Tarihi *
                      </label>
                      <input
                        type="date"
                        value={formData.departure_date}
                        onChange={(e) => setFormData({ ...formData, departure_date: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Dönüş Tarihi *
                      </label>
                      <input
                        type="date"
                        value={formData.return_date}
                        onChange={(e) => setFormData({ ...formData, return_date: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Gün Sayısı *
                      </label>
                      <input
                        type="number"
                        value={formData.days}
                        onChange={(e) => setFormData({ ...formData, days: parseInt(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Gece Sayısı *
                      </label>
                      <input
                        type="number"
                        value={formData.nights}
                        onChange={(e) => setFormData({ ...formData, nights: parseInt(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Havayolu *
                      </label>
                      <input
                        type="text"
                        value={formData.airline}
                        onChange={(e) => setFormData({ ...formData, airline: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                        placeholder="Turkish Airlines"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Görsel URL *
                    </label>
                    <input
                      type="url"
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                      placeholder="https://example.com/image.jpg"
                      required
                    />
                  </div>

                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                        className="w-4 h-4 text-gold focus:ring-2 focus:ring-gold rounded"
                      />
                      <span className="text-sm font-medium text-gray-700">Aktif</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.featured}
                        onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                        className="w-4 h-4 text-gold focus:ring-2 focus:ring-gold rounded"
                      />
                      <span className="text-sm font-medium text-gray-700">Öne Çıkan</span>
                    </label>
                  </div>
                </div>
              )}

              {/* Details Tab */}
              {activeTab === 'details' && (
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Paket Adı (Türkçe)
                      </label>
                      <input
                        type="text"
                        value={formData.package_name_tr}
                        onChange={(e) => setFormData({ ...formData, package_name_tr: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                        placeholder="VIP Paket"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        اسم الباقة (عربي)
                      </label>
                      <input
                        type="text"
                        value={formData.package_name_ar}
                        onChange={(e) => setFormData({ ...formData, package_name_ar: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                        dir="rtl"
                        placeholder="باقة VIP"
                      />
                    </div>
                  </div>

                  {isUmreOrHac && (
                    <div className="bg-gold/10 p-4 rounded-lg">
                      <h4 className="font-bold text-navy mb-3">Otel Bilgileri (Umre/Hac)</h4>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Mekke Oteli
                          </label>
                          <input
                            type="text"
                            value={formData.hotel_makkah || ''}
                            onChange={(e) => setFormData({ ...formData, hotel_makkah: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                            placeholder="Swissotel Makkah"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Medine Oteli
                          </label>
                          <input
                            type="text"
                            value={formData.hotel_madinah || ''}
                            onChange={(e) => setFormData({ ...formData, hotel_madinah: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                            placeholder="Crowne Plaza Madinah"
                          />
                        </div>
                      </div>
                      <div className="grid md:grid-cols-2 gap-4 mt-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Kabe Mesafesi (metre)
                          </label>
                          <input
                            type="number"
                            value={formData.kaaba_distance || ''}
                            onChange={(e) => setFormData({ ...formData, kaaba_distance: parseInt(e.target.value) })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                            placeholder="250"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Mescid-i Nebevi Mesafesi (metre)
                          </label>
                          <input
                            type="number"
                            value={formData.masjid_distance || ''}
                            onChange={(e) => setFormData({ ...formData, masjid_distance: parseInt(e.target.value) })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                            placeholder="300"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {!isUmreOrHac && (
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-bold text-navy mb-3">Otel Bilgileri</h4>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Otel Adı
                        </label>
                        <input
                          type="text"
                          value={formData.hotel_name || ''}
                          onChange={(e) => setFormData({ ...formData, hotel_name: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                          placeholder="5 Yıldızlı Termal Otel"
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center justify-between">
                        <span>Dahil Olan Hizmetler (TR)</span>
                        <button type="button" onClick={() => addListItem('included_tr')} className="text-gold hover:text-gold-dark">
                          <Plus className="w-4 h-4" />
                        </button>
                      </label>
                      {(formData.included_tr || []).map((item, idx) => (
                        <div key={idx} className="flex gap-2 mb-2">
                          <input
                            type="text"
                            value={item}
                            onChange={(e) => updateListItem('included_tr', idx, e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                            placeholder="Vize işlemleri"
                          />
                          <button type="button" onClick={() => removeListItem('included_tr', idx)} className="text-red-500 hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center justify-between">
                        <span>الخدمات المشمولة (AR)</span>
                        <button type="button" onClick={() => addListItem('included_ar')} className="text-gold hover:text-gold-dark">
                          <Plus className="w-4 h-4" />
                        </button>
                      </label>
                      {(formData.included_ar || []).map((item, idx) => (
                        <div key={idx} className="flex gap-2 mb-2">
                          <input
                            type="text"
                            value={item}
                            onChange={(e) => updateListItem('included_ar', idx, e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                            dir="rtl"
                            placeholder="إجراءات التأشيرة"
                          />
                          <button type="button" onClick={() => removeListItem('included_ar', idx)} className="text-red-500 hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center justify-between">
                        <span>Dahil Olmayan Hizmetler (TR)</span>
                        <button type="button" onClick={() => addListItem('excluded_tr')} className="text-gold hover:text-gold-dark">
                          <Plus className="w-4 h-4" />
                        </button>
                      </label>
                      {(formData.excluded_tr || []).map((item, idx) => (
                        <div key={idx} className="flex gap-2 mb-2">
                          <input
                            type="text"
                            value={item}
                            onChange={(e) => updateListItem('excluded_tr', idx, e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                            placeholder="Öğle yemeği"
                          />
                          <button type="button" onClick={() => removeListItem('excluded_tr', idx)} className="text-red-500 hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center justify-between">
                        <span>الخدمات غير المشمولة (AR)</span>
                        <button type="button" onClick={() => addListItem('excluded_ar')} className="text-gold hover:text-gold-dark">
                          <Plus className="w-4 h-4" />
                        </button>
                      </label>
                      {(formData.excluded_ar || []).map((item, idx) => (
                        <div key={idx} className="flex gap-2 mb-2">
                          <input
                            type="text"
                            value={item}
                            onChange={(e) => updateListItem('excluded_ar', idx, e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                            dir="rtl"
                            placeholder="وجبة الغداء"
                          />
                          <button type="button" onClick={() => removeListItem('excluded_ar', idx)} className="text-red-500 hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Pricing Tab */}
              {activeTab === 'pricing' && (
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-gold/10 to-gold/5 p-6 rounded-lg">
                    <h4 className="font-bold text-navy mb-4 flex items-center gap-2">
                      <DollarSign className="w-5 h-5" />
                      Kişi Başı Fiyatlandırma
                    </h4>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          2 Kişilik Oda ($/Kişi)
                        </label>
                        <input
                          type="number"
                          value={formData.price_2_person}
                          onChange={(e) => setFormData({ ...formData, price_2_person: parseInt(e.target.value) })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                          placeholder="2850"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          3 Kişilik Oda ($/Kişi)
                        </label>
                        <input
                          type="number"
                          value={formData.price_3_person}
                          onChange={(e) => setFormData({ ...formData, price_3_person: parseInt(e.target.value) })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                          placeholder="2350"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          4 Kişilik Oda ($/Kişi)
                        </label>
                        <input
                          type="number"
                          value={formData.price_4_person}
                          onChange={(e) => setFormData({ ...formData, price_4_person: parseInt(e.target.value) })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                          placeholder="1950"
                        />
                      </div>
                    </div>
                    <div className="mt-4 p-4 bg-white rounded-lg">
                      <p className="text-sm text-gray-600">
                        <strong>Not:</strong> Fiyatlar Amerikan Doları ($) cinsinden girilmelidir. Oda paylaşımına göre kişi başı fiyat değişir.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Itinerary Tab */}
              {activeTab === 'itinerary' && (
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-navy">Günlük Program (Türkçe)</h4>
                      <button type="button" onClick={() => addItineraryDay('tr')} className="flex items-center gap-1 text-gold hover:text-gold-dark">
                        <Plus className="w-4 h-4" />
                        Gün Ekle
                      </button>
                    </div>
                    {(formData.itinerary_tr || []).map((day, idx) => (
                      <div key={idx} className="bg-gray-50 p-4 rounded-lg mb-3">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="bg-gold text-white w-8 h-8 rounded-full flex items-center justify-center font-bold">
                            {day.day}
                          </span>
                          <input
                            type="text"
                            value={day.title}
                            onChange={(e) => updateItinerary('tr', idx, 'title', e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                            placeholder="İstanbul - Cidde Uçuşu"
                          />
                        </div>
                        <textarea
                          value={day.description}
                          onChange={(e) => updateItinerary('tr', idx, 'description', e.target.value)}
                          rows={2}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                          placeholder="Havalimanında buluşma ve Cidde'ye hareket..."
                        />
                      </div>
                    ))}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-navy">البرنامج اليومي (عربي)</h4>
                      <button type="button" onClick={() => addItineraryDay('ar')} className="flex items-center gap-1 text-gold hover:text-gold-dark">
                        <Plus className="w-4 h-4" />
                        إضافة يوم
                      </button>
                    </div>
                    {(formData.itinerary_ar || []).map((day, idx) => (
                      <div key={idx} className="bg-gray-50 p-4 rounded-lg mb-3">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="bg-gold text-white w-8 h-8 rounded-full flex items-center justify-center font-bold">
                            {day.day}
                          </span>
                          <input
                            type="text"
                            value={day.title}
                            onChange={(e) => updateItinerary('ar', idx, 'title', e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                            dir="rtl"
                            placeholder="رحلة إسطنبول - جدة"
                          />
                        </div>
                        <textarea
                          value={day.description}
                          onChange={(e) => updateItinerary('ar', idx, 'description', e.target.value)}
                          rows={2}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                          dir="rtl"
                          placeholder="الالتقاء في المطار والمغادرة إلى جدة..."
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-6 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                İptal
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="flex items-center gap-2 bg-gold hover:bg-gold-dark text-white px-6 py-2 rounded-lg font-semibold transition-all"
              >
                <Save className="w-5 h-5" />
                {editingTour ? 'Güncelle' : 'Kaydet'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tour Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTours.map((tour) => (
          <div key={tour.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
            <div className="relative h-48">
              <img
                src={tour.image}
                alt={tour.title_tr}
                className="w-full h-full object-cover"
              />
              {tour.featured && (
                <div className="absolute top-3 left-3 bg-gold text-white px-3 py-1 rounded-full text-xs font-bold">
                  Öne Çıkan
                </div>
              )}
              <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold ${
                tour.isActive ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'
              }`}>
                {tour.isActive ? 'Aktif' : 'Pasif'}
              </div>
            </div>
            
            <div className="p-5">
              <div className="mb-3">
                <span className="text-xs font-semibold text-gold bg-gold/10 px-2 py-1 rounded">
                  {tour.category}
                </span>
              </div>
              
              <h3 className="text-lg font-bold text-navy mb-2">{tour.title_tr}</h3>
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">{tour.description_tr}</p>
              
              <div className="space-y-2 mb-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gold" />
                  <span>{tour.days} Gün / {tour.nights} Gece</span>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-gold" />
                  <div className="flex flex-col">
                    <span className="font-bold text-navy">${tour.price_2_person} - ${tour.price_4_person}</span>
                    <span className="text-xs text-gray-500">Kişi başı fiyat</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(tour)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                >
                  <Edit className="w-4 h-4" />
                  Düzenle
                </button>
                <button
                  onClick={() => toggleActive(tour.id)}
                  className="p-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
                  title={tour.isActive ? 'Pasif yap' : 'Aktif yap'}
                >
                  {tour.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => handleDelete(tour.id)}
                  className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                  title="Sil"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
