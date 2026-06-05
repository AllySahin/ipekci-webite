# İpekçi Turizm Web Sitesi ve Admin Paneli

Bu proje, İpekçi Turizm için geliştirilmiş modern web sitesi ve admin panelini içermektedir.

## 📁 Proje Yapısı

```
ipekci-vs/
├── website/          # Ana web sitesi (Next.js 16)
│   ├── app/         # Sayfalar ve layout'lar
│   ├── components/  # React componentleri
│   ├── i18n/        # Dil dosyaları (TR/AR)
│   ├── messages/    # Çeviri mesajları
│   └── public/      # Statik dosyalar
│
├── admin/           # Admin paneli (Next.js 16)
│   ├── app/         # Admin sayfaları
│   └── ...          # Diğer dosyalar
│
└── .env             # Çevre değişkenleri
```

## 🚀 Kurulum ve Çalıştırma

### Website (Ana Site)

```bash
cd website
npm install
npm run dev
```

Website: http://localhost:3000

### Admin Panel

```bash
cd admin
npm install
npm run dev
```

Admin Panel: http://localhost:3001

## 🌐 Özellikler

### Website
- 🌍 Türkçe ve Arapça dil desteği
- 📱 Tamamen responsive tasarım
- 🎬 Kabe canlı yayını entegrasyonu
- 🎨 Modern ve minimalist tasarım
- 🔍 SEO optimizasyonu
- ⚡ Next.js 16 ile yüksek performans

### Admin Panel
- 📊 Dashboard ve istatistikler
- 🎞️ Slider yönetimi
- 🗺️ Tur yönetimi
- 👥 Referans yönetimi
- 📝 Blog yönetimi
- ⚙️ Site ayarları

## 🛠️ Teknolojiler

- **Framework:** Next.js 16.1.4
- **UI:** React 19, Tailwind CSS 4.0
- **Dil:** TypeScript
- **i18n:** next-intl
- **İkonlar:** lucide-react
- **Carousel:** swiper

## 📝 Notlar

- Website ve admin paneli tamamen bağımsız Next.js uygulamalarıdır
- Her iki proje de kendi `node_modules`, `package.json` ve konfigürasyon dosyalarına sahiptir
- Farklı portlarda çalışırlar (3000 ve 3001)

## 👨‍💻 Geliştirme

Her iki projeyi geliştirmek için ayrı terminal pencerelerinde çalıştırın.
