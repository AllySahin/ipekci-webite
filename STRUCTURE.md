# 📁 İpekci Turizm Proje Yapısı

## Root Klasör Yapısı

```
ipekci-vs/
├── .env                    # Çevre değişkenleri (veritabanı bağlantısı vb.)
├── .gitignore             # Git ignore dosyası
├── README.md              # Ana proje dokümantasyonu
├── next-env.d.ts          # Next.js TypeScript tanımları
│
├── website/               # 🌐 ANA WEB SİTESİ
│   ├── app/              # Next.js App Router
│   │   ├── [locale]/    # Dil bazlı sayfalar (TR/AR)
│   │   │   ├── page.tsx              # Ana sayfa
│   │   │   ├── umre-turlari/         # Umre turları sayfası
│   │   │   ├── hac-turlari/          # Hac turları sayfası
│   │   │   ├── kultur-turlari/       # Kültür turları sayfası
│   │   │   ├── hakkimizda/           # Hakkımızda sayfası
│   │   │   ├── iletisim/             # İletişim sayfası
│   │   │   └── tur/[id]/             # Tur detay sayfası
│   │   ├── layout.tsx               # Root layout
│   │   ├── globals.css              # Global CSS
│   │   └── favicon.ico
│   │
│   ├── components/       # React componentleri
│   │   ├── Header.tsx              # Ana menü
│   │   ├── Footer.tsx              # Alt bilgi
│   │   ├── HeroSlider.tsx          # Ana slider + Canlı yayın
│   │   ├── PackageTiers.tsx        # Paket seçenekleri
│   │   ├── UpcomingTours.tsx       # Yaklaşan turlar
│   │   ├── Testimonials.tsx        # Müşteri yorumları
│   │   ├── WhyUs.tsx               # Neden biz
│   │   ├── ContactForm.tsx         # İletişim formu
│   │   ├── LanguageSwitcher.tsx    # Dil değiştirici
│   │   └── WhatsAppButton.tsx      # WhatsApp butonu
│   │
│   ├── i18n/            # Internationalization
│   │   ├── index.ts
│   │   ├── request.ts
│   │   └── routing.ts
│   │
│   ├── messages/        # Çeviri dosyaları
│   │   ├── tr.json     # Türkçe
│   │   └── ar.json     # Arapça
│   │
│   ├── prisma/         # Veritabanı şeması
│   │   └── schema.prisma
│   │
│   ├── lib/            # Yardımcı fonksiyonlar
│   │   └── prisma.ts
│   │
│   ├── public/         # Statik dosyalar
│   │   └── images/
│   │       ├── ipekci-logo.jpeg
│   │       └── bg.png
│   │
│   ├── middleware.ts          # Next.js middleware (dil yönlendirme)
│   ├── next.config.ts         # Next.js konfigürasyonu
│   ├── tailwind.config.js     # Tailwind CSS konfigürasyonu
│   ├── postcss.config.mjs     # PostCSS konfigürasyonu
│   ├── tsconfig.json          # TypeScript konfigürasyonu
│   ├── eslint.config.mjs      # ESLint konfigürasyonu
│   ├── package.json           # Bağımlılıklar
│   └── package-lock.json
│
└── admin/                # 🔐 ADMİN PANELİ
    ├── app/             # Admin sayfaları
    │   ├── layout.tsx          # Admin layout (sidebar, header)
    │   ├── page.tsx            # Dashboard
    │   ├── globals.css         # Admin CSS
    │   ├── favicon.ico
    │   ├── slider/             # Slider yönetimi
    │   │   └── page.tsx
    │   └── turlar/             # Tur yönetimi
    │       └── page.tsx
    │
    ├── next.config.ts          # Next.js konfigürasyonu
    ├── tailwind.config.ts      # Tailwind CSS konfigürasyonu
    ├── postcss.config.mjs      # PostCSS konfigürasyonu
    ├── tsconfig.json           # TypeScript konfigürasyonu
    ├── package.json            # Bağımlılıklar
    ├── package-lock.json
    └── README.md
```

## 🚀 Çalıştırma

### Website (Port 3000)
```bash
cd website
npm install
npm run dev
```

### Admin (Port 3001)
```bash
cd admin
npm install
npm run dev
```

## 📝 Önemli Notlar

1. **Bağımsız Projeler**: `website` ve `admin` tamamen bağımsız Next.js projeleridir
2. **Farklı Portlar**: Website 3000, Admin 3001 portunda çalışır
3. **Ayrı Bağımlılıklar**: Her klasörün kendi `node_modules` ve `package.json` dosyası vardır
4. **Root Klasör**: Sadece `.env`, `.gitignore` ve dokümantasyon içerir

## 🎨 Tasarım

- **Renkler**: Navy (#1A2332), Gold (#C4961A), Teal (#14B8A6)
- **Framework**: Next.js 16 + Tailwind CSS 4.0
- **Diller**: Türkçe (varsayılan) + Arapça
- **İkonlar**: Lucide React
