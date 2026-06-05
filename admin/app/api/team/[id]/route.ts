import { NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

// GET - Tek ekip üyesi
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { data: team, error } = await supabase
      .from('team')
      .select('*')
      .eq('id', parseInt(id))
      .single();

    if (error || !team) {
      return NextResponse.json({ error: 'Ekip üyesi bulunamadı' }, { status: 404 });
    }

    return NextResponse.json(team);
  } catch (error) {
    console.error('Ekip üyesi yüklenirken hata:', error);
    return NextResponse.json({ error: 'Ekip üyesi yüklenemedi' }, { status: 500 });
  }
}

// PUT - Ekip üyesi güncelle
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = await request.json();

    const { data: team, error } = await supabase
      .from('team')
      .update({
        name: data.name,
        position_tr: data.position_tr,
        position_ar: data.position_ar,
        bio_tr: data.bio_tr,
        bio_ar: data.bio_ar,
        image: data.image,
        order: data.order,
        is_active: data.isActive,
      })
      .eq('id', parseInt(id))
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(team);
  } catch (error) {
    console.error('Ekip üyesi güncellenirken hata:', error);
    return NextResponse.json({ error: 'Ekip üyesi güncellenemedi' }, { status: 500 });
  }
}

// DELETE - Ekip üyesi sil
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { error } = await supabase
      .from('team')
      .delete()
      .eq('id', parseInt(id));

    if (error) throw error;

    return NextResponse.json({ message: 'Ekip üyesi silindi' });
  } catch (error) {
    console.error('Ekip üyesi silinirken hata:', error);
    return NextResponse.json({ error: 'Ekip üyesi silinemedi' }, { status: 500 });
  }
}
