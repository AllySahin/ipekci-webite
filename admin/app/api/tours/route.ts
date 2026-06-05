import { NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

// GET - Tüm turları getir
export async function GET() {
  try {
    const { data: tours, error } = await supabase
      .from('tours')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json(tours);
  } catch (error) {
    console.error('Error fetching tours:', error);
    return NextResponse.json({ error: 'Turlar yüklenirken hata oluştu' }, { status: 500 });
  }
}

// POST - Yeni tur ekle
export async function POST(request: Request) {
  try {
    const data = await request.json();

    const { data: tour, error } = await supabase
      .from('tours')
      .insert({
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
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(tour, { status: 201 });
  } catch (error: any) {
    console.error('Error creating tour:', error);
    return NextResponse.json({ 
      error: 'Tur oluşturulurken hata oluştu',
      details: error?.message || 'Bilinmeyen hata'
    }, { status: 500 });
  }
}
