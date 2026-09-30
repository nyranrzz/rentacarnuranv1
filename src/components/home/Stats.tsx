import { Clock, MapPin, MessageCircle, Plane } from 'lucide-react';
import { useLanguage } from '../../i18n';

export function Stats() {
  const { t } = useLanguage();
  const stats = [
    { icon: Plane, label: 'GYD aeroport təhvili' },
    { icon: MessageCircle, label: 'WhatsApp dəstək' },
    { icon: MapPin, label: 'Bakı, Gəncə, Qəbələ' },
    { icon: Clock, label: '21 yaşdan icarə' },
  ];

  return (
    <section className="py-14 border-y border-border-subtle bg-surface">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-center gap-3">
              <stat.icon className="w-5 h-5 text-primary shrink-0" />
              <span className="text-sm text-text-muted">{t(stat.label)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
