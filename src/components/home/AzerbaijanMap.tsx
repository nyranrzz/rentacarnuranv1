import { useLanguage } from '../../i18n';
import {
  AZ_CITY_POINTS,
  AZ_DISTRICTS,
  AZ_HIGHLIGHT,
  AZ_MAINLAND,
  AZ_NAXCIVAN,
  MAP_VIEWBOX,
} from './azerbaijanGeo';

/**
 * Azerbaijan, drawn from real administrative boundaries.
 *
 * `azerbaijanGeo.ts` holds the projected geometry (geoBoundaries ADM1/ADM2):
 * the mainland outline, the Naxçıvan exclave, the 79 rayon hairlines and the
 * Bakı/Abşeron service area. Everything below is presentation — land tones,
 * district texture, the gold service area and the routes fanning out of Bakı.
 */

interface City {
  /** Key into AZ_CITY_POINTS, also the translation key. */
  name: keyof typeof AZ_CITY_POINTS;
  /** Baku is the origin every route leaves from. */
  hub?: boolean;
  /** 'end' keeps right-edge labels inside the landmass. */
  anchor?: 'start' | 'end';
}

const CITIES: City[] = [
  { name: 'Bakı', hub: true, anchor: 'end' },
  { name: 'Quba' },
  { name: 'Şəki' },
  { name: 'Qəbələ' },
  { name: 'Gəncə' },
  { name: 'Lənkəran' },
  { name: 'Naxçıvan' },
];

const HUB = AZ_CITY_POINTS['Bakı'];

/**
 * A route from Bakı to a region: a quadratic curve bowed sideways so the
 * fan-out reads as travel rather than a wire diagram. The bow scales with the
 * distance, which keeps short hops tight and long ones sweeping.
 *
 * Naxçıvan is deliberately unconnected — it is an exclave with no land border
 * to the mainland, and a line to it would run across neighbouring countries.
 */
const routeTo = (to: readonly [number, number]) => {
  const [x0, y0] = HUB;
  const [x1, y1] = to;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const bend = len * 0.16;
  const cx = (x0 + x1) / 2 - (dy / len) * bend;
  const cy = (y0 + y1) / 2 + (dx / len) * bend;
  return `M${x0} ${y0}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1} ${y1}`;
};

const ROUTES = CITIES.filter((c) => !c.hub && c.name !== 'Naxçıvan').map((c) =>
  routeTo(AZ_CITY_POINTS[c.name])
);

export function AzerbaijanMap() {
  const { t } = useLanguage();

  return (
    <div className="relative overflow-hidden rounded-3xl border border-border-subtle bg-surface">
      <div className="map-grid absolute inset-0 opacity-70" aria-hidden="true" />
      <div
        className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
        aria-hidden="true"
      />

      <svg
        viewBox={MAP_VIEWBOX}
        role="img"
        aria-label={t('Azərbaycan xəritəsi və bölgələrə gedən yollar')}
        className="relative block w-full"
      >
        <defs>
          <linearGradient id="az-land" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#242424" />
            <stop offset="100%" stopColor="#101010" />
          </linearGradient>
          <linearGradient id="az-service" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F0D67A" />
            <stop offset="100%" stopColor="#D4AF37" />
          </linearGradient>
          <radialGradient id="az-hub" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.33" />
            <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Land — a soft gold hairline keeps the silhouette from looking flat. */}
        <path
          d={AZ_MAINLAND}
          fillRule="evenodd"
          fill="url(#az-land)"
          stroke="rgba(212,175,55,0.32)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d={AZ_NAXCIVAN}
          fillRule="evenodd"
          fill="url(#az-land)"
          stroke="rgba(212,175,55,0.32)"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Rayon borders: the texture that makes it read as a real map. */}
        <g className="map-districts" aria-hidden="true">
          {AZ_DISTRICTS.map((d) => (
            <path key={d} d={d} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
          ))}
        </g>

        {/* Bakı: the only place we hand over cars in person. The filled shape
            is the real city boundary, so the highlighted area is accurate
            rather than a decorative circle. */}
        <g className="map-service">
          <title>{t('Bakı — təhvil mərkəzi')}</title>
          {AZ_HIGHLIGHT.map((d) => (
            <path
              key={d}
              d={d}
              fillRule="evenodd"
              fill="url(#az-service)"
              stroke="#F5E4A3"
              strokeWidth="1.4"
            />
          ))}
        </g>

        {/* Warm halo around the hub city. */}
        <circle cx={HUB[0]} cy={HUB[1]} r="72" fill="url(#az-hub)" />

        {/* Two passes per route: a wide, faint one for the neon bloom and a
            crisp dashed one that animates toward the region. */}
        {ROUTES.map((d) => (
          <path
            key={`glow-${d}`}
            d={d}
            fill="none"
            stroke="#D4AF37"
            strokeOpacity="0.12"
            strokeWidth="7"
            strokeLinecap="round"
          />
        ))}
        {ROUTES.map((d) => (
          <path
            key={d}
            d={d}
            fill="none"
            stroke="#D4AF37"
            strokeOpacity="0.62"
            strokeWidth="1.9"
            strokeLinecap="round"
            className="map-route"
          />
        ))}

        {CITIES.map((city) => {
          const [x, y] = AZ_CITY_POINTS[city.name];
          return (
            <g key={city.name} className="map-city">
              {city.hub && <circle cx={x} cy={y} r="9" fill="#D4AF37" className="map-pulse" />}
              <circle
                cx={x}
                cy={y}
                r={city.hub ? 6.5 : 4.2}
                fill={city.hub ? '#F0D67A' : '#9a9a9a'}
                className="map-city-dot"
              />
              <text
                x={city.anchor === 'end' ? x - 18 : x + 14}
                y={y + 6}
                textAnchor={city.anchor === 'end' ? 'end' : 'start'}
                className={city.hub ? 'map-label map-label-hub' : 'map-label'}
              >
                {t(city.name)}
              </text>
            </g>
          );
        })}

        {/* The Caspian, labelled along the coast where the water is empty. */}
        <text x="872" y="640" textAnchor="middle" className="map-sea" transform="rotate(-90 872 640)">
          {t('Xəzər dənizi')}
        </text>
      </svg>
    </div>
  );
}
