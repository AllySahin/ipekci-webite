import { NextRequest, NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

// GET - Tek müşteri getir
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { data: c, error } = await supabase
      .from('customers')
      .select('*')
      .eq('id', parseInt(id))
      .single();

    if (error || !c) {
      return NextResponse.json({ error: 'Müşteri bulunamadı' }, { status: 404 });
    }

    return NextResponse.json({
      id: c.id,
      name: c.name,
      phone: c.phone,
      email: c.email,
      tourName: c.tour_name,
      notes: c.notes,
      source: c.source,
      isActive: c.is_active,
      createdAt: c.created_at,
    });
  } catch (error) {
    console.error('Müşteri yüklenirken hata:', error);
    return NextResponse.json({ error: 'Müşteri yüklenemedi' }, { status: 500 });
  }
}

// PUT - Müşteri güncelle
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, phone, email, tourName, notes } = body;

    // Telefon numarası formatla ve valide et
    let formattedPhone = phone;
    if (phone) {
      try {
        formattedPhone = formatPhoneNumber(phone);
      } catch (err: any) {
        return NextResponse.json(
          { error: err.message || 'Geçersiz telefon numarası' },
          { status: 400 }
        );
      }
    }

    const { data: c, error } = await supabase
      .from('customers')
      .update({
        name,
        phone: formattedPhone,
        email: email || null,
        tour_name: tourName || null,
        notes: notes || null,
      })
      .eq('id', parseInt(id))
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      id: c.id,
      name: c.name,
      phone: c.phone,
      email: c.email,
      tourName: c.tour_name,
      notes: c.notes,
      source: c.source,
      isActive: c.is_active,
      createdAt: c.created_at,
    });
  } catch (error) {
    console.error('Müşteri güncellenirken hata:', error);
    return NextResponse.json({ error: 'Müşteri güncellenemedi' }, { status: 500 });
  }
}

// DELETE - Müşteri sil
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { error } = await supabase
      .from('customers')
      .delete()
      .eq('id', parseInt(id));

    if (error) throw error;

    return NextResponse.json({ message: 'Müşteri silindi' });
  } catch (error) {
    console.error('Müşteri silinirken hata:', error);
    return NextResponse.json({ error: 'Müşteri silinemedi' }, { status: 500 });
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