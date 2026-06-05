import { NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

// GET - Tüm ekip üyelerini listele
export async function GET() {
  try {
    const { data: team, error } = await supabase
      .from('team')
      .select('*')
      .order('order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json(team);
  } catch (error) {
    console.error('Ekip üyeleri yüklenirken hata:', error);
    return NextResponse.json({ error: 'Ekip üyeleri yüklenemedi' }, { status: 500 });
  }
}

// POST - Yeni ekip üyesi ekle
export async function POST(request: Request) {
  try {
    const data = await request.json();

    if (!data.name || !data.position_tr || !data.position_ar) {
      return NextResponse.json(
        { error: 'Ad, Türkçe pozisyon ve Arapça pozisyon zorunludur' },
        { status: 400 }
      );
    }

    const { data: team, error } = await supabase
      .from('team')
      .insert({
        name: data.name,
        position_tr: data.position_tr,
        position_ar: data.position_ar,
        bio_tr: data.bio_tr || '',
        bio_ar: data.bio_ar || '',
        image: data.image || '',
        order: data.order || 0,
        is_active: data.isActive !== undefined ? data.isActive : true,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(team, { status: 201 });
  } catch (error) {
    console.error('Ekip üyesi eklenirken hata:', error);
    return NextResponse.json({ error: 'Ekip üyesi eklenemedi' }, { status: 500 });
  }
}
