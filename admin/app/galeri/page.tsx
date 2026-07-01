'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Plus, Edit2, Trash2, Save, X, Image as ImageIcon, Upload, Loader2 } from 'lucide-react';
import Image from 'next/image';

// Tur kaynaklı kategoriler silinemez — bunlar turlardan otomatik geliyor
const TOUR_SOURCE_HINT = 'Tur kaynaklı kategoriler silinemez';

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

interface UploadingFile {
  name: string;
  status: 'uploading' | 'done' | 'error';
  url?: string;
  error?: string;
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

  // Toplu yükleme durumu
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Toplu silme
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  // Düzenleme formu (tek görsel)
  const [editFormData, setEditFormData] = useState<GalleryItem>({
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
      const res = await fetch('/admin/api/gallery/categories');
      const data = await res.json();
      if (Array.isArray(data)) {
        setCategories(data);
        if (data.length > 0) {
          setSelectedCategory(prev => prev || data[0].value);
          setEditFormData(prev => ({ ...prev, category: prev.category || data[0].value }));
        }
      }
    } catch (error) {
      console.error('Kategoriler yüklenirken hata:', error);
    }
  };

  const fetchGallery = async () => {
    try {
      const res = await fetch('/admin/api/gallery');
      const data = await res.json();
      setGallery(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Galeri yüklenirken hata:', error);
      setGallery([]);
    } finally {
      setLoading(false);
    }
  };

  // Tek dosya yükleme (upload API'ye)
  const uploadFile = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', 'gallery');

    const response = await fetch('/admin/api/upload', {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Yükleme başarısız');
    return result.url;
  };

  // Toplu görsel yükleme
  const handleBulkUpload = useCallback(async (files: FileList | File[]) => {
    if (!selectedCategory) {
      alert('Lütfen önce kategori seçin!');
      return;
    }

    const fileArray = Array.from(files);
    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    const valid = fileArray.filter(f => allowed.includes(f.type) && f.size <= 5 * 1024 * 1024);

    if (valid.length === 0) {
      alert('Geçerli görsel bulunamadı. PNG, JPG veya WebP, maks. 5MB.');
      return;
    }

    setIsUploading(true);
    setUploadingFiles(valid.map(f => ({ name: f.name, status: 'uploading' })));

    const uploadedUrls: string[] = [];

    for (let i = 0; i < valid.length; i++) {
      const file = valid[i];
      try {
        const url = await uploadFile(file);
        uploadedUrls.push(url);
        setUploadingFiles(prev =>
          prev.map((u, idx) => idx === i ? { ...u, status: 'done', url } : u)
        );
      } catch (err: any) {
        setUploadingFiles(prev =>
          prev.map((u, idx) => idx === i ? { ...u, status: 'error', error: err.message } : u)
        );
      }
    }

    // Başarıyla yüklenen görselleri toplu kaydet
    if (uploadedUrls.length > 0) {
      try {
        const res = await fetch('/admin/api/gallery', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            images: uploadedUrls,
            category: selectedCategory,
            order: 0,
            isActive: true,
          }),
        });
        if (!res.ok) throw new Error('Galeri kaydedilemedi');
        await fetchGallery();
        alert(`✅ ${uploadedUrls.length} görsel başarıyla yüklendi!`);
      } catch (err: any) {
        alert('❌ Görseller yüklendi fakat galeri kaydedilemedi: ' + err.message);
      }
    }

    setIsUploading(false);
    setUploadingFiles([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [selectedCategory]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length > 0) {
      handleBulkUpload(e.dataTransfer.files);
    }
  }, [handleBulkUpload]);

  // Düzenleme kaydet
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;

    try {
      const res = await fetch(`/admin/api/gallery/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData),
      });
      if (!res.ok) throw new Error('Güncelleme başarısız');
      alert('Görsel güncellendi!');
      resetEdit();
      fetchGallery();
    } catch (error: any) {
      alert(error.message || 'Bir hata oluştu');
    }
  };

  const handleEdit = (item: GalleryItem) => {
    setEditFormData(item);
    setEditingId(item.id || null);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bu görseli silmek istediğinizden emin misiniz?')) return;
    try {
      const res = await fetch(`/admin/api/gallery/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Silme başarısız');
      setSelectedIds(prev => { const s = new Set(prev); s.delete(id); return s; });
      fetchGallery();
    } catch {
      alert('Silme sırasında bir hata oluştu');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    if (!confirm(`Seçili ${selectedIds.size} görseli silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.`)) return;
    try {
      const res = await fetch('/admin/api/gallery', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: Array.from(selectedIds) }),
      });
      if (!res.ok) throw new Error('Silme başarısız');
      setSelectedIds(new Set());
      await fetchGallery();
      alert(`✅ ${selectedIds.size} görsel silindi.`);
    } catch {
      alert('❌ Silme sırasında bir hata oluştu');
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => {
      const s = new Set(prev);
      s.has(id) ? s.delete(id) : s.add(id);
      return s;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredGallery.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredGallery.map(i => i.id!).filter(Boolean)));
    }
  };

  const resetEdit = () => {
    setEditFormData({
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
      </div>

      {/* Toplu Yükleme Paneli */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <h2 className="text-lg font-bold text-navy mb-4">Görsel Yükle</h2>

        {/* Kategori seçimi */}
        <div className="mb-4">
          <label className="block text-sm font-semibold text-navy mb-2">Kategori *</label>
          <div className="flex gap-3 items-start">
            {categories.length === 0 ? (
              <div className="flex-1 px-4 py-2 border border-yellow-300 bg-yellow-50 rounded-lg text-sm text-yellow-800">
                Kategori bulunmuyor. Önce admin panelden aktif tur ekleyin.
              </div>
            ) : (
              <select
                value={showNewCategoryInput ? '__new__' : selectedCategory}
                onChange={(e) => {
                  if (e.target.value === '__new__') {
                    setShowNewCategoryInput(true);
                    setSelectedCategory('');
                  } else {
                    setShowNewCategoryInput(false);
                    setNewCategoryName('');
                    setSelectedCategory(e.target.value);
                  }
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
              >
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
                <option value="__new__">➕ Yeni Kategori Ekle...</option>
              </select>
            )}
          </div>

          {showNewCategoryInput && (
            <div className="mt-3 p-4 bg-blue-50 border border-blue-200 rounded-lg space-y-3">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => {
                  const value = e.target.value;
                  setNewCategoryName(value);
                  const urlFriendly = value
                    .toLowerCase()
                    .replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ı/g, 'i')
                    .replace(/ğ/g, 'g').replace(/ç/g, 'c').replace(/ö/g, 'o')
                    .replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
                  setSelectedCategory(urlFriendly);
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                placeholder="Örn: Termal Turları, Yaz Tatili"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                  onClick={async () => {
                    if (!newCategoryName.trim()) { alert('Lütfen kategori adı girin!'); return; }
                    const urlFriendly = newCategoryName
                      .toLowerCase()
                      .replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ı/g, 'i')
                      .replace(/ğ/g, 'g').replace(/ç/g, 'c').replace(/ö/g, 'o')
                      .replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
                    try {
                      const res = await fetch('/admin/api/gallery/categories', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ label: newCategoryName, value: urlFriendly }),
                      });
                      if (!res.ok) throw new Error('Kategori eklenemedi');
                      await fetchCategories();
                      setShowNewCategoryInput(false);
                      setNewCategoryName('');
                      setSelectedCategory(urlFriendly);
                      alert('Kategori başarıyla eklendi!');
                    } catch { alert('Kategori eklenirken hata oluştu'); }
                  }}
                >
                  Kategori Ekle
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowNewCategoryInput(false);
                    setNewCategoryName('');
                    setSelectedCategory(categories.length > 0 ? categories[0].value : '');
                  }}
                  className="text-sm text-gray-600 hover:text-gray-800 underline"
                >
                  İptal
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sürükle-bırak alanı */}
        <div
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${
            dragOver
              ? 'border-gold bg-gold/5 scale-[1.01]'
              : 'border-gray-300 hover:border-gold/60 hover:bg-gray-50'
          } ${isUploading ? 'pointer-events-none opacity-70' : ''}`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/jpg,image/webp"
            multiple
            onChange={(e) => e.target.files && handleBulkUpload(e.target.files)}
            className="hidden"
          />

          {isUploading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-12 h-12 text-gold animate-spin" />
              <p className="text-sm font-semibold text-gray-700">Görseller yükleniyor...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center">
                <Upload className="w-8 h-8 text-gold" />
              </div>
              <div>
                <p className="text-base font-semibold text-gray-700">
                  Görselleri sürükleyip bırakın veya tıklayarak seçin
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  PNG, JPG, WebP • Maks. 5MB • Birden fazla görsel seçebilirsiniz
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Yükleme İlerlemesi */}
        {uploadingFiles.length > 0 && (
          <div className="mt-4 space-y-2">
            {uploadingFiles.map((f, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-200">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-700 truncate">{f.name}</p>
                  {f.error && <p className="text-xs text-red-500">{f.error}</p>}
                </div>
                {f.status === 'uploading' && <Loader2 className="w-4 h-4 text-gold animate-spin flex-shrink-0" />}
                {f.status === 'done' && <span className="text-xs text-green-600 font-semibold flex-shrink-0">✓ Yüklendi</span>}
                {f.status === 'error' && <span className="text-xs text-red-500 font-semibold flex-shrink-0">✗ Hata</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Kategori Filtresi */}
      <div className="mb-6 flex gap-3 flex-wrap items-center">
        <button
          onClick={() => setFilterCategory('all')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filterCategory === 'all' ? 'bg-navy text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Tümü ({gallery.length})
        </button>
        {categories.map((cat) => (
          <div key={cat.value} className="flex items-center gap-1">
            <button
              onClick={() => setFilterCategory(cat.value)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filterCategory === cat.value ? 'bg-navy text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {cat.label} ({gallery.filter(g => g.category === cat.value).length})
            </button>
            <button
              onClick={async () => {
                if (!confirm(`"${cat.label}" kategorisini silmek istediğinizden emin misiniz?\n\n⚠️ Bu kategorideki TÜM görseller de silinecek!`)) return;
                try {
                  const res = await fetch(`/admin/api/gallery/categories?value=${encodeURIComponent(cat.value)}`, { method: 'DELETE' });
                  if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.error || 'Silinemedi');
                  }
                  alert(`✅ "${cat.label}" kategorisi ve içindeki görseller silindi.`);
                  setSelectedIds(new Set());
                  fetchCategories();
                  fetchGallery();
                } catch (err: any) {
                  alert('❌ ' + err.message);
                }
              }}
              className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title={`"${cat.label}" kategorisini sil`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Toplu Silme Araç Çubuğu */}
      {filteredGallery.length > 0 && (
        <div className="mb-4 flex items-center justify-between gap-4">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={selectedIds.size === filteredGallery.length && filteredGallery.length > 0}
              onChange={toggleSelectAll}
              className="w-4 h-4 text-gold rounded focus:ring-gold"
            />
            <span className="text-sm text-gray-600">
              {selectedIds.size === 0
                ? 'Tümünü Seç'
                : `${selectedIds.size} görsel seçildi`}
            </span>
          </label>

          {selectedIds.size > 0 && (
            <button
              onClick={handleBulkDelete}
              className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-semibold"
            >
              <Trash2 className="w-4 h-4" />
              {selectedIds.size} Görseli Sil
            </button>
          )}
        </div>
      )}

      {/* Galeri Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredGallery.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            {filterCategory === 'all' ? 'Henüz görsel eklenmemiş' : 'Bu kategoride görsel bulunmamaktadır'}
          </div>
        ) : (
          filteredGallery.map((item) => (
            <div
              key={item.id}
              className={`bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow relative ${
                item.id && selectedIds.has(item.id) ? 'ring-2 ring-gold' : ''
              }`}
            >
              {/* Checkbox overlay */}
              <div
                className="absolute top-2 left-2 z-10"
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  type="checkbox"
                  checked={item.id ? selectedIds.has(item.id) : false}
                  onChange={() => item.id && toggleSelect(item.id)}
                  className="w-4 h-4 text-gold rounded focus:ring-gold cursor-pointer"
                />
              </div>

              <div className="relative h-48 bg-gray-200">
                {item.image ? (
                  <Image src={item.image} alt="Galeri görseli" fill className="object-cover" />
                ) : (
                  <div className="h-full flex items-center justify-center">
                    <ImageIcon className="w-12 h-12 text-gray-400" />
                  </div>
                )}
                <span
                  className={`absolute top-2 right-2 px-3 py-1 rounded-full text-xs font-semibold ${
                    item.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {item.isActive ? 'Aktif' : 'Pasif'}
                </span>
              </div>
              <div className="p-4">
                <p className="text-xs text-gray-500 mb-3">
                  {categories.find(c => c.value === item.category)?.label || item.category}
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

      {/* Düzenleme Modalı */}
      {showForm && editingId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-navy">Görseli Düzenle</h2>
              <button onClick={resetEdit} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              {/* Görsel önizleme */}
              {editFormData.image && (
                <div className="relative w-full h-48 rounded-lg overflow-hidden">
                  <Image src={editFormData.image} alt="Görsel" fill className="object-cover" />
                </div>
              )}

              {/* Kategori */}
              <div>
                <label className="block text-sm font-semibold text-navy mb-2">Kategori</label>
                <select
                  value={editFormData.category}
                  onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                >
                  {categories.map((cat) => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>

              {/* Sıralama */}
              <div>
                <label className="block text-sm font-semibold text-navy mb-2">Sıralama</label>
                <input
                  type="number"
                  value={editFormData.order}
                  onChange={(e) => setEditFormData({ ...editFormData, order: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                />
              </div>

              {/* Aktif */}
              <div className="flex items-center">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editFormData.isActive}
                    onChange={(e) => setEditFormData({ ...editFormData, isActive: e.target.checked })}
                    className="w-5 h-5 text-gold rounded focus:ring-gold"
                  />
                  <span className="text-sm font-semibold text-navy">Aktif</span>
                </label>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-gold text-white px-6 py-3 rounded-lg font-semibold hover:bg-gold/90 transition-colors flex items-center justify-center gap-2"
                >
                  <Save className="w-5 h-5" />
                  Güncelle
                </button>
                <button
                  type="button"
                  onClick={resetEdit}
                  className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                >
                  İptal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
