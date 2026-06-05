# NetGSM Entegrasyon Kurulum Rehberi

## 🎯 Genel Bakış

Admin panele NetGSM SMS ve WhatsApp entegrasyonu başarıyla kuruldu. API bilgilerini girdiğinizde sistem kullanıma hazır olacak.

## ✅ Kurulan Özellikler

### 1. Veritabanı Modelleri
- ✅ **Customer** - Müşteri yönetimi
- ✅ **MessageLog** - Mesaj geçmişi
- ✅ **Settings** - API ayarları

### 2. Admin Panel Sayfaları
- ✅ **/musteriler** - Müşteri listesi, ekleme, düzenleme, silme, Excel export
- ✅ **/toplu-mesaj** - Toplu SMS/WhatsApp gönderimi
- ✅ **/ayarlar** - NetGSM API ayarları (yeni tab eklendi)

### 3. API Routes
- ✅ `GET /api/customers` - Müşteri listesi
- ✅ `POST /api/customers` - Müşteri ekle
- ✅ `PUT /api/customers/[id]` - Müşteri güncelle
- ✅ `DELETE /api/customers/[id]` - Müşteri sil
- ✅ `POST /api/messages/send` - Mesaj gönder
- ✅ `GET /api/messages/history` - Mesaj geçmişi

### 4. NetGSM Servisi
- ✅ SMS gönderimi
- ✅ WhatsApp gönderimi
- ✅ Bakiye sorgulama
- ✅ API test fonksiyonu
- ✅ Otomatik telefon formatlaması

---

## 🚀 Kurulum Adımları

### Adım 1: Veritabanı Migration
Admin klasöründe terminali açın ve şu komutu çalıştırın:

```bash
cd admin
npx prisma migrate dev --name add_netgsm_features
npx prisma generate
```

### Adım 2: NetGSM Hesabı Oluşturma

1. **NetGSM'e Kaydolun**
   - https://www.netgsm.com.tr adresine gidin
   - "Hemen Başla" butonuna tıklayın
   - Kayıt formunu doldurun (5₺ deneme kredisi otomatik yüklenir)

2. **API Bilgilerini Alın**
   - NetGSM paneline giriş yapın
   - Ayarlar → API Erişimi
   - Kullanıcı adı ve şifrenizi not edin

3. **SMS Başlığı Tanımlayın**
   - SMS → Başlık Tanımlama
   - "IPEKCI" veya firma adınızı ekleyin
   - Onay için başvurun (genelde anında onaylanır)

4. **WhatsApp Business API Başvurusu** (Opsiyonel)
   - WhatsApp Business → Başvuru Yap
   - Gerekli belgeleri yükleyin (iş belgesi, kimlik)
   - Facebook Business Manager hesabı bağlayın
   - Onay: 1-3 iş günü

### Adım 3: API Bilgilerini Admin Panele Girin

1. Admin panele giriş yapın
2. **Ayarlar** menüsüne gidin
3. **NetGSM API** sekmesine tıklayın
4. Aşağıdaki bilgileri girin:
   - Kullanıcı Adı
   - Şifre
   - SMS Başlığı (örn: IPEKCI)
   - WhatsApp Business Telefon (opsiyonel)
5. **Kaydet** butonuna tıklayın

### Adım 4: İlk Test Mesajı

1. **Müşteriler** sayfasına gidin
2. "Yeni Müşteri" butonuna tıklayın
3. Kendi telefon numaranızı ekleyin
4. **Toplu Mesaj** sayfasına gidin
5. Kendinizi seçin
6. Test mesajı yazın
7. "Gönder" butonuna tıklayın

---

## 📊 Kullanım

### Müşteri Ekleme

**Manuel:**
1. Müşteriler → "Yeni Müşteri"
2. Form doldurun
3. Kaydet

**Toplu (Excel İçe Aktarma):**
- Şu an desteklenmiyor, manuel ekleme yapılabilir
- İleride Excel import özelliği eklenebilir

### Mesaj Gönderme

1. **Toplu Mesaj** sayfasına gidin
2. Sol panelden alıcıları seçin
3. Mesaj tipini seçin (SMS / WhatsApp)
4. Mesaj yazın veya hazır şablondan seçin
5. Önizlemeyi kontrol edin
6. "Gönder" butonuna tıklayın

### Mesaj Geçmişi

- **Toplu Mesaj** sayfasının altında "Mesaj Geçmişi" bölümü var
- Son 50 gönderimi gösterir
- Başarılı/başarısız sayıları görüntüler

---

## 💰 Maliyet Bilgileri

### NetGSM Fiyatları (2026 Tahmini)

| Hizmet | Birim Fiyat |
|--------|-------------|
| SMS | 0.04₺ - 0.06₺ / mesaj |
| WhatsApp | 0.08₺ - 0.12₺ / mesaj |

**Örnek Hesaplama:**
- 100 müşteriye SMS: ~5₺
- 100 müşteriye WhatsApp: ~10₺

**Bakiye Yükleme:**
- Minimum: 50₺ (daha fazla da yüklenebilir)
- Kullandığınız kadar öde, aylık abonelik yok

---

## 🔧 Teknik Detaylar

### Veritabanı Şeması

**Customer Tablosu:**
```sql
- id (Int, Primary Key)
- name (String)
- phone (String, +90XXXXXXXXXX formatında)
- email (String, nullable)
- tourId (Int, nullable)
- tourName (String, nullable)
- notes (Text, nullable)
- source (String) - web formu, telefon, vs.
- isActive (Boolean)
- createdAt (DateTime)
- updatedAt (DateTime)
```

**MessageLog Tablosu:**
```sql
- id (Int, Primary Key)
- messageType (String) - SMS, WhatsApp
- recipients (JSON) - Telefon numaraları array
- message (Text)
- totalRecipients (Int)
- successCount (Int)
- failCount (Int)
- status (String) - pending, completed, failed
- response (JSON) - API yanıtı
- sentBy (String) - Admin kullanıcı
- createdAt (DateTime)
```

### NetGSM API Endpoints

**SMS Gönderimi:**
```
GET https://api.netgsm.com.tr/sms/send/get
Parameters: usercode, password, gsmno, message, msgheader
```

**WhatsApp Gönderimi:**
```
POST https://api.netgsm.com.tr/whatsapp/send
Body: { usercode, password, phone, to[], message }
```

**Bakiye Sorgulama:**
```
GET https://api.netgsm.com.tr/balance/list/get
Parameters: usercode, password
```

---

## 🛡️ Güvenlik

1. **API Bilgileri:**
   - Veritabanında Settings tablosunda şifreli saklanmalı
   - Şu an plain text (production'da şifreleme ekleyin)

2. **Rate Limiting:**
   - Spam önleme için dakikada max gönderim limiti eklenebilir
   - Şu an yok, ihtiyaç halinde ekleyin

3. **Validasyon:**
   - Telefon numaraları +90XXXXXXXXXX formatına çevriliyor
   - Duplicate telefon kontrolü var

---

## ❓ Sık Sorulan Sorular

**S: WhatsApp şablonu nasıl oluşturulur?**
C: NetGSM panelinden WhatsApp Business → Şablonlar bölümünde oluşturabilirsiniz. Şablonlar WhatsApp tarafından onaylanmalıdır (24-48 saat).

**S: Toplu mesaj limiti var mı?**
C: NetGSM'de saniyede 5-10 mesaj limiti vardır. Sistem otomatik olarak ayarlıyor.

**S: Yurtdışı numaralara gönderim yapılabilir mi?**
C: Evet, ancak fiyatlar farklıdır. NetGSM'den yurtdışı fiyatlarını kontrol edin.

**S: API key'leri nerede saklanıyor?**
C: Veritabanında Settings tablosunda. Production'da şifreleme ekleyin.

---

## 📞 Destek

**NetGSM Destek:**
- Web: https://www.netgsm.com.tr
- Tel: 0850 346 3476
- E-posta: destek@netgsm.com.tr

**Teknik Sorunlar:**
- Admin paneldeki API ayarlarını kontrol edin
- Bakiye durumunu kontrol edin
- NetGSM panel → Raporlar → API Logları

---

## ✨ Gelecek Geliştirmeler (Opsiyonel)

- [ ] Excel'den toplu müşteri import
- [ ] Mesaj zamanlama (belirli tarih/saatte gönder)
- [ ] Müşteri grupları (Tur bazlı, lokasyon bazlı)
- [ ] A/B test mesajları
- [ ] Otomatik mesajlar (tura 3 gün kala hatırlatma)
- [ ] WhatsApp şablon yönetimi
- [ ] SMS kredisi düşük uyarısı
- [ ] Detaylı raporlama ve istatistikler

---

## 🎉 Hazır!

Artık sisteminiz kullanıma hazır. NetGSM API bilgilerinizi girdiğinizde hemen mesaj göndermeye başlayabilirsiniz!

**İlk Adımlar:**
1. ✅ NetGSM hesabı aç (5₺ deneme kredisi al)
2. ✅ API bilgilerini admin panele gir
3. ✅ Kendi numaranı ekle
4. ✅ Test mesajı gönder
5. ✅ Müşterilerini ekle
6. ✅ Kampanyalarını gönder!
