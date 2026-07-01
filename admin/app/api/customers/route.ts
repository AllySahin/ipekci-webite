import { NextRequest, NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

// GET - Tüm müşterileri listele
export async function GET(request: NextRequest) {
  try {
    const { data: customers, error } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    // snake_case → camelCase dönüşümü
    const mapped = (customers || []).map((c: any) => ({
      id: c.id,
      name: c.name,
      phone: c.phone,
      email: c.email,
      tourName: c.tour_name,
      notes: c.notes,
      source: c.source,
      isActive: c.is_active,
      createdAt: c.created_at,
    }));

    return NextResponse.json(mapped);
  } catch (error) {
    console.error('Müşteriler yüklenirken hata:', error);
    return NextResponse.json({ error: 'Müşteriler yüklenemedi' }, { status: 500 });
  }
}

// POST - Yeni müşteri ekle
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, email, tourName, notes, source } = body;

    // Validasyon
    if (!name || !phone) {
      return NextResponse.json(
        { error: 'Ad ve telefon alanları zorunludur' },
        { status: 400 }
      );
    }

    // Telefon numarası formatla ve valide et
    let formattedPhone: string;
    try {
      formattedPhone = formatPhoneNumber(phone);
    } catch (err: any) {
      return NextResponse.json(
        { error: err.message || 'Geçersiz telefon numarası' },
        { status: 400 }
      );
    }

    // Aynı telefondan müşteri var mı kontrol et
    const { data: existing } = await supabase
      .from('customers')
      .select('id')
      .eq('phone', formattedPhone)
      .single();

    if (existing) {
      return NextResponse.json(
        { error: 'Bu telefon numarası zaten kayıtlı' },
        { status: 400 }
      );
    }

    const { data: customer, error } = await supabase
      .from('customers')
      .insert({
        name,
        phone: formattedPhone,
        email: email || null,
        tour_name: tourName || null,
        notes: notes || null,
        source: source || 'manuel',
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(customer, { status: 201 });
  } catch (error) {
    console.error('Müşteri eklenirken hata:', error);
    return NextResponse.json({ error: 'Müşteri eklenemedi' }, { status: 500 });
  }
}

// Telefon numarasını formatla ve valide et
function formatPhoneNumber(phone: string): string {
  let cleaned = phone.replace(/\D/g, '');

  if (cleaned.startsWith('90')) cleaned = cleaned.substring(2);
  if (cleaned.startsWith('0')) cleaned = cleaned.substring(1);

  if (cleaned.length !== 10) {
    throw new Error('Telefon numarası 10 haneli olmalıdır (5XXXXXXXXX)');
  }

  if (!cleaned.startsWith('5')) {
    throw new Error('Türk cep telefonu 5 ile başlamalıdır');
  }

  return '+90' + cleaned;
}
