'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save, X, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';

interface GalleryItem {
  id?: number;
  title_tr: string;
  title_ar: string;
  description_tr: string;
  description_ar: string;
  image: string;
  category: string;
  order: number;
  isActive: boolean;
}

export default function GaleriPage() {
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [categories, setCategories] = useState<{ value: string; label: string }[]>([]);
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [formData, setFormData] = useState<GalleryItem>({
    title_tr: '',
    title_ar: '',
    description_tr: '',
    description_ar: '',
    image: '',
    category: '',
    order: 0,
    isActive: true,
  });

  useEffect(() => {
    fetchGallery();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/gallery/categories');
      const data = await res.json();
      if (Array.isArray(data)) {
        setCategories(data);
        // İlk kategoriyi varsayılan olarak ayarla
        if (data.length > 0 && !formData.category) {
          setFormData(prev => ({ ...prev, category: data[0].value }));
        }
      }
    } catch (error) {
      console.error('Kategoriler yüklenirken hata:', error);
    }
  };

  const fetchGallery = async () => {
    try {
      const res = await fetch('/api/gallery');
      const data = await res.json();
      if (Array.isArray(data)) {
        setGallery(data);
      } else {
        setGallery([]);
      }
    } catch (error) {
      console.error('Galeri yüklenirken hata:', error);
      setGallery([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Yeni kategori ekleniyorsa kontrol
    if (showNewCategoryInput && !newCategoryName.trim()) {
      alert('Lütfen kategori adı girin!');
      return;
    }

    // Kategori kontrolü
    if (!formData.category) {
      alert('Lütfen kategori seçin veya yeni kategori ekleyin!');
      return;
    }

    console.log('Kaydedilecek veri:', formData);
    
    try {
      if (editingId) {
        const res = await fetch(`/api/gallery/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });

        if (!res.ok) throw new Error('Güncelleme başarısız');
        alert('Görsel güncellendi!');
      } else {
        const res = await fetch('/api/gallery', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });

        if (!res.ok) {
          const error = await res.json();
          throw new Error(error.error || 'Ekleme başarısız');
        }
        alert('Görsel eklendi!');
      }

      // Kategorileri yeniden yükle (yeni kategori eklendiyse listede görünsün)
      await fetchCategories();
      resetForm();
      fetchGallery();
    } catch (error: any) {
      console.error('Kayıt hatası:', error);
      alert(error.message || 'Bir hata oluştu');
    }
  };

  const handleEdit = (item: GalleryItem) => {
    setFormData(item);
    setEditingId(item.id || null);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bu görseli silmek istediğinizden emin misiniz?')) return;

    try {
      const res = await fetch(`/api/gallery/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Silme başarısız');
      alert('Görsel silindi!');
      fetchGallery();
    } catch (error) {
      alert('Silme sırasında bir hata oluştu');
    }
  };

  const resetForm = () => {
    setFormData({
      title_tr: '',
      title_ar: '',
      description_tr: '',
      description_ar: '',
      image: '',
      category: categories.length > 0 ? categories[0].value : '',
      order: 0,
      isActive: true,
    });
    setEditingId(null);
    setShowForm(false);
    setShowNewCategoryInput(false);
    setNewCategoryName('');
  };

  const filteredGallery = filterCategory === 'all' 
    ? gallery 
    : gallery.filter(item => item.category === filterCategory);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl">Yükleniyor...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-navy">Galeri Yönetimi</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-gold text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-gold/90 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Yeni Görsel
        </button>
      </div>

      {/* Kategori Filtresi */}
      <div className="mb-6 flex gap-3">
        <button
          onClick={() => setFilterCategory('all')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filterCategory === 'all'
              ? 'bg-navy text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Tümü ({gallery.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setFilterCategory(cat.value)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              filterCategory === cat.value
                ? 'bg-navy text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {cat.label} ({gallery.filter(g => g.category === cat.value).length})
          </button>
        ))}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-navy">
                {editingId ? 'Görseli Düzenle' : 'Yeni Görsel'}
              </h2>
              <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">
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
                  <label className="block text-sm font-semibold text-navy mb-2">
                    Başlık (Arapça) *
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

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-navy mb-2">
                    Açıklama (Türkçe)
                  </label>
                  <textarea
                    value={formData.description_tr}
                    onChange={(e) => setFormData({ ...formData, description_tr: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                    rows={2}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-navy mb-2">
                    Açıklama (Arapça)
                  </label>
                  <textarea
                    value={formData.description_ar}
                    onChange={(e) => setFormData({ ...formData, description_ar: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                    rows={2}
                    dir="rtl"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-navy mb-2">
                    Görsel URL *
                  </label>
                  <input
                    type="text"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                    placeholder="https://..."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">
                    Kategori *
                  </label>
                  {categories.length === 0 ? (
                    <div className="w-full px-4 py-2 border border-yellow-300 bg-yellow-50 rounded-lg text-sm text-yellow-800">
                      Kategori bulunmuyor. Önce admin panelden aktif tur ekleyin.
                    </div>
                  ) : (
                    <>
                      <select
                        value={showNewCategoryInput ? '__new__' : formData.category}
                        onChange={(e) => {
                          if (e.target.value === '__new__') {
                            setShowNewCategoryInput(true);
                            setFormData({ ...formData, category: '' });
                          } else {
                            setShowNewCategoryInput(false);
                            setNewCategoryName('');
                            setFormData({ ...formData, category: e.target.value });
                          }
                        }}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                      >
                        {categories.map((cat) => (
                          <option key={cat.value} value={cat.value}>
                            {cat.label}
                          </option>
                        ))}
                        <option value="__new__">➕ Yeni Kategori Ekle...</option>
                      </select>
                      
                      {showNewCategoryInput && (
                        <div className="mt-3 p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-3">
                          <div>
                            <label className="block text-sm font-semibold text-navy mb-2">
                              Yeni Kategori Adı *
                            </label>
                            <input
                              type="text"
                              value={newCategoryName}
                              onChange={(e) => {
                                const value = e.target.value;
                                setNewCategoryName(value);
                                // Türkçe karakterleri URL-friendly yap
                                const urlFriendly = value
                                  .toLowerCase()
                                  .replace(/ü/g, 'u')
                                  .replace(/ş/g, 's')
                                  .replace(/ı/g, 'i')
                                  .replace(/ğ/g, 'g')
                                  .replace(/ç/g, 'c')
                                  .replace(/ö/g, 'o')
                                  .replace(/\s+/g, '-')
                                  .replace(/[^a-z0-9-]/g, '');
                                setFormData({ ...formData, category: urlFriendly });
                              }}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                              placeholder="Örn: Termal Turları, Yaz Tatili"
                              required
                            />
                            {newCategoryName && (
                              <p className="text-xs text-gray-500 mt-1">
                                Kategori değeri: <span className="font-mono text-navy">{formData.category}</span>
                              </p>
                            )}
                          </div>
                          <div className="flex gap-2 mt-2">
                            <button
                              type="button"
                              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                              onClick={async () => {
                                if (!newCategoryName.trim()) {
                                  alert('Lütfen kategori adı girin!');
                                  return;
                                }
                                // Kategori ekleme API çağrısı
                                try {
                                  const urlFriendly = newCategoryName
                                    .toLowerCase()
                                    .replace(/ü/g, 'u')
                                    .replace(/ş/g, 's')
                                    .replace(/ı/g, 'i')
                                    .replace(/ğ/g, 'g')
                                    .replace(/ç/g, 'c')
                                    .replace(/ö/g, 'o')
                                    .replace(/\s+/g, '-')
                                    .replace(/[^a-z0-9-]/g, '');
                                  const res = await fetch('/api/gallery/categories', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ label: newCategoryName, value: urlFriendly }),
                                  });
                                  if (!res.ok) throw new Error('Kategori eklenemedi');
                                  await fetchCategories();
                                  setShowNewCategoryInput(false);
                                  setNewCategoryName('');
                                  setFormData({ ...formData, category: urlFriendly });
                                  alert('Kategori başarıyla eklendi!');
                                } catch (err) {
                                  alert('Kategori eklenirken hata oluştu');
                                }
                              }}
                            >
                              Kategori Ekle
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowNewCategoryInput(false);
                                setNewCategoryName('');
                                setFormData({ ...formData, category: categories.length > 0 ? categories[0].value : '' });
                              }}
                              className="text-sm text-gray-600 hover:text-gray-800 underline"
                            >
                              İptal - Mevcut kategorilerden seç
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    {showNewCategoryInput 
                      ? 'Yeni kategori eklenecek. Bu kategori tüm galeri filtrelerinde görünecek.' 
                      : 'Kategoriler tur yönetiminden otomatik olarak alınır veya yeni kategori ekleyebilirsiniz'}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">
                    Sıralama
                  </label>
                  <input
                    type="number"
                    value={formData.order}
                    onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                  />
                </div>

                <div className="flex items-center">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="w-5 h-5 text-gold rounded focus:ring-gold"
                    />
                    <span className="text-sm font-semibold text-navy">Aktif</span>
                  </label>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-gold text-white px-6 py-3 rounded-lg font-semibold hover:bg-gold/90 transition-colors flex items-center justify-center gap-2"
                >
                  <Save className="w-5 h-5" />
                  {editingId ? 'Güncelle' : 'Kaydet'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                >
                  İptal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Galeri Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredGallery.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            {filterCategory === 'all' 
              ? 'Henüz görsel eklenmemiş' 
              : 'Bu kategoride görsel bulunmamaktadır'}
          </div>
        ) : (
          filteredGallery.map((item) => (
            <div key={item.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
              <div className="relative h-48 bg-gray-200">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.title_tr}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="h-full flex items-center justify-center">
                    <ImageIcon className="w-12 h-12 text-gray-400" />
                  </div>
                )}
                <span
                  className={`absolute top-2 right-2 px-3 py-1 rounded-full text-xs font-semibold ${
                    item.isActive
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {item.isActive ? 'Aktif' : 'Pasif'}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-navy mb-1 truncate">{item.title_tr}</h3>
                <p className="text-xs text-gray-500 mb-3">
                  {categories.find(c => c.value === item.category)?.label}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-gray-500">Sıra: {item.order}</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(item)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Düzenle"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => item.id && handleDelete(item.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
