'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save, X, ArrowUp, ArrowDown } from 'lucide-react';

interface TeamMember {
  id?: number;
  name: string;
  position_tr: string;
  position_ar: string;
  bio_tr: string;
  bio_ar: string;
  image: string;
  order: number;
  isActive: boolean;
}

export default function EkipPage() {
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<TeamMember>({
    name: '',
    position_tr: '',
    position_ar: '',
    bio_tr: '',
    bio_ar: '',
    image: '',
    order: 0,
    isActive: true,
  });

  useEffect(() => {
    fetchTeam();
  }, []);

  const fetchTeam = async () => {
    try {
      const res = await fetch('/api/team');
      const data = await res.json();
      // API yanıtının array olduğundan emin ol
      if (Array.isArray(data)) {
        setTeam(data);
      } else {
        console.error('API yanıtı array değil:', data);
        setTeam([]);
      }
    } catch (error) {
      console.error('Ekip yüklenirken hata:', error);
      setTeam([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingId) {
        // Güncelle
        const res = await fetch(`/api/team/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });

        if (!res.ok) throw new Error('Güncelleme başarısız');
        
        alert('Ekip üyesi güncellendi!');
      } else {
        // Yeni ekle
        const res = await fetch('/api/team', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });

        if (!res.ok) {
          const error = await res.json();
          throw new Error(error.error || 'Ekleme başarısız');
        }
        
        alert('Ekip üyesi eklendi!');
      }

      resetForm();
      fetchTeam();
    } catch (error: any) {
      alert(error.message || 'Bir hata oluştu');
    }
  };

  const handleEdit = (member: TeamMember) => {
    setFormData(member);
    setEditingId(member.id || null);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bu ekip üyesini silmek istediğinizden emin misiniz?')) return;

    try {
      const res = await fetch(`/api/team/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Silme başarısız');

      alert('Ekip üyesi silindi!');
      fetchTeam();
    } catch (error) {
      alert('Silme sırasında bir hata oluştu');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      position_tr: '',
      position_ar: '',
      bio_tr: '',
      bio_ar: '',
      image: '',
      order: 0,
      isActive: true,
    });
    setEditingId(null);
    setShowForm(false);
  };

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
        <h1 className="text-3xl font-bold text-navy">Ekip Yönetimi</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-gold text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-gold/90 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Yeni Ekip Üyesi
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-navy">
                {editingId ? 'Ekip Üyesini Düzenle' : 'Yeni Ekip Üyesi'}
              </h2>
              <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-navy mb-2">
                    Ad Soyad *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">
                    Pozisyon (Türkçe) *
                  </label>
                  <input
                    type="text"
                    value={formData.position_tr}
                    onChange={(e) => setFormData({ ...formData, position_tr: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-navy mb-2">
                    Pozisyon (Arapça) *
                  </label>
                  <input
                    type="text"
                    value={formData.position_ar}
                    onChange={(e) => setFormData({ ...formData, position_ar: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                    dir="rtl"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-navy mb-2">
                    Biyografi (Türkçe)
                  </label>
                  <textarea
                    value={formData.bio_tr}
                    onChange={(e) => setFormData({ ...formData, bio_tr: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                    rows={3}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-navy mb-2">
                    Biyografi (Arapça)
                  </label>
                  <textarea
                    value={formData.bio_ar}
                    onChange={(e) => setFormData({ ...formData, bio_ar: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                    rows={3}
                    dir="rtl"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-navy mb-2">
                    Fotoğraf URL
                  </label>
                  <input
                    type="text"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent"
                    placeholder="https://..."
                  />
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

      {/* Ekip Listesi */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-navy text-white">
            <tr>
              <th className="px-6 py-4 text-left">Sıra</th>
              <th className="px-6 py-4 text-left">Fotoğraf</th>
              <th className="px-6 py-4 text-left">Ad Soyad</th>
              <th className="px-6 py-4 text-left">Pozisyon (TR)</th>
              <th className="px-6 py-4 text-left">Pozisyon (AR)</th>
              <th className="px-6 py-4 text-left">Durum</th>
              <th className="px-6 py-4 text-center">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {!Array.isArray(team) || team.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                  Henüz ekip üyesi eklenmemiş
                </td>
              </tr>
            ) : (
              team.map((member) => (
                <tr key={member.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-navy">
                    {member.order}
                  </td>
                  <td className="px-6 py-4">
                    {member.image ? (
                      <img
                        src={member.image}
                        alt={member.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                        <span className="text-gray-500 text-xs">Fotoğraf</span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 font-semibold text-navy">
                    {member.name}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {member.position_tr}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600" dir="rtl">
                    {member.position_ar}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        member.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {member.isActive ? 'Aktif' : 'Pasif'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleEdit(member)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Düzenle"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => member.id && handleDelete(member.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
