import { NextRequest, NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

// GET - Mesaj geçmişini listele
export async function GET(request: NextRequest) {
  try {
    const { data: logs, error } = await supabase
      .from('message_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) throw error;

    return NextResponse.json(logs);
  } catch (error) {
    console.error('Mesaj geçmişi yüklenirken hata:', error);
    return NextResponse.json({ error: 'Mesaj geçmişi yüklenemedi' }, { status: 500 });
  }
}
