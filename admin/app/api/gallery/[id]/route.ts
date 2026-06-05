import { NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

// GET - Tek galeri görseli
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { data: gallery, error } = await supabase
      .from('gallery')
      .select('*')
      .eq('id', parseInt(id))
      .single();

    if (error || !gallery) {
      return NextResponse.json({ error: 'Görsel bulunamadı' }, { status: 404 });
    }

    return NextResponse.json(gallery);
  } catch (error) {
    console.error('Görsel yüklenirken hata:', error);
    return NextResponse.json({ error: 'Görsel yüklenemedi' }, { status: 500 });
  }
}

// PUT - Galeri güncelle
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = await request.json();

    const { data: gallery, error } = await supabase
      .from('gallery')
      .update({
        title_tr: data.title_tr,
        title_ar: data.title_ar,
        description_tr: data.description_tr,
        description_ar: data.description_ar,
        image: data.image,
        category: data.category,
        order: data.order,
        is_active: data.isActive,
      })
      .eq('id', parseInt(id))
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(gallery);
  } catch (error) {
    console.error('Görsel güncellenirken hata:', error);
    return NextResponse.json({ error: 'Görsel güncellenemedi' }, { status: 500 });
  }
}

// DELETE - Galeri sil
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { error } = await supabase
      .from('gallery')
      .delete()
      .eq('id', parseInt(id));

    if (error) throw error;

    return NextResponse.json({ message: 'Görsel silindi' });
  } catch (error) {
    console.error('Görsel silinirken hata:', error);
    return NextResponse.json({ error: 'Görsel silinemedi' }, { status: 500 });
  }
}
