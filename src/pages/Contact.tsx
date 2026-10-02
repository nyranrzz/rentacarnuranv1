import { FormEvent, useState } from 'react';
import { Mail, MapPin, Phone, MessageCircle } from 'lucide-react';
import { useLanguage } from '../i18n';
import { business } from '../config/business';
import { openWhatsApp } from '../lib/whatsapp';

export function Contact() {
  const { t } = useLanguage();
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = [
      `📩 *Əlaqə formu — ${business.name}*`,
      `Ad: ${form.name}`,
      `Email: ${form.email}`,
      `Telefon: ${form.phone}`,
      '',
      form.message,
    ].join('\n');
    openWhatsApp(text);
    setSent(true);
  };

  return (
    <div className="pt-24 pb-12 bg-background min-h-screen md:pb-16">
      <div className="container mx-auto px-4 md:px-6 max-w-5xl">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">{t('Əlaqə')}</h1>
        <p className="text-text-muted mb-10 max-w-2xl">
          {t('Suallarınız və ya rezervasiya üçün bizimlə əlaqə saxlayın. WhatsApp ən sürətli kanaldır.')}
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2 flex flex-col gap-4">
            <a href={`tel:${business.whatsappPhone}`} className="flex items-center gap-3 rounded-2xl border border-border-subtle bg-surface p-4 hover:border-primary transition-colors">
              <Phone className="w-5 h-5 text-primary" />
              <span>{business.displayPhone}</span>
            </a>
            <a href={`mailto:${business.email}`} className="flex items-center gap-3 rounded-2xl border border-border-subtle bg-surface p-4 hover:border-primary transition-colors">
              <Mail className="w-5 h-5 text-primary" />
              <span>{business.email}</span>
            </a>
            <div className="flex items-start gap-3 rounded-2xl border border-border-subtle bg-surface p-4">
              <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <span className="text-sm text-text-muted">{t(business.addressAz)}</span>
            </div>
            <button
              type="button"
              onClick={() => openWhatsApp(t('Salam, avtomobil kirayəsi haqqında məlumat almaq istəyirəm.'))}
              className="flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] text-white p-4 font-bold hover:opacity-90"
            >
              <MessageCircle className="w-5 h-5" /> {t('WhatsApp ilə əlaqə')}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="lg:col-span-3 rounded-3xl border border-border-subtle bg-surface p-6 md:p-8 flex flex-col gap-4">
            {sent ? (
              <p className="text-primary font-medium py-8 text-center">
                {t('Mesajınız hazırlandı. WhatsApp-da göndərməyi tamamlayın.')}
              </p>
            ) : (
              <>
                <div>
                  <label className="block text-sm text-text-muted mb-2">{t('Ad')}</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full bg-background border border-border-subtle rounded-xl p-3 outline-none focus:border-primary" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-text-muted mb-2">Email</label>
                    <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full bg-background border border-border-subtle rounded-xl p-3 outline-none focus:border-primary" />
                  </div>
                  <div>
                    <label className="block text-sm text-text-muted mb-2">{t('Telefon')}</label>
                    <input type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+994 50 ..." className="w-full bg-background border border-border-subtle rounded-xl p-3 outline-none focus:border-primary" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-text-muted mb-2">{t('Mesaj')}</label>
                  <textarea required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full bg-background border border-border-subtle rounded-xl p-3 outline-none focus:border-primary resize-y" />
                </div>
                <button type="submit" className="rounded-xl bg-primary text-background py-3 font-bold hover:bg-primary-hover">
                  {t('WhatsApp ilə göndər')}
                </button>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
