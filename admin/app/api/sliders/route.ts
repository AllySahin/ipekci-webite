import { NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

// GET - Tüm slider'ları getir
export async function GET() {
  try {
    const { data: sliders, error } = await supabase
      .from('sliders')
      .select('*')
      .order('order', { ascending: true });

    if (error) throw error;

    return NextResponse.json(sliders);
  } catch (error) {
    console.error('Error fetching sliders:', error);
    return NextResponse.json({ error: "Slider'lar yüklenirken hata oluştu" }, { status: 500 });
  }
}

// POST - Yeni slider ekle
export async function POST(request: Request) {
  try {
    const data = await request.json();

    const { data: slider, error } = await supabase
      .from('sliders')
      .insert({
        title_tr: data.title_tr,
        title_ar: data.title_ar,
        subtitle_tr: data.subtitle_tr || null,
        subtitle_ar: data.subtitle_ar || null,
        image: data.image,
        link: data.link || null,
        order: data.order || 0,
        is_active: data.isActive ?? true,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(slider, { status: 201 });
  } catch (error: any) {
    console.error('Error creating slider:', error);
    return NextResponse.json({ 
      error: 'Slider oluşturulurken hata oluştu',
      details: error?.message || 'Bilinmeyen hata'
    }, { status: 500 });
  }
}
