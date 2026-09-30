import { Link } from 'react-router-dom';
import { Instagram, Facebook, MapPin, Phone, Mail } from 'lucide-react';
import { useLanguage } from '../../i18n';
import { business } from '../../config/business';

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="bg-surface-light border-t border-border-subtle pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          <div className="flex flex-col gap-6">
            <Link to="/" className="text-2xl font-bold tracking-tighter text-text-main flex items-center gap-2">
              NURAN <span className="text-primary font-medium tracking-normal text-sm border border-primary/30 px-2 py-0.5 rounded-full bg-primary/10">RENT A CAR</span>
            </Link>
            <p className="text-text-muted text-sm leading-relaxed">
              {t('Bakıda və Azərbaycanda premium, təhlükəsiz və rahat avtomobil kirayəsi xidməti. Səyahətinizin hər anını xüsusi edirik.')}
            </p>
            <div className="flex gap-4">
              <a href={business.instagram} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-surface flex items-center justify-center text-text-main hover:bg-primary hover:text-background transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href={business.facebook} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-surface flex items-center justify-center text-text-main hover:bg-primary hover:text-background transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <h4 className="text-lg font-bold text-text-main mb-2">{t('Şirkət')}</h4>
            <Link to="/about" className="text-text-muted hover:text-primary transition-colors text-sm">{t('Haqqımızda')}</Link>
            <Link to="/cars" className="text-text-muted hover:text-primary transition-colors text-sm">{t('Avtomobillər')}</Link>
            <Link to="/services" className="text-text-muted hover:text-primary transition-colors text-sm">{t('Xidmətlər')}</Link>
            <Link to="/contact" className="text-text-muted hover:text-primary transition-colors text-sm">{t('Əlaqə')}</Link>
          </div>

          <div className="flex flex-col gap-4">
            <h4 className="text-lg font-bold text-text-main mb-2">{t('Dəstək')}</h4>
            <Link to="/faq" className="text-text-muted hover:text-primary transition-colors text-sm">{t('FAQ')}</Link>
            <Link to="/terms" className="text-text-muted hover:text-primary transition-colors text-sm">{t('İcarə Şərtləri')}</Link>
            <Link to="/privacy" className="text-text-muted hover:text-primary transition-colors text-sm">{t('Məxfilik Siyasəti')}</Link>
          </div>

          <div className="flex flex-col gap-4">
            <h4 className="text-lg font-bold text-text-main mb-2">{t('Əlaqə')}</h4>
            <a href={`tel:${business.whatsappPhone}`} className="flex items-center gap-3 text-text-muted text-sm hover:text-primary transition-colors">
              <Phone className="w-4 h-4 text-primary" />
              <span>{business.displayPhone}</span>
            </a>
            <a href={`mailto:${business.email}`} className="flex items-center gap-3 text-text-muted text-sm hover:text-primary transition-colors">
              <Mail className="w-4 h-4 text-primary" />
              <span>{business.email}</span>
            </a>
            <div className="flex items-start gap-3 text-text-muted text-sm">
              <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span>{t(business.addressAz)}</span>
            </div>
          </div>
        </div>

        <div className="border-t border-border-subtle pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-text-muted text-sm text-center md:text-left">
            &copy; {new Date().getFullYear()} {business.name}. {t('Bütün hüquqlar qorunur.')}
          </p>
        </div>
      </div>
    </footer>
  );
}
