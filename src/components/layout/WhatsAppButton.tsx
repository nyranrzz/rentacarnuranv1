import { MessageCircle } from 'lucide-react';
import { useLanguage } from '../../i18n';
import { business } from '../../config/business';

export function WhatsAppButton() {
  const { t } = useLanguage();
  const message = t('Salam, avtomobil kirayəsi haqqında məlumat almaq istəyirəm.');
  const url = `https://wa.me/${business.whatsappPhone}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      // `whatsapp-fab` lets pages with a sticky bottom bar lift this button out
      // of the way (see the :has() rule in index.css).
      className="whatsapp-fab fixed bottom-6 right-6 z-50 w-14 h-14 bg-[#25D366] rounded-full flex items-center justify-center text-white shadow-lg shadow-[#25D366]/20 hover:scale-110 transition-[transform,bottom] duration-300"
      aria-label={t('WhatsApp ilə əlaqə')}
    >
      <MessageCircle className="w-7 h-7" />
    </a>
  );
}
