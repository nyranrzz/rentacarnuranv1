import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n';

export function NotFound() {
  const { t } = useLanguage();
  return (
    <section className="container mx-auto flex min-h-[65vh] max-w-3xl flex-col items-center justify-center px-4 pb-20 pt-32 text-center md:px-6">
      <span className="mb-5 text-6xl font-bold text-primary">404</span>
      <h1 className="mb-5 text-3xl font-bold tracking-tight text-text-main md:text-5xl">
        {t('Səhifə tapılmadı')}
      </h1>
      <p className="mb-8 max-w-xl text-base leading-relaxed text-text-muted md:text-lg">
        {t('Axtardığınız səhifə mövcud deyil və ya köçürülüb.')}
      </p>
      <div className="flex flex-wrap gap-4 justify-center">
        <Link to="/" className="rounded-full bg-primary px-7 py-3 font-bold text-background hover:bg-primary-hover">
          {t('Ana səhifəyə qayıt')}
        </Link>
        <Link to="/cars" className="rounded-full border border-border-subtle px-7 py-3 font-bold text-text-main hover:border-primary">
          {t('Avtomobillərə bax')}
        </Link>
      </div>
    </section>
  );
}
