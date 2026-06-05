import { NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

// GET - Tüm yorumları listele
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status'); // approved, pending, all

    let query = supabase
      .from('comments')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (status === 'approved') {
      query = query.eq('is_approved', true);
    } else if (status === 'pending') {
      query = query.eq('is_approved', false);
    }

    const { data: comments, error } = await query;

    if (error) throw error;

    return NextResponse.json(comments);
  } catch (error) {
    console.error('Yorumlar yüklenirken hata:', error);
    return NextResponse.json({ error: 'Yorumlar yüklenemedi' }, { status: 500 });
  }
}

// POST - Yeni yorum ekle
export async function POST(request: Request) {
  try {
    const data = await request.json();

    if (!data.name || !data.comment) {
      return NextResponse.json(
        { error: 'Ad ve yorum zorunludur' },
        { status: 400 }
      );
    }

    const { data: comment, error } = await supabase
      .from('comments')
      .insert({
        name: data.name,
        email: data.email || null,
        comment: data.comment,
        rating: data.rating || 5,
        is_approved: false,
        is_active: true,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    console.error('Yorum eklenirken hata:', error);
    return NextResponse.json({ error: 'Yorum eklenemedi' }, { status: 500 });
  }
}
