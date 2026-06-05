import { NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

// PUT - Yorumu güncelle
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params;
    const id = parseInt(idParam);
    const data = await request.json();

    const { data: comment, error } = await supabase
      .from('comments')
      .update({
        name: data.name,
        email: data.email,
        comment: data.comment,
        rating: data.rating,
        is_approved: data.isApproved,
        is_active: data.isActive,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(comment);
  } catch (error) {
    console.error('Yorum güncellenirken hata:', error);
    return NextResponse.json({ error: 'Yorum güncellenemedi' }, { status: 500 });
  }
}

// DELETE - Yorumu sil
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idParam } = await params;
    const id = parseInt(idParam);

    const { error } = await supabase
      .from('comments')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ message: 'Yorum silindi' });
  } catch (error) {
    console.error('Yorum silinirken hata:', error);
    return NextResponse.json({ error: 'Yorum silinemedi' }, { status: 500 });
  }
}
