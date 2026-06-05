'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Eye, EyeOff, X } from 'lucide-react';
import Image from 'next/image';

interface Slider {
  id?: number;
  title_tr: string;
  title_ar: string;
  subtitle_tr: string | null;
  subtitle_ar: string | null;
  image: string;
  link: string | null;
  order: number;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export default function SliderManagement() {
  const [sliders, setSliders] = useState<Slider[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSlider, setEditingSlider] = useState<Slider | null>(null);
  const [activeTab, setActiveTab] = useState<'tr' | 'ar'>('tr');

  const [formData, setFormData] = useState<Partial<Slider>>({
    title_tr: '',
    title_ar: '',
    subtitle_tr: '',
    subtitle_ar: '',
    image: '',
    link: '',
    order: 0,
    isActive: true,
  });

  // Slider'ları yükle
  useEffect(() => {
    fetchSliders();
  }, []);

  const fetchSliders = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/sliders');
      if (response.ok) {
        const data = await response.json();
        setSliders(data);
      }
    } catch (error) {
      console.error('Slider\'lar yüklenirken hata:', error);
      alert('Slider\'lar yüklenirken bir hata oluştu!');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bu slider\'ı silmek istediğinizden emin misiniz?')) return;

    try {
      const response = await fetch(`/api/sliders/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setSliders(sliders.filter(s => s.id !== id));
        alert('Slider başarıyla silindi!');
      } else {
        alert('Slider silinirken bir hata oluştu!');
      }
    } catch (error) {
      console.error('Silme hatası:', error);
      alert('Slider silinirken bir hata oluştu!');
    }
  };

  const toggleActive = async (id: number) => {
    const slider = sliders.find(s => s.id === id);
    if (!slider) return;

    try {
      const response = await fetch(`/api/sliders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !slider.isActive }),
      });

      if (response.ok) {
        setSliders(sliders.map(s => 
          s.id === id ? { ...s, isActive: !s.isActive } : s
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
      const method = editingSlider ? 'PUT' : 'POST';
      const url = editingSlider ? `/api/sliders/${editingSlider.id}` : '/api/sliders';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const savedSlider = await response.json();
        
        if (editingSlider) {
          setSliders(sliders.map(s => s.id === editingSlider.id ? savedSlider : s));
          alert('Slider başarıyla güncellendi!');
        } else {
          setSliders([...sliders, savedSlider]);
          alert('Slider başarıyla eklendi!');
        }
        
        setIsFormOpen(false);
        setActiveTab('tr');
        fetchSliders();
      } else {
        const error = await response.json();
        alert('Kaydetme hatası: ' + (error.error || 'Bilinmeyen hata'));
      }
    } catch (error) {
      console.error('Kaydetme hatası:', error);
      alert('Slider kaydedilirken bir hata oluştu!');
    }
  };

  const handleEdit = (slider: Slider) => {
    setEditingSlider(slider);
    setFormData(slider);
    setIsFormOpen(true);
  };

  const handleAddNew = () => {
    setEditingSlider(null);
    setFormData({
      title_tr: '',
      title_ar: '',
      subtitle_tr: '',
      subtitle_ar: '',
      image: '',
      link: '',
      order: sliders.length,
      isActive: true,
    });
    setIsFormOpen(true);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Slider Yönetimi</h1>
          <p className="text-gray-600 mt-1">Ana sayfada görünen slider\'ları yönetin</p>
        </div>
        <button
          onClick={handleAddNew}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-5 w-5" />
          Yeni Slider
        </button>
      </div>

      {/* Slider Listesi */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Yükleniyor...</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {sliders.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg border-2 border-dashed">
              <p className="text-gray-500 text-lg">Henüz slider eklenmemiş</p>
              <button
                onClick={handleAddNew}
                className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
              >
                İlk slider\'ı ekleyin
              </button>
            </div>
          ) : (
            sliders.map((slider) => (
              <div
                key={slider.id}
                className="bg-white rounded-lg border p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex gap-4">
                  {/* Sıra */}
                  <div className="flex flex-col items-center justify-center gap-1 min-w-[60px]">
                    <span className="text-sm font-bold text-gray-600">#{slider.order}</span>
                  </div>

                  {/* Görsel */}
                  <div className="relative w-32 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                    {slider.image ? (
                      <Image
                        src={slider.image}
                        alt={slider.title_tr}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        Görsel Yok
                      </div>
                    )}
                  </div>

                  {/* İçerik */}
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-gray-900 mb-1">{slider.title_tr}</h3>
                    {slider.subtitle_tr && (
                      <p className="text-gray-600 text-sm mb-2">{slider.subtitle_tr}</p>
                    )}
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      {slider.link && (
                        <span className="flex items-center gap-1">
                          🔗 {slider.link}
                        </span>
                      )}
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        slider.isActive 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-gray-100 text-gray-700'
                      }`}>
                        {slider.isActive ? 'Aktif' : 'Pasif'}
                      </span>
                    </div>
                  </div>

                  {/* Aksiyonlar */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleActive(slider.id!)}
                      className={`p-2 rounded-lg transition-colors ${
                        slider.isActive
                          ? 'bg-green-100 text-green-700 hover:bg-green-200'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                      title={slider.isActive ? 'Pasif Yap' : 'Aktif Yap'}
                    >
                      {slider.isActive ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
                    </button>
                    <button
                      onClick={() => handleEdit(slider)}
                      className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                      title="Düzenle"
                    >
                      <Edit className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(slider.id!)}
                      className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                      title="Sil"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
              <h2 className="text-xl font-bold">
                {editingSlider ? 'Slider Düzenle' : 'Yeni Slider Ekle'}
              </h2>
              <button
                onClick={() => setIsFormOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              {/* Dil Sekmeleri */}
              <div className="flex gap-2 mb-6 border-b">
                <button
                  onClick={() => setActiveTab('tr')}
                  className={`px-4 py-2 font-medium transition-colors ${
                    activeTab === 'tr'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  🇹🇷 Türkçe
                </button>
                <button
                  onClick={() => setActiveTab('ar')}
                  className={`px-4 py-2 font-medium transition-colors ${
                    activeTab === 'ar'
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  🇸🇦 Arapça
                </button>
              </div>

              <div className="space-y-4">
                {/* Türkçe */}
                {activeTab === 'tr' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Başlık (Türkçe) *
                      </label>
                      <input
                        type="text"
                        value={formData.title_tr || ''}
                        onChange={(e) => setFormData({ ...formData, title_tr: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Alt Başlık (Türkçe)
                      </label>
                      <input
                        type="text"
                        value={formData.subtitle_tr || ''}
                        onChange={(e) => setFormData({ ...formData, subtitle_tr: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </>
                )}

                {/* Arapça */}
                {activeTab === 'ar' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Başlık (Arapça) *
                      </label>
                      <input
                        type="text"
                        value={formData.title_ar || ''}
                        onChange={(e) => setFormData({ ...formData, title_ar: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        dir="rtl"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Alt Başlık (Arapça)
                      </label>
                      <input
                        type="text"
                        value={formData.subtitle_ar || ''}
                        onChange={(e) => setFormData({ ...formData, subtitle_ar: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                        dir="rtl"
                      />
                    </div>
                  </>
                )}

                {/* Görsel URL */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Görsel URL *
                  </label>
                  <input
                    type="url"
                    value={formData.image || ''}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="https://example.com/image.jpg"
                    required
                  />
                  {formData.image && (
                    <div className="mt-2 relative w-full h-40 rounded-lg overflow-hidden bg-gray-100">
                      <Image
                        src={formData.image}
                        alt="Preview"
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                </div>

                {/* Link */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Link (İsteğe Bağlı)
                  </label>
                  <input
                    type="text"
                    value={formData.link || ''}
                    onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="/umre-turlari"
                  />
                </div>

                {/* Sıra */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sıra
                  </label>
                  <input
                    type="number"
                    value={formData.order || 0}
                    onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    min="0"
                  />
                </div>

                {/* Aktif */}
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive || false}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
                    Aktif
                  </label>
                </div>
              </div>

              <div className="flex gap-3 mt-6 pt-4 border-t">
                <button
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  İptal
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Kaydet
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
