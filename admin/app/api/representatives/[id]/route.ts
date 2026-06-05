import { NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

// GET - Tek bir temsilciyi getir
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { data: representative, error } = await supabase
      .from('representatives')
      .select('*')
      .eq('id', parseInt(id))
      .single();

    if (error || !representative) {
      return NextResponse.json({ error: 'Temsilci bulunamadı' }, { status: 404 });
    }

    return NextResponse.json(representative);
  } catch (error) {
    console.error('Temsilci getirilirken hata:', error);
    return NextResponse.json({ error: 'Temsilci getirilirken bir hata oluştu' }, { status: 500 });
  }
}

// PUT - Temsilciyi güncelle
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { city, name, phone, email, address, image, order, isActive } = body;

    const { data: representative, error } = await supabase
      .from('representatives')
      .update({
        city,
        name,
        phone,
        email,
        address,
        image,
        order,
        is_active: isActive,
      })
      .eq('id', parseInt(id))
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(representative);
  } catch (error) {
    console.error('Temsilci güncellenirken hata:', error);
    return NextResponse.json({ error: 'Temsilci güncellenirken bir hata oluştu' }, { status: 500 });
  }
}

// DELETE - Temsilciyi sil
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { error } = await supabase
      .from('representatives')
      .delete()
      .eq('id', parseInt(id));

    if (error) throw error;

    return NextResponse.json({ message: 'Temsilci silindi' });
  } catch (error) {
    console.error('Temsilci silinirken hata:', error);
    return NextResponse.json({ error: 'Temsilci silinirken bir hata oluştu' }, { status: 500 });
  }
}
