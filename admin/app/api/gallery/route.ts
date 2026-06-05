import { NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

// GET - Tüm galeri görselleri
export async function GET() {
  try {
    const { data: gallery, error } = await supabase
      .from('gallery')
      .select('*')
      .order('order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json(gallery);
  } catch (error) {
    console.error('Galeri yüklenirken hata:', error);
    return NextResponse.json({ error: 'Galeri yüklenemedi' }, { status: 500 });
  }
}

// POST - Yeni galeri görseli ekle
export async function POST(request: Request) {
  try {
    const data = await request.json();

    if (!data.title_tr || !data.title_ar || !data.image || !data.category) {
      return NextResponse.json(
        { error: 'Başlık (TR/AR), görsel ve kategori zorunludur' },
        { status: 400 }
      );
    }

    const { data: gallery, error } = await supabase
      .from('gallery')
      .insert({
        title_tr: data.title_tr,
        title_ar: data.title_ar,
        description_tr: data.description_tr || '',
        description_ar: data.description_ar || '',
        image: data.image,
        category: data.category,
        order: data.order || 0,
        is_active: data.isActive !== undefined ? data.isActive : true,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(gallery, { status: 201 });
  } catch (error) {
    console.error('Galeri eklenirken hata:', error);
    return NextResponse.json({ error: 'Galeri eklenemedi' }, { status: 500 });
  }
}
