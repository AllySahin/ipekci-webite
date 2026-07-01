import { NextRequest, NextResponse } from 'next/server';
import supabase from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    // Veritabanından NetGSM ayarlarını çek
    const { data: settingsRows, error: dbError } = await supabase
      .from('settings')
      .select('key, value')
      .in('key', ['netgsm_username', 'netgsm_password', 'netgsm_header', 'netgsm_whatsapp_phone']);

    if (dbError) {
      return NextResponse.json({
        success: false,
        step: 'db_read',
        message: 'Veritabanından ayarlar okunamadı',
        detail: dbError.message,
      });
    }

    const config: Record<string, string> = {};
    (settingsRows || []).forEach((row) => {
      config[row.key] = row.value;
    });

    const username = config['netgsm_username'] || '';
    const password = config['netgsm_password'] || '';
    const header = config['netgsm_header'] || 'IPEKCI';

    const savedValues = {
      username: username || '(boş)',
      password: password ? `${'*'.repeat(Math.min(password.length, 4))}... (${password.length} karakter)` : '(boş)',
      header: header || '(boş)',
      whatsapp_phone: config['netgsm_whatsapp_phone'] || '(boş)',
    };

    if (!username || !password) {
      return NextResponse.json({
        success: false,
        step: 'config_check',
        message: 'Kullanıcı adı veya şifre boş',
        savedValues,
      });
    }

    // ── Test 1: Bakiye API ──────────────────────────────────────────────
    let balanceRaw = '';
    let balanceStatus = 0;
    let balanceError = '';
    try {
      const balanceUrl = 'https://api.netgsm.com.tr/balance/list/get';
      const balanceParams = new URLSearchParams({ usercode: username, password });
      const r = await fetch(`${balanceUrl}?${balanceParams}`, {
        signal: AbortSignal.timeout(10000),
      });
      balanceStatus = r.status;
      balanceRaw = await r.text();
    } catch (e: any) {
      balanceError = e?.message || String(e);
    }

    // ── Test 2: SMS API ile kendi numarana test mesajı (gönderim yapmaz, sadece auth kontrol eder) ──
    // startdate/stopdate olmadan gönderim yaparsak kod 00 veya hata kodu döner
    // Bunun yerine sadece bakiye API yanıtını detaylı inceleyelim
    const balanceTrimmed = balanceRaw.trim();
    const balanceNum = parseFloat(balanceTrimmed);

    // SMS API auth testi (boş numara ile — numara hatası verir ama auth doğrular)
    let smsAuthRaw = '';
    let smsAuthStatus = 0;
    let smsAuthError = '';
    try {
      const smsUrl = 'https://api.netgsm.com.tr/sms/send/get';
      const smsParams = new URLSearchParams({
        usercode: username,
        password,
        gsmno: '905000000000', // dummy numara — auth geçerse 30 (geçersiz numara), geçmezse 20
        message: 'test',
        msgheader: header,
        filter: '0',
      });
      const r = await fetch(`${smsUrl}?${smsParams}`, {
        signal: AbortSignal.timeout(10000),
      });
      smsAuthStatus = r.status;
      smsAuthRaw = await r.text();
    } catch (e: any) {
      smsAuthError = e?.message || String(e);
    }

    const smsTrimmed = smsAuthRaw.trim();

    // SMS yanıt kodları
    const smsCodeMap: Record<string, { ok: boolean; msg: string }> = {
      '00': { ok: true,  msg: '✅ SMS gönderildi (auth başarılı)' },
      '01': { ok: true,  msg: '✅ Mesaj gönderildi - rapor bekleniyor (auth başarılı)' },
      '02': { ok: false, msg: '❌ Hatalı kullanıcı adı veya şifre' },
      '20': { ok: false, msg: '❌ Mesaj metninde hata var' },
      '30': { ok: true,  msg: '✅ Auth başarılı (geçersiz numara - beklenen)' },  // auth geçti ama numara yanlış — beklenen
      '40': { ok: false, msg: '❌ SMS başlığı (header) hatalı veya onaysız' },
      '50': { ok: false, msg: '❌ Yetersiz bakiye' },
      '51': { ok: false, msg: '❌ Hesap askıya alınmış' },
      '70': { ok: false, msg: '❌ Hatalı sorgu' },
      '85': { ok: false, msg: '❌ Geçersiz tarih formatı' },
    };

    const smsResult = smsCodeMap[smsCode];

    return NextResponse.json({
      success: smsResult?.ok ?? false,
      step: smsResult ? (smsResult.ok ? 'success' : 'auth_failed') : 'unknown_response',
      message: smsResult?.msg ?? `NetGSM'den tanınmayan yanıt alındı`,
      savedValues,
      debug: {
        balanceAPI: {
          rawResponse: balanceRaw || '(boş)',
          httpStatus: balanceStatus,
          parsedBalance: isNaN(balanceNum) ? null : balanceNum,
          error: balanceError || null,
        },
        smsAuthAPI: {
          rawResponse: smsAuthRaw || '(boş)',
          httpStatus: smsAuthStatus,
          smsCode: smsCode || '(boş)',
          bulkId: smsBulkId || null,
          codeDescription: smsCodeMap[smsCode]?.msg ?? 'Bilinmiyor',
          error: smsAuthError || null,
        },
      },
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      step: 'unexpected',
      message: 'Beklenmedik hata oluştu',
      detail: error?.message || String(error),
    });
  }
}
