import { NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

// GET - Tek bir slider getir
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { data: slider, error } = await supabase
      .from('sliders')
      .select('*')
      .eq('id', parseInt(id))
      .single();

    if (error || !slider) {
      return NextResponse.json({ error: 'Slider bulunamadı' }, { status: 404 });
    }

    return NextResponse.json(slider);
  } catch (error) {
    console.error('Error fetching slider:', error);
    return NextResponse.json({ error: 'Slider yüklenirken hata oluştu' }, { status: 500 });
  }
}

// PUT - Slider güncelle
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = await request.json();

    const { data: slider, error } = await supabase
      .from('sliders')
      .update({
        title_tr: data.title_tr,
        title_ar: data.title_ar,
        subtitle_tr: data.subtitle_tr || null,
        subtitle_ar: data.subtitle_ar || null,
        image: data.image,
        link: data.link || null,
        order: data.order || 0,
        is_active: data.isActive ?? true,
      })
      .eq('id', parseInt(id))
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(slider);
  } catch (error: any) {
    console.error('Error updating slider:', error);
    return NextResponse.json({ 
      error: 'Slider güncellenirken hata oluştu',
      details: error?.message || 'Bilinmeyen hata'
    }, { status: 500 });
  }
}

// DELETE - Slider sil
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { error } = await supabase
      .from('sliders')
      .delete()
      .eq('id', parseInt(id));

    if (error) throw error;

    return NextResponse.json({ message: 'Slider başarıyla silindi' });
  } catch (error: any) {
    console.error('Error deleting slider:', error);
    return NextResponse.json({ 
      error: 'Slider silinirken hata oluştu',
      details: error?.message || 'Bilinmeyen hata'
    }, { status: 500 });
  }
}

// PATCH - Slider durumunu/sıralamasını güncelle
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { isActive, order } = await request.json();

    const updateData: any = {};
    if (isActive !== undefined) updateData.is_active = isActive;
    if (order !== undefined) updateData.order = order;

    const { data: slider, error } = await supabase
      .from('sliders')
      .update(updateData)
      .eq('id', parseInt(id))
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(slider);
  } catch (error: any) {
    console.error('Error updating slider status:', error);
    return NextResponse.json({ 
      error: 'Slider durumu güncellenirken hata oluştu',
      details: error?.message || 'Bilinmeyen hata'
    }, { status: 500 });
  }
}
