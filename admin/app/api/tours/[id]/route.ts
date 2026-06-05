import { NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

// GET - Tek bir turu getir
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { data: tour, error } = await supabase
      .from('tours')
      .select('*')
      .eq('id', parseInt(id))
      .single();

    if (error || !tour) {
      return NextResponse.json({ error: 'Tur bulunamadı' }, { status: 404 });
    }

    return NextResponse.json(tour);
  } catch (error) {
    console.error('Error fetching tour:', error);
    return NextResponse.json({ error: 'Tur yüklenirken hata oluştu' }, { status: 500 });
  }
}

// PUT - Turu güncelle
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = await request.json();

    const { data: tour, error } = await supabase
      .from('tours')
      .update({
        title_tr: data.title_tr,
        title_ar: data.title_ar,
        description_tr: data.description_tr,
        description_ar: data.description_ar,
        category: data.category,
        departure_city: data.departure_city,
        departure_date: new Date(data.departure_date).toISOString(),
        return_date: new Date(data.return_date).toISOString(),
        days: data.days,
        nights: data.nights,
        price_2_person: data.price_2_person,
        price_3_person: data.price_3_person,
        price_4_person: data.price_4_person,
        airline: data.airline,
        hotel_makkah: data.hotel_makkah || null,
        hotel_madinah: data.hotel_madinah || null,
        kaaba_distance: data.kaaba_distance || null,
        masjid_distance: data.masjid_distance || null,
        hotel_name: data.hotel_name || null,
        image: data.image,
        package_name_tr: data.package_name_tr,
        package_name_ar: data.package_name_ar,
        included_tr: data.included_tr || [],
        included_ar: data.included_ar || [],
        excluded_tr: data.excluded_tr || [],
        excluded_ar: data.excluded_ar || [],
        itinerary_tr: data.itinerary_tr || [],
        itinerary_ar: data.itinerary_ar || [],
        is_active: data.isActive ?? true,
        featured: data.featured ?? false,
      })
      .eq('id', parseInt(id))
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(tour);
  } catch (error: any) {
    console.error('Error updating tour:', error);
    return NextResponse.json({ 
      error: 'Tur güncellenirken hata oluştu',
      details: error?.message || 'Bilinmeyen hata'
    }, { status: 500 });
  }
}

// DELETE - Turu sil
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { error } = await supabase
      .from('tours')
      .delete()
      .eq('id', parseInt(id));

    if (error) throw error;

    return NextResponse.json({ message: 'Tur başarıyla silindi' });
  } catch (error: any) {
    console.error('Error deleting tour:', error);
    return NextResponse.json({ 
      error: 'Tur silinirken hata oluştu',
      details: error?.message || 'Bilinmeyen hata'
    }, { status: 500 });
  }
}

// PATCH - Tur durumunu güncelle (aktif/pasif)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { isActive, featured } = await request.json();

    const updateData: any = {};
    if (isActive !== undefined) updateData.is_active = isActive;
    if (featured !== undefined) updateData.featured = featured;

    const { data: tour, error } = await supabase
      .from('tours')
      .update(updateData)
      .eq('id', parseInt(id))
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(tour);
  } catch (error: any) {
    console.error('Error updating tour status:', error);
    return NextResponse.json({ error: 'Tur durumu güncellenirken hata oluştu' }, { status: 500 });
  }
}
