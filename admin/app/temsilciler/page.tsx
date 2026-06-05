'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save, X, MapPin, Phone, Mail, User } from 'lucide-react';

interface Representative {
  id?: number;
  city: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  image?: string;
  order: number;
  isActive: boolean;
}

export default function TemsilcilerPage() {
  const [representatives, setRepresentatives] = useState<Representative[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Representative>({
    city: '',
    name: '',
    phone: '',
    email: '',
    address: '',
    image: '',
    order: 0,
    isActive: true,
  });

  useEffect(() => {
    fetchRepresentatives();
  }, []);

  const fetchRepresentatives = async () => {
    try {
      const res = await fetch('/api/representatives');
      const data = await res.json();
      if (Array.isArray(data)) {
        setRepresentatives(data);
      } else {
        console.error('API yanıtı array değil:', data);
        setRepresentatives([]);
      }
    } catch (error) {
      console.error('Temsilciler yüklenirken hata:', error);
      setRepresentatives([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form gönderiliyor:', formData);
    try {
      const response = editingId 
        ? await fetch(`/api/representatives/${editingId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData),
          })
        : await fetch('/api/representatives', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData),
          });
      
      const result = await response.json();
      console.log('API yanıtı:', result);
      
      if (!response.ok) {
        throw new Error(result.error || 'Kayıt başarısız');
      }
      
      fetchRepresentatives();
      resetForm();
      alert('Temsilci başarıyla kaydedildi!');
    } catch (error) {
      console.error('Kayıt hatası:', error);
      alert('Kayıt sırasında bir hata oluştu: ' + (error as Error).message);
    }
  };

  const handleEdit = (rep: Representative) => {
    setFormData(rep);
    setEditingId(rep.id || null);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Bu temsilciyi silmek istediğinizden emin misiniz?')) {
      try {
        await fetch(`/api/representatives/${id}`, {
          method: 'DELETE',
        });
        fetchRepresentatives();
      } catch (error) {
        console.error('Silme hatası:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      city: '',
      name: '',
      phone: '',
      email: '',
      address: '',
      image: '',
      order: 0,
      isActive: true,
    });
    setEditingId(null);
    setShowForm(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Yükleniyor...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Bölge Temsilcileri</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
        >
          <Plus className="h-5 w-5" />
          Yeni Temsilci Ekle
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">
                {editingId ? 'Temsilci Düzenle' : 'Yeni Temsilci Ekle'}
              </h2>
              <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* İl */}
              <div>
                <label className="block text-sm font-medium mb-2">İl *</label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full p-3 border rounded-lg"
                  placeholder="Örn: Istanbul, Ankara"
                />
              </div>

              {/* Temsilci Adı */}
              <div>
                <label className="block text-sm font-medium mb-2">Temsilci Adı *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-3 border rounded-lg"
                  placeholder="Örn: Ahmet Yılmaz"
                />
              </div>

              {/* Telefon */}
              <div>
                <label className="block text-sm font-medium mb-2">Telefon *</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full p-3 border rounded-lg"
                  placeholder="+90 212 555 0101"
                />
              </div>

              {/* E-posta */}
              <div>
                <label className="block text-sm font-medium mb-2">E-posta *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full p-3 border rounded-lg"
                  placeholder="istanbul@ipekci.com"
                />
              </div>

              {/* Adres */}
              <div>
                <label className="block text-sm font-medium mb-2">Adres *</label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full p-3 border rounded-lg"
                  placeholder="Örn: Fatih, İstanbul"
                />
              </div>

              {/* Görsel URL */}
              <div>
                <label className="block text-sm font-medium mb-2">Görsel URL</label>
                <input
                  type="text"
                  value={formData.image || ''}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  className="w-full p-3 border rounded-lg"
                  placeholder="Örn: /images/representatives/ahmet.jpg"
                />
              </div>

              {/* Sıra */}
              <div>
                <label className="block text-sm font-medium mb-2">Sıra</label>
                <input
                  type="number"
                  value={formData.order}
                  onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                  className="w-full p-3 border rounded-lg"
                />
              </div>

              {/* Aktif */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4"
                />
                <label htmlFor="isActive" className="text-sm font-medium">
                  Aktif
                </label>
              </div>

              {/* Butonlar */}
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2"
                >
                  <Save className="h-5 w-5" />
                  Kaydet
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300"
                >
                  İptal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Liste */}
      <div className="grid gap-6">
        {representatives.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <p className="text-gray-500">Henüz temsilci eklenmemiş.</p>
          </div>
        ) : (
          representatives.map((rep) => (
            <div
              key={rep.id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow border-l-4 border-navy"
            >
              <div className="flex justify-between items-start gap-6">
                {/* Sol Taraf - Görsel */}
                {rep.image && (
                  <div className="flex-shrink-0">
                    <img
                      src={rep.image}
                      alt={rep.name}
                      className="w-24 h-24 rounded-full object-cover border-3 border-gold shadow-md"
                    />
                  </div>
                )}

                {/* Orta - Bilgiler */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-4">
                    <h3 className="text-2xl font-bold text-navy">{rep.city}</h3>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        rep.isActive
                          ? 'bg-gold bg-opacity-10 text-gold'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {rep.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 text-gray-700">
                      <User className="h-5 w-5 text-gold" />
                      <span className="font-medium">{rep.name}</span>
                    </div>
                    <a 
                      href={`tel:${rep.phone}`}
                      className="flex items-center gap-2 text-gray-700 hover:text-navy transition-colors cursor-pointer"
                    >
                      <Phone className="h-5 w-5 text-navy" />
                      <span className="hover:underline">{rep.phone}</span>
                    </a>
                    <a 
                      href={`mailto:${rep.email}`}
                      className="flex items-center gap-2 text-gray-700 hover:text-navy transition-colors cursor-pointer"
                    >
                      <Mail className="h-5 w-5 text-gold" />
                      <span className="hover:underline">{rep.email}</span>
                    </a>
                    <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(rep.address + ', ' + rep.city)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-gray-700 hover:text-navy transition-colors cursor-pointer"
                    >
                      <MapPin className="h-5 w-5 text-navy" />
                      <span className="hover:underline">{rep.address}</span>
                    </a>
                  </div>
                </div>

                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleEdit(rep)}
                    className="p-2 bg-navy bg-opacity-10 text-navy rounded-lg hover:bg-opacity-20 transition-colors"
                  >
                    <Edit2 className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(rep.id!)}
                    className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
