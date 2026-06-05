import { NextRequest, NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

// GET - Ayarları getir
export async function GET(request: NextRequest) {
  try {
    const { data: settings, error } = await supabase
      .from('settings')
      .select('*');

    if (error) throw error;

    // Key-value object'e çevir
    const settingsObj: { [key: string]: string } = {};
    (settings || []).forEach((setting) => {
      settingsObj[setting.key] = setting.value;
    });

    return NextResponse.json(settingsObj);
  } catch (error) {
    console.error('Ayarlar yüklenirken hata:', error);
    return NextResponse.json({ error: 'Ayarlar yüklenemedi' }, { status: 500 });
  }
}

// POST - Ayarları kaydet/güncelle
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Her ayar için upsert yap
    const upsertData = Object.entries(body).map(([key, value]) => ({
      key,
      value: value as string,
    }));

    const { error } = await supabase
      .from('settings')
      .upsert(upsertData, { onConflict: 'key' });

    if (error) throw error;

    return NextResponse.json({ success: true, message: 'Ayarlar kaydedildi' });
  } catch (error) {
    console.error('Ayarlar kaydedilirken hata:', error);
    return NextResponse.json({ error: 'Ayarlar kaydedilemedi' }, { status: 500 });
  }
}
