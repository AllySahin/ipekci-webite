'use client';

import { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, Download, Upload, Phone, Mail, User, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import * as XLSX from 'xlsx';

interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  tourName: string | null;
  notes: string | null;
  source: string | null;
  isActive: boolean;
  createdAt: string;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [tourFilter, setTourFilter] = useState<string>('all');
  const [tours, setTours] = useState<string[]>([]);
  const [availableTours, setAvailableTours] = useState<{ id: number; title_tr: string }[]>([]);
  const [sortColumn, setSortColumn] = useState<keyof Customer | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    tourName: '',
    notes: '',
    source: 'manuel',
  });

  // Telefon numarasını formatla (0555) 123 45 67
  const formatPhoneInput = (value: string) => {
    // Sadece rakamları al
    const numbers = value.replace(/\D/g, '');
    
    // 0 ile başlamıyorsa ekle
    const withZero = numbers.startsWith('0') ? numbers : '0' + numbers;
    
    // Maksimum 11 rakam (0 + 10 rakam)
    const limited = withZero.substring(0, 11);
    
    // Format: (0555) 123 45 67
    if (limited.length <= 1) return limited;
    if (limited.length <= 4) return `(${limited}`;
    if (limited.length <= 7) return `(${limited.slice(0, 4)}) ${limited.slice(4)}`;
    if (limited.length <= 9) return `(${limited.slice(0, 4)}) ${limited.slice(4, 7)} ${limited.slice(7)}`;
    return `(${limited.slice(0, 4)}) ${limited.slice(4, 7)} ${limited.slice(7, 9)} ${limited.slice(9)}`;
  };

  // Telefon değişikliği
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneInput(e.target.value);
    setFormData({ ...formData, phone: formatted });
  };

  // Sıralama işlevi
  const handleSort = (column: keyof Customer) => {
    if (sortColumn === column) {
      // Aynı sütuna tıklandıysa yön değiştir
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // Yeni sütun seçildi
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  // Sıralama ikonu
  const getSortIcon = (column: keyof Customer) => {
    if (sortColumn !== column) {
      return <ArrowUpDown className="w-3 h-3 ml-1 text-gray-400" />;
    }
    return sortDirection === 'asc' 
      ? <ArrowUp className="w-3 h-3 ml-1 text-gold" />
      : <ArrowDown className="w-3 h-3 ml-1 text-gold" />;
  };

  // Müşterileri ve turları yükle
  useEffect(() => {
    fetchCustomers();
    fetchAvailableTours();
  }, []);

  // Turları çıkar
  useEffect(() => {
    const uniqueTours = Array.from(new Set(
      customers.map(c => c.tourName).filter(Boolean)
    )) as string[];
    setTours(uniqueTours.sort());
  }, [customers]);

  const fetchCustomers = async () => {
    try {
      const response = await fetch('/admin/api/customers');
      if (response.ok) {
        const data = await response.json();
        setCustomers(data);
      }
    } catch (error) {
      console.error('Müşteriler yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableTours = async () => {
    try {
      const response = await fetch('/admin/api/tours');
      if (response.ok) {
        const data = await response.json();
        setAvailableTours(data);
      }
    } catch (error) {
      console.error('Turlar yüklenirken hata:', error);
    }
  };

  // Müşteri ekle/güncelle
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Telefon numarasını temizle (sadece rakamlar)
    const cleanedPhone = formData.phone.replace(/\D/g, '');
    
    // Validasyon
    if (!formData.name.trim()) {
      alert('❌ Lütfen ad soyad giriniz');
      return;
    }
    
    if (cleanedPhone.length < 10) {
      alert('❌ Lütfen geçerli bir telefon numarası giriniz (10 rakam)');
      return;
    }
    
    try {
      const url = editingCustomer 
        ? `/admin/api/customers/${editingCustomer.id}` 
        : '/admin/api/customers';
      
      const method = editingCustomer ? 'PUT' : 'POST';

      // Gönderilecek veriyi hazırla
      const submitData = {
        ...formData,
        phone: cleanedPhone, // Temizlenmiş telefon numarası gönder
      };

      console.log('Gönderilen veri:', submitData);

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitData),
      });

      const result = await response.json();
      console.log('API yanıtı:', result);

      if (response.ok) {
        await fetchCustomers();
        setShowModal(false);
        resetForm();
        alert(editingCustomer ? '✅ Müşteri başarıyla güncellendi!' : '✅ Müşteri başarıyla kaydedildi!');
      } else {
        const errorMsg = result.error || result.message || 'Bilinmeyen bir hata oluştu';
        console.error('API Hatası:', errorMsg, 'Status:', response.status);
        alert('❌ Hata: ' + errorMsg);
      }
    } catch (error) {
      console.error('Kayıt hatası:', error);
      alert('❌ Bağlantı hatası: Sunucuya ulaşılamıyor. Lütfen internet bağlantınızı kontrol edin.');
    }
  };

  // Müşteri sil
  const handleDelete = async (id: number) => {
    if (!confirm('Bu müşteriyi silmek istediğinizden emin misiniz?')) return;

    try {
      const response = await fetch(`/admin/api/customers/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchCustomers();
        alert('Müşteri silindi');
      }
    } catch (error) {
      console.error('Silme hatası:', error);
    }
  };

  // Düzenleme modalını aç
  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      phone: customer.phone,
      email: customer.email || '',
      tourName: customer.tourName || '',
      notes: customer.notes || '',
      source: customer.source || 'manuel',
    });
    setShowModal(true);
  };

  // Form sıfırla
  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      email: '',
      tourName: '',
      notes: '',
      source: 'manuel',
    });
    setEditingCustomer(null);
  };

  // Excel örnek şablon indir
  const downloadSampleExcel = () => {
    const sampleData = [
      ['Ad Soyad', 'Telefon', 'E-posta', 'Tur Adı', 'Notlar'],
      ['Ahmet Yılmaz', '05551234567', 'ahmet@email.com', 'Umre Turu 2026', 'Önceki müşteri'],
      ['Ayşe Demir', '05559876543', 'ayse@email.com', 'Hac Turu 2026', ''],
      ['Mehmet Kaya', '05551112233', '', 'Kudüs Turu', 'Whatsapp ile iletişim'],
    ];

    const ws = XLSX.utils.aoa_to_sheet(sampleData);
    
    // Sütun genişliklerini ayarla
    ws['!cols'] = [
      { wch: 20 }, // Ad Soyad
      { wch: 15 }, // Telefon
      { wch: 25 }, // E-posta
      { wch: 20 }, // Tur Adı
      { wch: 30 }, // Notlar
    ];
    
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Müşteri Şablonu');
    XLSX.writeFile(wb, 'musteri_import_sablonu.xlsx');
  };

  // Excel/CSV import
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = event.target?.result;
        let rows: any[][] = [];

        // Excel veya CSV dosyası mı kontrol et
        if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
          // Excel dosyası
          const workbook = XLSX.read(data, { type: 'binary' });
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1 }) as any[][];
        } else {
          // CSV dosyası
          const text = data as string;
          const lines = text.split('\n').filter(line => line.trim());
          rows = lines.map(line => line.split(',').map(v => v.trim().replace(/"/g, '')));
        }

        if (rows.length < 2) {
          alert('❌ Dosya boş veya geçersiz format');
          return;
        }

        let successCount = 0;
        let errorCount = 0;
        const errors: string[] = [];

        // İlk satır başlık, ondan sonraki satırlar veri
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          
          if (!row[0] || !row[1]) continue; // En az ad ve telefon olmalı

          const customerData = {
            name: row[0]?.toString() || '',
            phone: row[1]?.toString() || '',
            email: row[2]?.toString() || '',
            tourName: row[3]?.toString() || '',
            notes: row[4]?.toString() || '',
            source: 'excel-import',
          };

          try {
            const response = await fetch('/admin/api/customers', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(customerData),
            });

            if (response.ok) {
              successCount++;
            } else {
              const result = await response.json();
              errorCount++;
              errors.push(`${customerData.name}: ${result.error}`);
            }
          } catch (error) {
            errorCount++;
            errors.push(`${customerData.name}: İşlem hatası`);
          }
        }

        await fetchCustomers();
        
        let message = `✅ ${successCount} müşteri başarıyla içe aktarıldı.`;
        if (errorCount > 0) {
          message += `\n⚠️ ${errorCount} kayıt eklenemedi.`;
          if (errors.length > 0) {
            message += `\n\nHatalar:\n${errors.slice(0, 5).join('\n')}`;
            if (errors.length > 5) {
              message += `\n... ve ${errors.length - 5} hata daha`;
            }
          }
        }
        
        alert(message);
      } catch (error) {
        console.error('Dosya okuma hatası:', error);
        alert('❌ Dosya okunamadı. Lütfen geçerli bir Excel veya CSV dosyası seçin.');
      }
    };

    // Excel için binary, CSV için text okuma
    if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
      reader.readAsBinaryString(file);
    } else {
      reader.readAsText(file, 'UTF-8');
    }
    
    e.target.value = ''; // Input'u sıfırla
  };

  // Excel export
  const handleExport = () => {
    const exportData = filteredCustomers.map(c => ({
      'Ad Soyad': c.name,
      'Telefon': c.phone,
      'E-posta': c.email || '',
      'Tur': c.tourName || '',
      'Notlar': c.notes || '',
      'Kayıt Tarihi': new Date(c.createdAt).toLocaleDateString('tr-TR'),
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    
    // Sütun genişliklerini ayarla
    ws['!cols'] = [
      { wch: 20 }, // Ad Soyad
      { wch: 15 }, // Telefon
      { wch: 25 }, // E-posta
      { wch: 20 }, // Tur
      { wch: 30 }, // Notlar
      { wch: 15 }, // Tarih
    ];
    
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Müşteriler');
    XLSX.writeFile(wb, `musteriler_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Arama, tur filtresi ve sıralama
  const filteredCustomers = customers
    .filter(customer => {
      const matchesSearch = customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.phone.includes(searchTerm) ||
        customer.email?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesTour = tourFilter === 'all' || customer.tourName === tourFilter;
      
      return matchesSearch && matchesTour;
    })
    .sort((a, b) => {
      if (!sortColumn) return 0;
      
      let aValue = a[sortColumn];
      let bValue = b[sortColumn];
      
      // Null değerleri en sona koy
      if (aValue === null) return 1;
      if (bValue === null) return -1;
      
      // String karşılaştırma
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        const comparison = aValue.localeCompare(bValue, 'tr');
        return sortDirection === 'asc' ? comparison : -comparison;
      }
      
      // Sayısal karşılaştırma
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
      }
      
      // Date karşılaştırma
      if (sortColumn === 'createdAt') {
        const dateA = new Date(aValue as string).getTime();
        const dateB = new Date(bValue as string).getTime();
        return sortDirection === 'asc' ? dateA - dateB : dateB - dateA;
      }
      
      return 0;
    });

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-navy mb-2">Müşteri Yönetimi</h2>
          <p className="text-gray-600">Toplam {customers.length} müşteri kayıtlı</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={downloadSampleExcel}
            className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
            title="Örnek Excel şablonu indir"
          >
            <Download className="w-4 h-4" />
            Excel Şablon
          </button>
          <label className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer">
            <Upload className="w-4 h-4" />
            Excel/CSV Yükle
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleImport}
              className="hidden"
            />
          </label>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Excel İndir
          </button>
          <button
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="flex items-center gap-2 bg-gold text-white px-6 py-2 rounded-lg hover:bg-gold/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Yeni Müşteri
          </button>
        </div>
      </div>

      {/* Filtreler */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Ad, telefon veya e-posta ile ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
            />
          </div>
          <div>
            <select
              value={tourFilter}
              onChange={(e) => setTourFilter(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
            >
              <option value="all">Tüm Turlar</option>
              {tours.map(tour => (
                <option key={tour} value={tour}>{tour}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Müşteri Listesi */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th 
                  className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center">
                    Ad Soyad
                    {getSortIcon('name')}
                  </div>
                </th>
                <th 
                  className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('phone')}
                >
                  <div className="flex items-center">
                    Telefon
                    {getSortIcon('phone')}
                  </div>
                </th>
                <th 
                  className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('email')}
                >
                  <div className="flex items-center">
                    E-posta
                    {getSortIcon('email')}
                  </div>
                </th>
                <th 
                  className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('tourName')}
                >
                  <div className="flex items-center">
                    Tur
                    {getSortIcon('tourName')}
                  </div>
                </th>
                <th 
                  className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('notes')}
                >
                  <div className="flex items-center">
                    Notlar
                    {getSortIcon('notes')}
                  </div>
                </th>
                <th 
                  className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleSort('createdAt')}
                >
                  <div className="flex items-center">
                    Kayıt Tarihi
                    {getSortIcon('createdAt')}
                  </div>
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    Yükleniyor...
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    {searchTerm ? 'Müşteri bulunamadı' : 'Henüz müşteri eklenmemiş'}
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="font-medium text-navy">{customer.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-700">{customer.phone}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {customer.email ? (
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-700">{customer.email}</span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-700">{customer.tourName || '-'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">{customer.notes || '-'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">
                        {new Date(customer.createdAt).toLocaleDateString('tr-TR')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(customer)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Düzenle"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(customer.id)}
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

      {/* Modal - Müşteri Ekle/Düzenle */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-2xl font-bold text-navy">
                {editingCustomer ? 'Müşteri Düzenle' : 'Yeni Müşteri Ekle'}
              </h3>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-navy font-semibold mb-2">
                    Ad Soyad <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                  />
                </div>

                <div>
                  <label className="block text-navy font-semibold mb-2">
                    Telefon <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="(0555) 123 45 67"
                    value={formData.phone}
                    onChange={handlePhoneChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                  />
                  <p className="text-xs text-gray-500 mt-1">Format: (0555) 123 45 67</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-navy font-semibold mb-2">E-posta</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                  />
                </div>

                <div>
                  <label className="block text-navy font-semibold mb-2">Tur Adı</label>
                  <select
                    value={formData.tourName}
                    onChange={(e) => setFormData({ ...formData, tourName: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold bg-white"
                  >
                    <option value="">-- Tur Seçiniz --</option>
                    {availableTours.map((tour) => (
                      <option key={tour.id} value={tour.title_tr}>
                        {tour.title_tr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2">Notlar</label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold resize-none"
                  placeholder="Müşteri hakkında notlar..."
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  type="submit"
                  className="flex-1 bg-gold text-white py-3 rounded-lg font-semibold hover:bg-gold/90 transition-colors"
                >
                  {editingCustomer ? 'Güncelle' : 'Kaydet'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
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
