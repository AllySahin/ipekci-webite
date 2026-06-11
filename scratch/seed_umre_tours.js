const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Read root .env file manually
const envPath = path.join(__dirname, '..', '.env');
const envContent = fs.readFileSync(envPath, 'utf8');

const getEnvVar = (name) => {
  const match = envContent.match(new RegExp(`${name}="?([^"\\n]+)"?`));
  return match ? match[1] : null;
};

const supabaseUrl = getEnvVar('NEXT_PUBLIC_SUPABASE_URL');
const supabaseServiceKey = getEnvVar('SUPABASE_SERVICE_ROLE_KEY');

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing env vars');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const included_tr = [
  "6 Farklı Umre İbadeti ve Ziyaretler",
  "Enfes Türk Yemekleri (Sabah, Akşam)",
  "Mekke ve Medine İçi ve Dışı Özel Geziler",
  "Grubumuza Özel Rehberlik Programı",
  "Konforlu Otel Konaklaması",
  "Uçak Biletleri ve Vize İşlemleri",
  "Gidiş-Dönüş Transferler",
  "Zemzem Suyu İkramı",
  "Deneyimli Ekip Refakati",
  "Mekke ve Medine'de 7/24 Rehber Desteği"
];

const included_ar = [
  "6 عبادات وزيارات مختلفة للعمرة",
  "وجبات تركية لذيذة (صباحاً ومساءً)",
  "رحلات خاصة داخل وخارج مكة والمدينة",
  "برنامج إرشادي خاص بمجموعتنا",
  "إقامة فندقية مريحة",
  "تذاكر الطيران وإجراءات التأشيرة",
  "انتقالات ذهاب وإياب",
  "تقديم ماء زمزم",
  "مرافقة فريق ذو خبرة",
  "دعم إرشادي على مدار الساعة في مكة والمدينة"
];

const excluded_tr = [
  "Kişisel harcamalar",
  "Otel içi ekstra servisler"
];

const excluded_ar = [
  "المصاريف الشخصية",
  "الخدمات الإضافية داخل الفندق"
];

const tours = [
  {
    title_tr: "10 Günlük Umre Programı",
    title_ar: "برنامج عمرة 10 أيام",
    description_tr: "Hac Suresi, 26. ayet: \"Hacca gidenler ile umreye gidenler, Allah'ın elçileridir...\" Güvenle kutsal topraklara, kutsal topraklarda huzura ve güvene yolculuk. Her ayın 15'inde yapılmaktadır.",
    description_ar: "برنامج عمرة مميز لمدة 10 أيام. رحلة آمنة ومريحة إلى الأراضي المقدسة. تنطلق في 15 من her شهر.",
    category: "Umre",
    departure_city: "İstanbul",
    departure_date: "2026-06-15T09:00:00.000Z",
    return_date: "2026-06-25T18:00:00.000Z",
    days: 10,
    nights: 9,
    price_2_person: 1099,
    price_3_person: 1049,
    price_4_person: 999,
    airline: "Saudi Arabian Airlines",
    hotel_makkah: "Mekke Konforlu Otel",
    hotel_madinah: "Medine Konforlu Otel",
    kaaba_distance: 850,
    masjid_distance: 350,
    hotel_name: null,
    image: "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=800&h=600&fit=crop",
    package_name_tr: "10 Günlük Program",
    package_name_ar: "برنامج 10 أيام",
    included_tr,
    included_ar,
    excluded_tr,
    excluded_ar,
    itinerary_tr: [
      { day: 1, title: "İstanbul'dan Cidde'ye Uçuş", description: "Havalimanında buluşma ve Cidde'ye uçuş. Cidde'den Mekke'deki otelimize transfer, yerleşme ve ilk Umre ibadeti." },
      { day: 2, title: "Mekke Serbest Zaman ve İbadet", description: "Harem-i Şerif'te serbest zaman ve ibadet." },
      { day: 3, title: "Mekke Ziyaret Yerleri", description: "Arafat, Müzdelife, Mina, Sevr Dağı ve Nur Dağı ziyaretleri." },
      { day: 4, title: "Mekke Serbest Zaman", description: "Tavaf ve kişisel ibadetler için serbest zaman." },
      { day: 5, title: "Mekke'den Medine'ye Transfer", description: "Medine-i Münevvere'ye yolculuk, otele yerleşme ve Mescid-i Nebevi ziyareti." },
      { day: 6, title: "Medine Ziyaret Yerleri", description: "Uhud Şehitliği, Mescid-i Kıbleteyn ve Kuba Mescidi ziyaretleri." },
      { day: 7, title: "Medine Serbest Zaman", description: "Mescid-i Nebevi'de ibadet ve vakit geçirme." },
      { day: 8, title: "Medine Serbest Zaman", description: "Peygamber Efendimiz'in kabrini ziyaret ve ibadet." },
      { day: 9, title: "Medine Serbest Zaman", description: "Son alışverişler ve ibadet için serbest gün." },
      { day: 10, title: "Medine'den İstanbul'a Dönüş", description: "Havalimanına transfer ve İstanbul'a uçuş." }
    ],
    itinerary_ar: [
      { day: 1, title: "الطيران من إسطنبول إلى جدة", description: "اللقاء في المطار والطيران إلى جدة. الانتقال من جدة إلى فندقنا في مكة، الاستقرار وأداء العمرة الأولى." },
      { day: 2, title: "وقت حر في مكة والعبادة", description: "وقت حر للعبادة في الحرم الشريف." },
      { day: 3, title: "أماكن الزيارة في مكة", description: "زيارة عرفات ومزدلفة ومنى وجبل ثور وجبل النور." },
      { day: 4, title: "وقت حر في مكة", description: "وقت حر للطواف والعبادات الشخصية." },
      { day: 5, title: "الانتقال من مكة إلى المدينة", description: "السفر إلى المدينة المنورة، الاستقرار في الفندق وزيارة المسجد النبوي." },
      { day: 6, title: "أماكن الزيارة في المدينة", description: "زيارة شهداء أحد ومسجد القبلتين ومسجد قباء." },
      { day: 7, title: "وقت حر في المدينة", description: "العبادة وقضاء الوقت في المسجد النبوي." },
      { day: 8, title: "وقت حر في المدينة", description: "زيارة قبر الرسول صلى الله عليه وسلم والعبادة." },
      { day: 9, title: "وقت حر في المدينة", description: "يوم حر للتسوق الأخير والعبادة." },
      { day: 10, title: "العودة من المدينة إلى إسطنبول", description: "الانتقال إلى المطار والطيران إلى إسطنبول." }
    ],
    is_active: true,
    featured: true
  },
  {
    title_tr: "15 Günlük Umre Programı",
    title_ar: "برنامج عمرة 15 يوم",
    description_tr: "Hac Suresi, 26. ayet: \"Hacca gidenler ile umreye gidenler, Allah'ın elçileridir...\" Güvenle kutsal topraklara, kutsal topraklarda huzura ve güvene yolculuk. Her ayın 1'inde yapılmaktadır.",
    description_ar: "برنامج عمرة مميز لمدة 15 يوم. رحلة آمنة ومريحة إلى الأراضي المقدسة. تنطلق في 1 من her شهر.",
    category: "Umre",
    departure_city: "İstanbul",
    departure_date: "2026-07-01T09:00:00.000Z",
    return_date: "2026-07-16T18:00:00.000Z",
    days: 15,
    nights: 14,
    price_2_person: 1199,
    price_3_person: 1149,
    price_4_person: 1099,
    airline: "Saudi Arabian Airlines",
    hotel_makkah: "Mekke Konforlu Otel",
    hotel_madinah: "Medine Konforlu Otel",
    kaaba_distance: 850,
    masjid_distance: 350,
    hotel_name: null,
    image: "https://images.unsplash.com/photo-1565552155433-7a3e5dc70fde?w=800&h=600&fit=crop",
    package_name_tr: "15 Günlük Program",
    package_name_ar: "برنامج 15 يوم",
    included_tr,
    included_ar,
    excluded_tr,
    excluded_ar,
    itinerary_tr: [
      { day: 1, title: "İstanbul'dan Cidde'ye Uçuş", description: "Cidde'ye uçuş ve Mekke'ye transfer. İhram ve Umre ibadeti." },
      { day: 2, title: "Mekke İbadet", description: "Harem-i Şerif'te ibadet." },
      { day: 3, title: "Mekke Ziyaretler", description: "Kutsal mekanların ziyareti (Arafat, Mina vb.)." },
      { day: 4, title: "Mekke Serbest Zaman", description: "Kişisel ibadetler." },
      { day: 5, title: "Mekke Serbest Zaman", description: "Kabe'de tavaf ve ibadet." },
      { day: 6, title: "Mekke Ekstra Umre", description: "Arzu eden misafirlerimiz için Tan'im mescidinden ihrama girilerek 2. umre." },
      { day: 7, title: "Mekke Serbest Zaman", description: "Kabe'de ibadet." },
      { day: 8, title: "Mekke - Medine Geçişi", description: "Mekke'den Medine'ye hareket. Otele yerleşme ve selamlar." },
      { day: 9, title: "Medine İbadet", description: "Mescid-i Nebevi'de ibadet." },
      { day: 10, title: "Medine Ziyaretleri", description: "Uhud, Kıbleteyn, Kuba Mescidi gezileri." },
      { day: 11, title: "Medine Serbest Zaman", description: "Mescid-i Nebevi'de vakit geçirme." },
      { day: 12, title: "Medine Serbest Zaman", description: "Kişisel ibadetler." },
      { day: 13, title: "Medine Serbest Zaman", description: "İbadet ve Peygamber Kabri ziyareti." },
      { day: 14, title: "Medine Serbest Zaman", description: "Son alışverişler." },
      { day: 15, title: "Medine - İstanbul Dönüş", description: "Havalimanına transfer ve eve dönüş uçuşu." }
    ],
    itinerary_ar: [
      { day: 1, title: "الطيران إلى جدة", description: "الوصول إلى جدة والانتقال إلى مكة لبدء العمرة الأولى." },
      { day: 2, title: "مكة المكرمة", description: "العبادة الحرة في الحرم الشريف." },
      { day: 3, title: "زيارات مكة", description: "زيارة المشاعر المقدسة كعرفات ومنى ومزدلفة." },
      { day: 4, title: "مكة المكرمة", description: "يوم حر للعبادة وتلاوة القرآن." },
      { day: 5, title: "مكة المكرمة", description: "تأدية الصلوات والطواف حول الكعبة المشرفة." },
      { day: 6, title: "عمرة إضافية", description: "العمرة الثانية لمن يرغب بالذهاب إلى التنعيم." },
      { day: 7, title: "مكة المكرمة", description: "يوم حر أخير في مكة المكرمة قبل المغادرة." },
      { day: 8, title: "السفر إلى المدينة", description: "التوجه إلى المدينة المنورة والاستقرار في الفندق." },
      { day: 9, title: "المدينة المنورة", description: "الصلاة والسلام على رسول الله في المسجد النبوي." },
      { day: 10, title: "زيارات المدينة", description: "زيارة جبل أحد ومسجد قباء ومسجد القبلتين." },
      { day: 11, title: "المدينة المنورة", description: "يوم حر للعبادة في الروضة الشريفة." },
      { day: 12, title: "المدينة المنورة", description: "قراءة القرآن والصلاة في المسجد النبوي." },
      { day: 13, title: "المدينة المنورة", description: "يوم حر للعبادة والاستغفار." },
      { day: 14, title: "المدينة المنورة", description: "وقت حر للتسوق وشراء التذكارات." },
      { day: 15, title: "العودة إلى إسطنبول", description: "الانتقال إلى مطار المدينة المنورة للعودة." }
    ],
    is_active: true,
    featured: true
  },
  {
    title_tr: "20 Günlük Umre Programı",
    title_ar: "برنامج عمرة 20 يوم",
    description_tr: "Hac Suresi, 26. ayet: \"Hacca gidenler ile umreye gidenler, Allah'ın elçileridir...\" Güvenle kutsal topraklara, kutsal topraklarda huzura ve güvene yolculuk. Her ayın 28'inde yapılmaktadır.",
    description_ar: "برنامج عمرة مميز لمدة 20 يوم. رحلة آمنة ومريحة إلى الأراضي المقدسة. تنطلق في 28 من her شهر.",
    category: "Umre",
    departure_city: "İstanbul",
    departure_date: "2026-06-28T09:00:00.000Z",
    return_date: "2026-07-18T18:00:00.000Z",
    days: 20,
    nights: 19,
    price_2_person: 1399,
    price_3_person: 1349,
    price_4_person: 1299,
    airline: "Saudi Arabian Airlines",
    hotel_makkah: "Mekke Konforlu Otel",
    hotel_madinah: "Medine Konforlu Otel",
    kaaba_distance: 850,
    masjid_distance: 350,
    hotel_name: null,
    image: "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?w=800&h=600&fit=crop",
    package_name_tr: "20 Günlük Program",
    package_name_ar: "برنامج 20 يوم",
    included_tr,
    included_ar,
    excluded_tr,
    excluded_ar,
    itinerary_tr: [
      { day: 1, title: "İstanbul'dan Cidde'ye Uçuş", description: "Cidde uçuşu sonrası Mekke'deki otelimize transfer ve ilk Umre." },
      { day: 2, title: "Mekke Serbest İbadet", description: "Harem-i Şerif'te serbest ibadet." },
      { day: 3, title: "Mekke Ziyaretler", description: "Mekke kutsal mekan gezileri." },
      { day: 4, title: "Mekke Serbest Zaman", description: "Kabe'de ibadet." },
      { day: 5, title: "Mekke Serbest Zaman", description: "Kişisel ibadetler." },
      { day: 6, title: "Mekke 2. Umre İbadeti", description: "Ciraneden ihramla 2. Umre imkanı." },
      { day: 7, title: "Mekke Serbest Zaman", description: "Tavaf ve Kabe'de vakit geçirme." },
      { day: 8, title: "Mekke Serbest Zaman", description: "İbadet." },
      { day: 9, title: "Mekke Serbest Zaman", description: "İbadet ve dinlenme." },
      { day: 10, title: "Mekke 3. Umre İbadeti", description: "Hudeybiyeden ihramla 3. Umre imkanı." },
      { day: 11, title: "Mekke Serbest Zaman", description: "İbadet." },
      { day: 12, title: "Mekke Serbest Zaman", description: "İbadet." },
      { day: 13, title: "Mekke - Medine Geçişi", description: "Medine-i Münevvere'ye hareket ve otele yerleşme." },
      { day: 14, title: "Medine Peygamber Efendimiz'i Selamlama", description: "Mescid-i Nebevi selamlama." },
      { day: 15, title: "Medine Ziyaret Yerleri", description: "Uhud, Kıbleteyn, Kuba gezileri." },
      { day: 16, title: "Medine Serbest Zaman", description: "İbadet." },
      { day: 17, title: "Medine Serbest Zaman", description: "Mescid-i Nebevi'de ibadet." },
      { day: 18, title: "Medine Serbest Zaman", description: "Kişisel ibadet ve dualar." },
      { day: 19, title: "Medine Serbest Zaman", description: "Son alışverişler ve vedalaşma." },
      { day: 20, title: "Medine - İstanbul Dönüş", description: "Havalimanına transfer ve İstanbul uçuşu." }
    ],
    itinerary_ar: [
      { day: 1, title: "الطيران إلى جدة", description: "الوصول والانتقال لمكة لأداء أول عمرة." },
      { day: 2, title: "مكة المكرمة", description: "العبادة الحرة في الحرم الشريف." },
      { day: 3, title: "زيارات مكة", description: "زيارات الأماكن التاريخية والمشاعر بمكة." },
      { day: 4, title: "مكة المكرمة", description: "عبادة حرة." },
      { day: 5, title: "مكة المكرمة", description: "عبادة وتلاوة قرآن." },
      { day: 6, title: "العمرة الثانية", description: "الذهاب للجعرانة لنية العمرة الثانية." },
      { day: 7, title: "مكة المكرمة", description: "الطواف والعبادات." },
      { day: 8, title: "مكة المكرمة", description: "عبادة حرة." },
      { day: 9, title: "مكة المكرمة", description: "عبادة واستراحة." },
      { day: 10, title: "العمرة الثالثة", description: "الذهاب للحديبية لنية العمرة الثالثة." },
      { day: 11, title: "مكة المكرمة", description: "عبادة حرة." },
      { day: 12, title: "مكة المكرمة", description: "تجهيز للمغادرة والصلوات." },
      { day: 13, title: "السفر للمدينة", description: "التوجه للمدينة المنورة والنزول بالفندق." },
      { day: 14, title: "السلام على الرسول", description: "زيارة قبر الرسول والمسجد النبوي." },
      { day: 15, title: "زيارات المدينة", description: "زيارة المساجد التاريخية وجبل أحد." },
      { day: 16, title: "المدينة المنورة", description: "صلوات وعبادة." },
      { day: 17, title: "المدينة المنورة", description: "قضاء الوقت بالمسجد النبوي." },
      { day: 18, title: "المدينة المنورة", description: "يوم حر للعبادة والدعاء." },
      { day: 19, title: "المدينة المنورة", description: "شراء الهدايا والوداع." },
      { day: 20, title: "العودة لإسطنبول", description: "الانتقال للمطار للعودة لإسطنبول." }
    ],
    is_active: true,
    featured: true
  }
];

async function run() {
  console.log('Inserting', tours.length, 'Umre tours...');
  const { data, error } = await supabase.from('tours').insert(tours).select();
  if (error) {
    console.error('Error inserting tours:', error);
    process.exit(1);
  } else {
    console.log('Successfully inserted tours:');
    data.forEach(t => {
      console.log(`- [ID: ${t.id}] ${t.title_tr} (${t.price_2_person} $)`);
    });
  }
}

run();
