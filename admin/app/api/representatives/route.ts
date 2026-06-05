import { NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

// GET - Tüm temsilcileri getir
export async function GET() {
  try {
    const { data: representatives, error } = await supabase
      .from('representatives')
      .select('*')
      .order('order', { ascending: true })
      .order('city', { ascending: true });

    if (error) throw error;

    return NextResponse.json(representatives);
  } catch (error) {
    console.error('Temsilciler getirilirken hata:', error);
    return NextResponse.json({ error: 'Temsilciler getirilirken bir hata oluştu' }, { status: 500 });
  }
}

// POST - Yeni temsilci ekle
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { city, name, phone, email, address, image, order, isActive } = body;

    const { data: representative, error } = await supabase
      .from('representatives')
      .insert({
        city,
        name,
        phone,
        email,
        address,
        image,
        order: order || 0,
        is_active: isActive !== undefined ? isActive : true,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(representative);
  } catch (error) {
    console.error('Temsilci eklenirken hata:', error);
    return NextResponse.json({ error: 'Temsilci eklenirken bir hata oluştu' }, { status: 500 });
  }
}
