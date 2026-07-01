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

    if (!data.image || !data.category) {
      return NextResponse.json(
        { error: 'Görsel ve kategori zorunludur' },
        { status: 400 }
      );
    }

    const { data: gallery, error } = await supabase
      .from('gallery')
      .insert({
        title_tr: data.title_tr || '',
        title_ar: data.title_ar || '',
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

// PUT - Toplu görsel ekleme (images dizisi)
export async function PUT(request: Request) {
  try {
    const data = await request.json();
    const { images, category, order, isActive } = data;

    if (!Array.isArray(images) || images.length === 0 || !category) {
      return NextResponse.json(
        { error: 'Görseller ve kategori zorunludur' },
        { status: 400 }
      );
    }

    const rows = images.map((url: string, i: number) => ({
      title_tr: '',
      title_ar: '',
      description_tr: '',
      description_ar: '',
      image: url,
      category,
      order: (order || 0) + i,
      is_active: isActive !== undefined ? isActive : true,
    }));

    const { data: gallery, error } = await supabase
      .from('gallery')
      .insert(rows)
      .select();

    if (error) throw error;

    return NextResponse.json(gallery, { status: 201 });
  } catch (error) {
    console.error('Toplu galeri eklenirken hata:', error);
    return NextResponse.json({ error: 'Görseller eklenemedi' }, { status: 500 });
  }
}

// DELETE - Toplu görsel sil ({ ids: number[] })
export async function DELETE(request: Request) {
  try {
    const { ids } = await request.json();

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: 'Silinecek görsel ID listesi gerekli' }, { status: 400 });
    }

    const { error } = await supabase
      .from('gallery')
      .delete()
      .in('id', ids);

    if (error) throw error;

    return NextResponse.json({ deleted: ids.length });
  } catch (error) {
    console.error('Toplu silme hatası:', error);
    return NextResponse.json({ error: 'Görseller silinemedi' }, { status: 500 });
  }
}
