// NetGSM API Integration Helper

interface NetGSMConfig {
  username: string;
  password: string;
  header?: string; // SMS başlığı
  whatsappPhone?: string; // WhatsApp Business telefon numarası
}

interface SendSMSParams {
  to: string[]; // Telefon numaraları array
  message: string;
}

interface SendWhatsAppParams {
  to: string[]; // Telefon numaraları array
  message: string;
  templateId?: string; // WhatsApp şablon ID
}

interface NetGSMResponse {
  success: boolean;
  message: string;
  data?: any;
  details?: {
    total: number;
    success: number;
    failed: number;
  };
}

export class NetGSMService {
  private config: NetGSMConfig;
  private baseUrl = 'https://api.netgsm.com.tr';

  constructor(config: NetGSMConfig) {
    this.config = config;
  }

  /**
   * SMS Gönderimi
   */
  async sendSMS(params: SendSMSParams): Promise<NetGSMResponse> {
    try {
      const { to, message } = params;

      // Telefon numaralarını formatla (90XXXXXXXXXX)
      const formattedPhones = to.map(phone => this.formatPhone(phone));

      console.log('=== NetGSM SMS Debug ===');
      console.log('Username:', this.config.username);
      console.log('Header:', this.config.header);
      console.log('Original phones:', to);
      console.log('Formatted phones:', formattedPhones);

      // NetGSM SMS API endpoint
      const url = `${this.baseUrl}/sms/send/get`;
      
      const queryParams = new URLSearchParams({
        usercode: this.config.username,
        password: this.config.password,
        gsmno: formattedPhones.join(','),
        message: message,
        msgheader: this.config.header || 'IPEKCI',
        filter: '0', // Türkçe karakter filtresi
      });

      console.log('API URL:', `${url}?${queryParams.toString().replace(this.config.password, '***')}`);

      const response = await fetch(`${url}?${queryParams.toString()}`);
      const result = await response.text();

      console.log('NetGSM Response:', result);
      console.log('======================');

      // NetGSM response kodlarını parse et
      return this.parseSMSResponse(result, to.length);
    } catch (error) {
      console.error('NetGSM SMS Error:', error);
      return {
        success: false,
        message: 'SMS gönderimi sırasında hata oluştu',
        details: {
          total: params.to.length,
          success: 0,
          failed: params.to.length,
        },
      };
    }
  }

  /**
   * WhatsApp Mesaj Gönderimi
   */
  async sendWhatsApp(params: SendWhatsAppParams): Promise<NetGSMResponse> {
    try {
      const { to, message, templateId } = params;

      // Telefon numaralarını formatla
      const formattedPhones = to.map(phone => this.formatPhone(phone));

      // NetGSM WhatsApp API endpoint
      const url = `${this.baseUrl}/whatsapp/send`;

      const body = {
        usercode: this.config.username,
        password: this.config.password,
        phone: this.config.whatsappPhone,
        to: formattedPhones,
        message: message,
        template_id: templateId,
      };

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const result = await response.json();

      return this.parseWhatsAppResponse(result, to.length);
    } catch (error) {
      console.error('NetGSM WhatsApp Error:', error);
      return {
        success: false,
        message: 'WhatsApp gönderimi sırasında hata oluştu',
        details: {
          total: params.to.length,
          success: 0,
          failed: params.to.length,
        },
      };
    }
  }

  /**
   * Bakiye Sorgulama
   */
  async checkBalance(): Promise<{ balance: number; currency: string }> {
    try {
      const url = `${this.baseUrl}/balance/list/get`;
      const queryParams = new URLSearchParams({
        usercode: this.config.username,
        password: this.config.password,
      });

      const response = await fetch(`${url}?${queryParams.toString()}`);
      const result = await response.text();

      const balance = parseFloat(result);
      return {
        balance: isNaN(balance) ? 0 : balance,
        currency: 'TRY',
      };
    } catch (error) {
      console.error('NetGSM Balance Error:', error);
      return { balance: 0, currency: 'TRY' };
    }
  }

  /**
   * Telefon numarasını NetGSM formatına çevir
   */
  private formatPhone(phone: string): string {
    // Tüm özel karakterleri temizle
    let cleaned = phone.replace(/\D/g, '');

    // Başta +90 varsa kaldır
    if (cleaned.startsWith('90')) {
      cleaned = cleaned.substring(2);
    }

    // Başta 0 varsa kaldır
    if (cleaned.startsWith('0')) {
      cleaned = cleaned.substring(1);
    }

    // 90 prefixi ekle
    return '90' + cleaned;
  }

  /**
   * SMS yanıtını parse et
   */
  private parseSMSResponse(response: string, totalCount: number): NetGSMResponse {
    const trimmed = response.trim();
    // NetGSM başarılı yanıt formatı: "00 17829180751838430247633235" (kod + bulk ID)
    // NetGSM hata yanıtı formatı: sadece "02" gibi tek bir kod
    const parts = trimmed.split(' ');
    const code = parts[0]; // İlk kelime = yanıt kodu
    const bulkId = parts[1] || null; // İkinci kelime = bulk ID (sadece başarılı yanıtta var)

    // NetGSM SMS Response Codes
    const responseCodes: { [key: string]: string } = {
      '00': 'Mesaj başarıyla gönderildi',
      '01': 'Mesaj gönderildi (Rapor bekleniyor)',
      '02': 'Hatalı kullanıcı adı veya şifre',
      '20': 'Mesaj metninde hata var',
      '30': 'Geçersiz telefon numarası',
      '40': 'Mesaj başlığı (header) hatalı',
      '50': 'Yetersiz bakiye',
      '51': 'Hesap askıya alınmış',
      '70': 'Hatalı sorgu',
      '85': 'Geçersiz tarih formatı',
    };

    const isSuccess = code === '00' || code === '01';
    const message = responseCodes[code] || `Bilinmeyen hata kodu: ${code}`;

    return {
      success: isSuccess,
      message: message,
      data: { code, bulkId, raw: response },
      details: {
        total: totalCount,
        success: isSuccess ? totalCount : 0,
        failed: isSuccess ? 0 : totalCount,
      },
    };
  }

  /**
   * WhatsApp yanıtını parse et
   */
  private parseWhatsAppResponse(response: any, totalCount: number): NetGSMResponse {
    // NetGSM WhatsApp API yanıt formatı değişkenlik gösterebilir
    // Başarılı yanıt örneği: { status: 'success', message_id: '12345' }
    
    const isSuccess = response.status === 'success' || response.code === '00';

    return {
      success: isSuccess,
      message: response.message || (isSuccess ? 'WhatsApp mesajı gönderildi' : 'WhatsApp gönderimi başarısız'),
      data: response,
      details: {
        total: totalCount,
        success: isSuccess ? totalCount : 0,
        failed: isSuccess ? 0 : totalCount,
      },
    };
  }

  /**
   * Test Connection - API bilgilerinin doğruluğunu test et
   */
  async testConnection(): Promise<{ success: boolean; message: string }> {
    try {
      const balance = await this.checkBalance();
      
      if (balance.balance >= 0) {
        return {
          success: true,
          message: `Bağlantı başarılı! Bakiye: ${balance.balance.toFixed(2)} ${balance.currency}`,
        };
      } else {
        return {
          success: false,
          message: 'API bilgileri hatalı',
        };
      }
    } catch (error) {
      return {
        success: false,
        message: 'Bağlantı hatası',
      };
    }
  }
}

// NetGSM servisini başlat
export async function getNetGSMService(): Promise<NetGSMService | null> {
  try {
    // Ayarlardan NetGSM bilgilerini çek
    // Bu kısım veritabanından çekilecek
    const config = {
      username: process.env.NETGSM_USERNAME || '',
      password: process.env.NETGSM_PASSWORD || '',
      header: process.env.NETGSM_HEADER || 'IPEKCI',
      whatsappPhone: process.env.NETGSM_WHATSAPP_PHONE || '',
    };

    if (!config.username || !config.password) {
      console.warn('NetGSM credentials not configured');
      return null;
    }

    return new NetGSMService(config);
  } catch (error) {
    console.error('Failed to initialize NetGSM service:', error);
    return null;
  }
}
