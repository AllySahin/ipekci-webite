import { NextRequest, NextResponse } from 'next/server';
import supabase from '@/lib/supabase';
import { NetGSMService } from '@/lib/netgsm';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, recipients, message } = body;

    // Validasyon
    if (!type || !recipients || !message) {
      return NextResponse.json(
        { success: false, message: 'Eksik parametreler' },
        { status: 400 }
      );
    }

    if (recipients.length === 0) {
      return NextResponse.json(
        { success: false, message: 'En az bir alıcı seçmelisiniz' },
        { status: 400 }
      );
    }

    // NetGSM ayarlarını veritabanından çek
    const settings = await getNetGSMSettings();

    if (!settings.username || !settings.password) {
      return NextResponse.json(
        {
          success: false,
          message: 'NetGSM API bilgileri ayarlanmamış. Lütfen ayarlar sayfasından NetGSM bilgilerinizi girin.',
        },
        { status: 400 }
      );
    }

    // NetGSM servisi oluştur
    const netgsm = new NetGSMService({
      username: settings.username,
      password: settings.password,
      header: settings.header || 'IPEKCI',
      whatsappPhone: settings.whatsappPhone,
    });

    let result;

    // Mesaj tipine göre gönderim yap
    if (type === 'SMS') {
      result = await netgsm.sendSMS({ to: recipients, message });
    } else if (type === 'WhatsApp') {
      result = await netgsm.sendWhatsApp({ to: recipients, message });
    } else {
      return NextResponse.json(
        { success: false, message: 'Geçersiz mesaj tipi' },
        { status: 400 }
      );
    }

    // Mesaj logunu kaydet
    const { error } = await supabase.from('message_logs').insert({
      message_type: type,
      recipients: recipients,
      message: message,
      total_recipients: recipients.length,
      success_count: result.details?.success || 0,
      fail_count: result.details?.failed || 0,
      status: result.success ? 'completed' : 'failed',
      response: JSON.stringify(result.data),
      sent_by: 'Admin',
    });

    if (error) console.error('Mesaj logu kaydedilirken hata:', error);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Mesaj gönderme hatası:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Mesaj gönderilirken bir hata oluştu',
        details: { total: 0, success: 0, failed: 0 },
      },
      { status: 500 }
    );
  }
}

// NetGSM ayarlarını veritabanından çek
async function getNetGSMSettings() {
  try {
    const { data: settings } = await supabase
      .from('settings')
      .select('key, value')
      .in('key', ['netgsm_username', 'netgsm_password', 'netgsm_header', 'netgsm_whatsapp_phone']);

    const config: any = {};
    (settings || []).forEach((setting) => {
      const key = setting.key.replace('netgsm_', '');
      config[key] = setting.value;
    });

    return config;
  } catch (error) {
    console.error('NetGSM ayarları yüklenirken hata:', error);
    return {};
  }
}
