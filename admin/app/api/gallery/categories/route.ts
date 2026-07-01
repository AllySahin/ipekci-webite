
import { NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

// GET - Tüm galeri kategorilerini getir (turlardan ve gallery_categories tablosundan)
export async function GET() {
  try {
    // Turlardan unique kategorileri çek
    const { data: tours, error: toursError } = await supabase
      .from('tours')
      .select('category')
      .eq('is_active', true);

    if (toursError) throw toursError;

    // gallery_categories tablosundan da eklenenleri çek
    const { data: galleryCategories, error: catError } = await supabase
      .from('gallery_categories')
      .select('*');

    if (catError) throw catError;

    // Turlardan ve gallery_categories'den gelenleri birleştir, tekrarları ayıkla
    const allCategories = [
      ...(tours || []).map((tour) => ({
        value: tour.category.toLowerCase()
          .replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ı/g, 'i')
          .replace(/ğ/g, 'g').replace(/ç/g, 'c').replace(/ö/g, 'o'),
        label: tour.category,
      })),
      ...(galleryCategories || []).map((cat) => ({ value: cat.value, label: cat.label }))
    ];

    // Tekrarları ayıkla
    const uniqueCategories = Array.from(
      new Map(allCategories.map((cat) => [cat.value, cat])).values()
    );

    return NextResponse.json(uniqueCategories);
  } catch (error) {
    console.error('Kategoriler yüklenirken hata:', error);
    return NextResponse.json({ error: 'Kategoriler yüklenemedi' }, { status: 500 });
  }
}

// POST - Yeni galeri kategorisi ekle
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { label, value } = body;
    if (!label || !value) {
      return NextResponse.json({ error: 'Eksik veri' }, { status: 400 });
    }

    // Aynı value varsa ekleme
    const { data: existing } = await supabase
      .from('gallery_categories')
      .select('id')
      .eq('value', value)
      .single();

    if (existing) {
      return NextResponse.json({ error: 'Bu kategori zaten var' }, { status: 409 });
    }

    const { data: newCat, error } = await supabase
      .from('gallery_categories')
      .insert({ label, value })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(newCat, { status: 201 });
  } catch (error) {
    console.error('Kategori eklenirken hata:', error);
    return NextResponse.json({ error: 'Kategori eklenemedi' }, { status: 500 });
  }
}

// DELETE - Galeri kategorisini sil (sadece gallery_categories tablosundakiler)
// Aynı zamanda o kategorideki tüm görselleri de siler
export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const value = searchParams.get('value');

    if (!value) {
      return NextResponse.json({ error: 'Kategori değeri gerekli' }, { status: 400 });
    }

    // Önce o kategorideki tüm görselleri sil
    const { error: galleryError } = await supabase
      .from('gallery')
      .delete()
      .eq('category', value);

    if (galleryError) throw galleryError;

    // Sonra kategori kaydını sil
    const { error: catError } = await supabase
      .from('gallery_categories')
      .delete()
      .eq('value', value);

    if (catError) throw catError;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Kategori silinirken hata:', error);
    return NextResponse.json({ error: 'Kategori silinemedi' }, { status: 500 });
  }
}
