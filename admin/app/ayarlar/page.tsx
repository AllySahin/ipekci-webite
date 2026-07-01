'use client';

import { useState, useEffect } from 'react';
import { Save, Globe, Mail, Phone, MapPin, Facebook, Instagram, Twitter, Youtube, Clock, MessageSquare, Wifi, Loader } from 'lucide-react';

export default function SettingsPage() {
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('genel');
  const [settings, setSettings] = useState<any>({});
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  // Ayarları yükle
  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/admin/api/settings');
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
      }
    } catch (error) {
      console.error('Ayarlar yüklenirken hata:', error);
    }
  };

  const handleTestNetGSM = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const response = await fetch('/admin/api/settings/test-netgsm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await response.json();
      setTestResult(data);
    } catch (err: any) {
      setTestResult({
        success: false,
        step: 'fetch_error',
        message: 'Test isteği gönderilemedi',
        detail: err?.message,
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      // Form verilerini topla
      const formData = new FormData(e.target as HTMLFormElement);
      const data: any = {};
      formData.forEach((value, key) => {
        data[key] = value;
      });

      const response = await fetch('/admin/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        alert('✅ Ayarlar başarıyla kaydedildi!');
        fetchSettings();
      } else {
        alert('❌ Ayarlar kaydedilemedi');
      }
    } catch (error) {
      console.error('Kaydetme hatası:', error);
      alert('❌ Bir hata oluştu');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'genel', label: 'Genel Ayarlar', icon: Globe },
    { id: 'iletisim', label: 'İletişim Bilgileri', icon: Phone },
    { id: 'sosyal', label: 'Sosyal Medya', icon: Facebook },
    { id: 'netgsm', label: 'NetGSM API', icon: MessageSquare },
    { id: 'seo', label: 'SEO Ayarları', icon: Globe },
  ];

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-navy mb-2">Site Ayarları</h2>
        <p className="text-gray-600">Sitenizin genel ayarlarını buradan yönetebilirsiniz</p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-lg mb-6">
        <div className="border-b border-gray-200">
          <div className="flex gap-2 p-4 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-gold text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <form key={Object.keys(settings).length} onSubmit={handleSubmit} className="p-6">
          {/* Genel Ayarlar Tab */}
          {activeTab === 'genel' && (
            <div className="space-y-6">
              <div>
                <label className="block text-navy font-semibold mb-2">
                  Site Başlığı (Türkçe)
                </label>
                <input
                  type="text"
                  name="site_title_tr"
                  defaultValue={settings.site_title_tr || "İpekci Turizm"}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2">
                  Site Başlığı (Arapça)
                </label>
                <input
                  type="text"
                  name="site_title_ar"
                  defaultValue={settings.site_title_ar || "إبيكجي للسياحة"}
                  dir="rtl"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2">
                  Site Açıklaması (Türkçe)
                </label>
                <textarea
                  rows={3}
                  name="site_description_tr"
                  defaultValue={settings.site_description_tr || "30 yıllık tecrübemizle güvenilir ve kaliteli umre turizmi hizmeti sunuyoruz"}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold resize-none"
                />
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2">
                  Site Açıklaması (Arapça)
                </label>
                <textarea
                  rows={3}
                  name="site_description_ar"
                  defaultValue={settings.site_description_ar || "نقدم خدمات سياحة العمرة الموثوقة والجودة بخبرة 30 عامًا"}
                  dir="rtl"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold resize-none"
                />
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2">
                  Site Logosu URL
                </label>
                <input
                  type="text"
                  name="site_logo"
                  defaultValue={settings.site_logo || "/images/logo.png"}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
                <p className="text-xs text-gray-500 mt-1">Logo dosyasının URL'sini girin</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-navy font-semibold mb-2">
                    Varsayılan Dil
                  </label>
                  <select
                    name="default_language"
                    defaultValue={settings.default_language || "tr"}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                  >
                    <option value="tr">Türkçe</option>
                    <option value="ar">Arapça</option>
                  </select>
                </div>

                <div>
                  <label className="block text-navy font-semibold mb-2">
                    Para Birimi
                  </label>
                  <select
                    name="currency"
                    defaultValue={settings.currency || "usd"}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                  >
                    <option value="usd">USD ($)</option>
                    <option value="try">TRY (₺)</option>
                    <option value="eur">EUR (€)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* İletişim Bilgileri Tab */}
          {activeTab === 'iletisim' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-navy font-semibold mb-2 flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    Telefon
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    defaultValue={settings.phone || "+90 555 123 45 67"}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                  />
                </div>

                <div>
                  <label className="block text-navy font-semibold mb-2 flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    WhatsApp
                  </label>
                  <input
                    type="tel"
                    name="whatsapp"
                    defaultValue={settings.whatsapp || "+90 555 123 45 67"}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  E-posta
                </label>
                <input
                  type="email"
                  name="email"
                  defaultValue={settings.email || "info@ipekci.com"}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Adres (Türkçe)
                </label>
                <textarea
                  rows={2}
                  name="address_tr"
                  defaultValue={settings.address_tr || "Fatih, İstanbul, Türkiye"}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold resize-none"
                />
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Adres (Arapça)
                </label>
                <textarea
                  rows={2}
                  name="address_ar"
                  defaultValue={settings.address_ar || "الفاتح، إسطنبول، تركيا"}
                  dir="rtl"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold resize-none"
                />
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Çalışma Saatleri (Türkçe)
                </label>
                <input
                  type="text"
                  name="work_hours_tr"
                  defaultValue={settings.work_hours_tr || "Pazartesi - Cumartesi: 09:00 - 18:00"}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Çalışma Saatleri (Arapça)
                </label>
                <input
                  type="text"
                  name="work_hours_ar"
                  defaultValue={settings.work_hours_ar || "الاثنين - السبت: 09:00 - 18:00"}
                  dir="rtl"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2">
                  Google Maps Embed URL
                </label>
                <input
                  type="text"
                  name="google_maps_url"
                  defaultValue={settings.google_maps_url || ""}
                  placeholder="https://www.google.com/maps/embed?..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
                <p className="text-xs text-gray-500 mt-1">Google Maps'ten embed kodu alın</p>
              </div>
            </div>
          )}

          {/* Sosyal Medya Tab */}
          {activeTab === 'sosyal' && (
            <div className="space-y-6">
              <div>
                <label className="block text-navy font-semibold mb-2 flex items-center gap-2">
                  <Facebook className="w-4 h-4" />
                  Facebook URL
                </label>
                <input
                  type="url"
                  name="facebook_url"
                  defaultValue={settings.facebook_url || ""}
                  placeholder="https://facebook.com/ipekci"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2 flex items-center gap-2">
                  <Instagram className="w-4 h-4" />
                  Instagram URL
                </label>
                <input
                  type="url"
                  name="instagram_url"
                  defaultValue={settings.instagram_url || ""}
                  placeholder="https://instagram.com/ipekci"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2 flex items-center gap-2">
                  <Twitter className="w-4 h-4" />
                  Twitter (X) URL
                </label>
                <input
                  type="url"
                  name="twitter_url"
                  defaultValue={settings.twitter_url || ""}
                  placeholder="https://twitter.com/ipekci"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2 flex items-center gap-2">
                  <Youtube className="w-4 h-4" />
                  YouTube URL
                </label>
                <input
                  type="url"
                  name="youtube_url"
                  defaultValue={settings.youtube_url || ""}
                  placeholder="https://youtube.com/@ipekci"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2">
                  YouTube Canlı Yayın Video ID
                </label>
                <input
                  type="text"
                  name="youtube_live_id"
                  defaultValue={settings.youtube_live_id || "7-Qf3g-0xEI"}
                  placeholder="7-Qf3g-0xEI"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
                <p className="text-xs text-gray-500 mt-1">Ana sayfadaki canlı yayın için video ID (örn: 7-Qf3g-0xEI)</p>
              </div>
            </div>
          )}

          {/* NetGSM API Tab */}
          {activeTab === 'netgsm' && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
                <h3 className="font-bold text-navy mb-2 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  NetGSM API Entegrasyonu
                </h3>
                <p className="text-sm text-gray-700 mb-3">
                  Müşterilerinize SMS ve WhatsApp ile toplu mesaj göndermek için NetGSM API bilgilerinizi girin.
                </p>
                <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                  <li>NetGSM hesabınız yoksa <a href="https://www.netgsm.com.tr" target="_blank" className="text-blue-600 hover:underline">netgsm.com.tr</a> adresinden kayıt olabilirsiniz</li>
                  <li>Yeni üyelere 5₺ deneme kredisi hediye</li>
                  <li>WhatsApp Business API için başvuru yapmanız gerekir (1-3 iş günü)</li>
                </ul>
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2">
                  Kullanıcı Adı <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="netgsm_username"
                  defaultValue={settings.netgsm_username || ''}
                  placeholder="NetGSM kullanıcı adınız"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
                <p className="text-xs text-gray-500 mt-1">NetGSM panelinden alacağınız kullanıcı adı</p>
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2">
                  Şifre <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  name="netgsm_password"
                  defaultValue={settings.netgsm_password || ''}
                  placeholder="NetGSM şifreniz"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
                <p className="text-xs text-gray-500 mt-1">API şifreniz (Panel şifrenizden farklı olabilir)</p>
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2">
                  SMS Başlığı (Header)
                </label>
                <input
                  type="text"
                  name="netgsm_header"
                  defaultValue={settings.netgsm_header || 'IPEKCI'}
                  placeholder="IPEKCI"
                  maxLength={11}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
                <p className="text-xs text-gray-500 mt-1">SMS'lerde gönderici adı olarak görünecek (Max 11 karakter, NetGSM'den onaylı olmalı)</p>
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2">
                  WhatsApp Business Telefon
                </label>
                <input
                  type="tel"
                  name="netgsm_whatsapp_phone"
                  defaultValue={settings.netgsm_whatsapp_phone || ''}
                  placeholder="+90 555 123 45 67"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
                <p className="text-xs text-gray-500 mt-1">WhatsApp Business hesabınıza kayıtlı telefon numarası</p>
              </div>

              {/* Test Butonu + Sonuç */}
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
                <h4 className="font-bold text-navy mb-3 flex items-center gap-2">
                  <Wifi className="w-5 h-5" />
                  Bağlantı Testi
                </h4>
                <p className="text-sm text-gray-600 mb-4">
                  Kayıtlı bilgilerinizi kullanarak NetGSM API bağlantısını test edin.
                  <span className="font-semibold text-orange-600"> Önce ayarları kaydedin, sonra test edin.</span>
                </p>

                <button
                  type="button"
                  onClick={handleTestNetGSM}
                  disabled={testing}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg transition-all"
                >
                  {testing ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Test ediliyor...
                    </>
                  ) : (
                    <>
                      <Wifi className="w-4 h-4" />
                      Bağlantıyı Test Et
                    </>
                  )}
                </button>

                {testResult && (
                  <div className={`mt-4 p-4 rounded-lg border ${
                    testResult.success
                      ? 'bg-green-50 border-green-300 text-green-800'
                      : 'bg-red-50 border-red-300 text-red-800'
                  }`}>
                    <div className="font-bold mb-2 flex items-center gap-2">
                      {testResult.success ? '✅' : '❌'} {testResult.message}
                    </div>

                    {testResult.savedValues && (
                      <div className="mt-3 p-3 bg-white rounded border border-gray-200 text-xs font-mono space-y-1">
                        <div className="font-sans font-semibold text-gray-700 mb-1">📦 Veritabanındaki Kayıtlı Değerler:</div>
                        <div>Kullanıcı Adı: <span className="text-blue-700">{testResult.savedValues.username}</span></div>
                        <div>Şifre: <span className="text-blue-700">{testResult.savedValues.password}</span></div>
                        <div>SMS Başlığı: <span className="text-blue-700">{testResult.savedValues.header}</span></div>
                        <div>WhatsApp Tel: <span className="text-blue-700">{testResult.savedValues.whatsapp_phone}</span></div>
                      </div>
                    )}

                    {testResult.detail && (
                      <div className="mt-2 p-2 bg-white rounded border border-gray-200 text-xs font-mono break-all">
                        <span className="text-gray-500">Hata detayı:</span> {testResult.detail}
                      </div>
                    )}

                    {testResult.debug && (
                      <div className="mt-3 space-y-2">
                        <div className="p-3 bg-white rounded border border-gray-200 text-xs font-mono space-y-1">
                          <div className="font-sans font-semibold text-gray-700 mb-1">📡 SMS API Test Sonucu:</div>
                          <div>Kod: <span className="font-bold text-purple-700">"{testResult.debug.smsAuthAPI.smsCode}"</span></div>
                          <div>Açıklama: <span className="text-gray-800">{testResult.debug.smsAuthAPI.codeDescription}</span></div>
                          <div>Ham yanıt: <span className="text-gray-600">"{testResult.debug.smsAuthAPI.rawResponse}"</span></div>
                          {testResult.debug.smsAuthAPI.error && (
                            <div className="text-red-600">Hata: {testResult.debug.smsAuthAPI.error}</div>
                          )}
                        </div>
                        <div className="p-3 bg-white rounded border border-gray-200 text-xs font-mono space-y-1">
                          <div className="font-sans font-semibold text-gray-700 mb-1">💰 Bakiye API Yanıtı:</div>
                          <div>Ham yanıt: <span className="text-gray-600">"{testResult.debug.balanceAPI.rawResponse}"</span></div>
                          {testResult.debug.balanceAPI.parsedBalance !== null && (
                            <div>Bakiye: <span className="text-green-700">{testResult.debug.balanceAPI.parsedBalance} TRY</span></div>
                          )}
                          {testResult.debug.balanceAPI.error && (
                            <div className="text-red-600">Hata: {testResult.debug.balanceAPI.error}</div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="mt-2 text-xs text-gray-500">
                      Test adımı: <span className="font-mono">{testResult.step}</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                <h4 className="font-bold text-navy mb-3">📋 Kurulum Adımları</h4>
                <ol className="text-sm text-gray-700 space-y-2 list-decimal list-inside">
                  <li>NetGSM.com.tr'den hesap oluşturun (5₺ deneme kredisi)</li>
                  <li>Panel → Ayarlar → API Erişimi bölümünden API bilgilerinizi alın</li>
                  <li>SMS Başlığı için Panel → SMS → Başlık Tanımlama'dan başlık oluşturun</li>
                  <li>WhatsApp için Panel → WhatsApp Business → Başvuru Yap</li>
                  <li>Onay aldıktan sonra WhatsApp telefon numaranızı girin</li>
                  <li>Bu formdaki bilgileri doldurup kaydedin</li>
                  <li>"Toplu Mesaj" sayfasından test mesajı gönderin</li>
                </ol>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                <h4 className="font-bold text-navy mb-3">💰 Fiyatlandırma (Tahmini)</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="font-semibold text-gray-700">SMS</div>
                    <div className="text-gray-600">~0.04₺ - 0.06₺ / mesaj</div>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-700">WhatsApp</div>
                    <div className="text-gray-600">~0.08₺ - 0.12₺ / mesaj</div>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-3">
                  * Fiyatlar değişkenlik gösterebilir. Güncel fiyatlar için NetGSM'i kontrol edin.
                </p>
              </div>
            </div>
          )}

          {/* SEO Ayarları Tab */}
          {activeTab === 'seo' && (
            <div className="space-y-6">
              <div>
                <label className="block text-navy font-semibold mb-2">
                  Meta Başlık (Türkçe)
                </label>
                <input
                  type="text"
                  name="meta_title_tr"
                  defaultValue={settings.meta_title_tr || "İpekci Turizm - Umre ve Hac Turları"}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
                <p className="text-xs text-gray-500 mt-1">Tarayıcı sekmesinde ve arama sonuçlarında görünür (Max 60 karakter)</p>
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2">
                  Meta Başlık (Arapça)
                </label>
                <input
                  type="text"
                  name="meta_title_ar"
                  defaultValue={settings.meta_title_ar || "إبيكجي للسياحة - رحلات العمرة والحج"}
                  dir="rtl"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2">
                  Meta Açıklama (Türkçe)
                </label>
                <textarea
                  rows={3}
                  name="meta_description_tr"
                  defaultValue={settings.meta_description_tr || "30 yıllık tecrübemizle güvenilir ve kaliteli umre turizmi hizmeti. En uygun fiyatlarla umre paketleri."}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold resize-none"
                />
                <p className="text-xs text-gray-500 mt-1">Arama sonuçlarında görünür (Max 160 karakter)</p>
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2">
                  Meta Açıklama (Arapça)
                </label>
                <textarea
                  rows={3}
                  name="meta_description_ar"
                  defaultValue={settings.meta_description_ar || "خدمات سياحة العمرة الموثوقة والجودة بخبرة 30 عامًا. باقات العمرة بأنسب الأسعار."}
                  dir="rtl"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold resize-none"
                />
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2">
                  Anahtar Kelimeler (Türkçe)
                </label>
                <input
                  type="text"
                  name="meta_keywords_tr"
                  defaultValue={settings.meta_keywords_tr || "umre, umre turu, hac, hac turu, İstanbul umre, ekonomik umre"}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
                <p className="text-xs text-gray-500 mt-1">Virgülle ayırarak yazın</p>
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2">
                  Anahtar Kelimeler (Arapça)
                </label>
                <input
                  type="text"
                  name="meta_keywords_ar"
                  defaultValue={settings.meta_keywords_ar || "عمرة، رحلة عمرة، حج، رحلة حج، عمرة إسطنبول"}
                  dir="rtl"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2">
                  Google Analytics ID
                </label>
                <input
                  type="text"
                  name="google_analytics_id"
                  defaultValue={settings.google_analytics_id || ""}
                  placeholder="G-XXXXXXXXXX"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2">
                  Google Tag Manager ID
                </label>
                <input
                  type="text"
                  name="google_tag_manager_id"
                  defaultValue={settings.google_tag_manager_id || ""}
                  placeholder="GTM-XXXXXXX"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
              </div>

              <div>
                <label className="block text-navy font-semibold mb-2">
                  Facebook Pixel ID
                </label>
                <input
                  type="text"
                  name="facebook_pixel_id"
                  defaultValue={settings.facebook_pixel_id || ""}
                  placeholder="123456789012345"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold"
                />
              </div>
            </div>
          )}

          {/* Kaydet Butonu */}
          <div className="flex gap-4 mt-8 pt-6 border-t border-gray-200">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-gold text-white px-8 py-3 rounded-lg font-semibold hover:bg-gold/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-5 h-5" />
              {saving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
            </button>
            <button
              type="button"
              className="px-8 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              İptal
            </button>
          </div>
        </form>
      </div>

      {/* Bilgilendirme */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="font-bold text-navy mb-2">💡 Bilgi</h3>
        <p className="text-sm text-gray-700">
          Ayarlarda yaptığınız değişiklikler tüm sitede geçerli olacaktır. Değişiklikleri kaydetmeden önce
          kontrol ettiğinizden emin olun.
        </p>
      </div>
    </div>
  );
}
