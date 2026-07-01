'use client';

import { useState, useEffect } from 'react';
import { Send, Users, MessageSquare, Clock, CheckCircle, XCircle, ChevronDown } from 'lucide-react';

interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  tourName: string | null;
}

interface MessageLog {
  id: number;
  messageType: string;
  message: string;
  totalRecipients: number;
  successCount: number;
  failCount: number;
  status: string;
  createdAt: string;
}

export default function BulkMessagePage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomers, setSelectedCustomers] = useState<number[]>([]);
  const [messageType, setMessageType] = useState<'SMS' | 'WhatsApp'>('WhatsApp');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [messageHistory, setMessageHistory] = useState<MessageLog[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [tourFilter, setTourFilter] = useState<string>('all');
  const [tours, setTours] = useState<string[]>([]);

  // Müşterileri yükle
  useEffect(() => {
    fetchCustomers();
    fetchMessageHistory();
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
        setCustomers(data.filter((c: Customer) => c.phone)); // Sadece telefonu olanlar
      }
    } catch (error) {
      console.error('Müşteriler yüklenirken hata:', error);
    }
  };

  const fetchMessageHistory = async () => {
    try {
      const response = await fetch('/admin/api/messages/history');
      if (response.ok) {
        const data = await response.json();
        setMessageHistory(data);
      }
    } catch (error) {
      console.error('Mesaj geçmişi yüklenirken hata:', error);
    }
  };

  // Tur filtresine göre müşterileri filtrele
  const filteredCustomers = customers.filter(customer => {
    if (tourFilter === 'all') return true;
    return customer.tourName === tourFilter;
  });

  // Müşteri seçimi toggle
  const toggleCustomer = (id: number) => {
    setSelectedCustomers(prev =>
      prev.includes(id) ? prev.filter(cid => cid !== id) : [...prev, id]
    );
  };

  // Tümünü seç/kaldır (filtrelenmiş listeye göre)
  const toggleAll = () => {
    if (selectedCustomers.length === filteredCustomers.length) {
      setSelectedCustomers([]);
    } else {
      setSelectedCustomers(filteredCustomers.map(c => c.id));
    }
  };

  // Mesaj gönder
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedCustomers.length === 0) {
      alert('Lütfen en az bir müşteri seçin');
      return;
    }

    if (!message.trim()) {
      alert('Lütfen mesaj yazın');
      return;
    }

    if (!confirm(`${selectedCustomers.length} kişiye ${messageType} göndermek istediğinizden emin misiniz?`)) {
      return;
    }

    setSending(true);

    try {
      const selectedPhones = customers
        .filter(c => selectedCustomers.includes(c.id))
        .map(c => c.phone);

      const response = await fetch('/admin/api/messages/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: messageType,
          recipients: selectedPhones,
          message: message,
        }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        alert(`✅ Mesaj gönderildi!\n\nBaşarılı: ${result.details.success}\nBaşarısız: ${result.details.failed}`);
        setMessage('');
        setSelectedCustomers([]);
        fetchMessageHistory();
      } else {
        alert(`❌ Hata: ${result.message}`);
      }
    } catch (error) {
      console.error('Mesaj gönderme hatası:', error);
      alert('Mesaj gönderilirken bir hata oluştu');
    } finally {
      setSending(false);
    }
  };

  // Mesaj şablonları
  const templates = [
    {
      name: 'Yeni Tur Duyurusu',
      message: 'Merhaba! İpekci Turizm olarak yeni umre turlarımızı sizlerle paylaşmak isteriz. Detaylar için 0555 123 45 67',
    },
    {
      name: 'Erken Rezervasyon',
      message: 'Erken rezervasyon fırsatlarından yararlanın! %20\'ye varan indirimler. İletişim: 0555 123 45 67',
    },
    {
      name: 'Ramazan Özel',
      message: 'Ramazan ayına özel umre paketlerimiz hazır! Hayalinizi gerçeğe dönüştürün. Bilgi: 0555 123 45 67',
    },
  ];

  const applyTemplate = (template: string) => {
    setMessage(template);
  };

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-navy mb-2">Toplu Mesaj Gönderimi</h2>
        <p className="text-gray-600">Müşterilerinize SMS veya WhatsApp ile toplu mesaj gönderin</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sol Panel - Müşteri Seçimi */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-navy">Alıcılar</h3>
              <button
                onClick={toggleAll}
                className="text-sm text-gold hover:underline"
              >
                {selectedCustomers.length === filteredCustomers.length ? 'Tümünü Kaldır' : 'Tümünü Seç'}
              </button>
            </div>

            {/* Tur Filtresi */}
            <div className="mb-4">
              <select
                value={tourFilter}
                onChange={(e) => setTourFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold text-sm"
              >
                <option value="all">Tüm Turlar</option>
                {tours.map(tour => (
                  <option key={tour} value={tour}>{tour}</option>
                ))}
              </select>
            </div>

            <div className="mb-4 p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-2 text-blue-700">
                <Users className="w-5 h-5" />
                <span className="font-semibold">{selectedCustomers.length} / {filteredCustomers.length} Seçili</span>
              </div>
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredCustomers.map(customer => (
                <label
                  key={customer.id}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedCustomers.includes(customer.id)}
                    onChange={() => toggleCustomer(customer.id)}
                    className="mt-1 w-4 h-4 text-gold rounded focus:ring-gold"
                  />
                  <div className="flex-1">
                    <div className="font-medium text-navy text-sm">{customer.name}</div>
                    <div className="text-xs text-gray-500">{customer.phone}</div>
                    {customer.tourName && (
                      <div className="text-xs text-gold mt-1">{customer.tourName}</div>
                    )}
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Sağ Panel - Mesaj Formu */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSendMessage} className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h3 className="text-lg font-bold text-navy mb-4">Mesaj Oluştur</h3>

            {/* Mesaj Tipi Seçimi */}
            <div className="mb-4">
              <label className="block text-navy font-semibold mb-2">Mesaj Tipi</label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setMessageType('WhatsApp')}
                  className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
                    messageType === 'WhatsApp'
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <MessageSquare className="w-5 h-5 inline mr-2" />
                  WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => setMessageType('SMS')}
                  className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all ${
                    messageType === 'SMS'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <MessageSquare className="w-5 h-5 inline mr-2" />
                  SMS
                </button>
              </div>
            </div>

            {/* Hazır Şablonlar */}
            <div className="mb-4">
              <label className="block text-navy font-semibold mb-2">Hazır Şablonlar</label>
              <div className="grid grid-cols-1 gap-2">
                {templates.map((template, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => applyTemplate(template.message)}
                    className="text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm transition-colors"
                  >
                    <div className="font-medium text-navy">{template.name}</div>
                    <div className="text-xs text-gray-500 mt-1 truncate">{template.message}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Mesaj Metni */}
            <div className="mb-4">
              <label className="block text-navy font-semibold mb-2">
                Mesaj Metni <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={6}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Mesajınızı buraya yazın..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold resize-none"
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-500">
                  {message.length} karakter {messageType === 'SMS' && message.length > 160 && `(${Math.ceil(message.length / 160)} SMS)`}
                </span>
              </div>
            </div>

            {/* Önizleme */}
            {message && (
              <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="text-xs text-gray-500 mb-2">Önizleme:</div>
                <div className="text-sm text-gray-800 whitespace-pre-wrap">{message}</div>
              </div>
            )}

            {/* Gönder Butonu */}
            <button
              type="submit"
              disabled={sending || selectedCustomers.length === 0 || !message.trim()}
              className="w-full bg-gold text-white py-4 rounded-lg font-semibold hover:bg-gold/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {sending ? (
                <>
                  <Clock className="w-5 h-5 animate-spin" />
                  Gönderiliyor...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  {selectedCustomers.length} Kişiye Gönder
                </>
              )}
            </button>
          </form>

          {/* Mesaj Geçmişi */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="w-full p-6 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <h3 className="text-lg font-bold text-navy">Mesaj Geçmişi</h3>
              <ChevronDown className={`w-5 h-5 transition-transform ${showHistory ? 'rotate-180' : ''}`} />
            </button>

            {showHistory && (
              <div className="border-t border-gray-200 p-6">
                <div className="space-y-3">
                  {messageHistory.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">Henüz mesaj gönderilmemiş</p>
                  ) : (
                    messageHistory.map((log) => (
                      <div key={log.id} className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <span className={`inline-block px-2 py-1 text-xs font-semibold rounded ${
                              log.messageType === 'WhatsApp' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                            }`}>
                              {log.messageType}
                            </span>
                            <span className="ml-2 text-xs text-gray-500">
                              {new Date(log.createdAt).toLocaleString('tr-TR')}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1 text-green-600 text-sm">
                              <CheckCircle className="w-4 h-4" />
                              <span>{log.successCount}</span>
                            </div>
                            {log.failCount > 0 && (
                              <div className="flex items-center gap-1 text-red-600 text-sm">
                                <XCircle className="w-4 h-4" />
                                <span>{log.failCount}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-gray-700 line-clamp-2">{log.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
