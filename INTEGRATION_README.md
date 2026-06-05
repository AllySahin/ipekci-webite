# Admin Panel - Website Entegrasyonu

## Yapılan Değişiklikler

### 1. API Endpoints (Website)
- **GET /api/tours** - Tüm aktif turları getirir
  - `?category=Umre` - Kategoriye göre filtrele
  - `?featured=true` - Öne çıkan turları getir
  - `?limit=3` - Sonuç sayısını sınırla

- **GET /api/tours/[id]** - Belirli bir turu getirir

### 2. Veritabanı Seed
- `prisma/seed.js` dosyası oluşturuldu
- 3 örnek tur veritabanına eklendi:
  1. Ekonomik Umre Paketi (İstanbul - $1,430)
  2. Standart Umre Paketi (Ankara - $1,750)
  3. Lüks Umre Paketi (İzmir - $2,350)

### 3. Anasayfa Güncellemesi
- Anasayfa artık veritabanından tur verilerini çekiyor
- Fallback mekanizması: API başarısız olursa örnek veriler gösterilir
- Tasarım tamamen korundu (hiçbir görsel değişiklik yok)
- Loading state eklendi (skeleton loader)

### 4. Özellikler
- ✅ Admin panelden eklenen turlar otomatik olarak website'de görünür
- ✅ Aktif olmayan turlar (isActive: false) gösterilmez
- ✅ Öne çıkan turlar (featured: true) anasayfada gösterilir
- ✅ Örnek turlar korundu ve veritabanına kaydedildi
- ✅ Website tasarımında hiçbir değişiklik yapılmadı

## Kullanım

### Örnek Turları Tekrar Eklemek İçin
\`\`\`bash
cd C:\\Users\\alisa\\Desktop\\ipekci\\website
npm run prisma:seed
\`\`\`

**Not:** Seed scripti akıllıdır - veritabanında zaten tur varsa ekleme yapmaz.

### Admin Panelden Tur Eklemek
1. Admin panele giriş yapın
2. "Turlar" > "Yeni Tur Ekle" sayfasına gidin
3. Tur bilgilerini doldurun
4. `isActive: true` olarak işaretleyin
5. `featured: true` olarak işaretleyerek anasayfada gösterin
6. Kaydedin

Yeni eklenen tur hemen website'de görünecektir!

### Veritabanı Bağlantısı
Her iki proje (admin ve website) aynı veritabanını kullanıyor:
- Database: `IpekciTourism`
- Server: `localhost`
- Authentication: Windows Authentication

## Teknik Detaylar

### Veri Akışı
1. Admin panel → Tours tablosuna yazar
2. Website API → Tours tablosundan okur (isActive: true olanları)
3. Anasayfa → API'den veri çeker ve gösterir

### Performans
- Anasayfa sadece 3 öne çıkan turu gösterir (limit=3)
- API'de caching eklenebilir (gelecek geliştirme)
- Fallback mekanizması sayesinde API hatalarında bile site çalışır

### Güvenlik
- Sadece aktif turlar (isActive: true) gösterilir
- API sadece okuma iznine sahip (GET)
- SQL injection koruması (Prisma ORM)
