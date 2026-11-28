import React from 'react';

/**
 * Exclusive Dark Mode subtle ~20% ambient movement background combining:
 * - Soft floating translucent orbs & dashed geometric rings (inspired by margarida-transparencia-gov)
 * - Diagonal fine spline wave mesh & LAWD purple palette (inspired by LAWD SEMAC identity)
 */
export const AmbientOrbsCanvas: React.FC = () => {
  const bgGradient = [
    'radial-gradient(430px at 14% 16%, rgba(155, 29, 255, 0.23), transparent 72%)',
    'radial-gradient(460px at 88% 48%, rgba(106, 24, 224, 0.21), transparent 72%)',
    'radial-gradient(380px at 26% 88%, rgba(0, 209, 143, 0.09), transparent 72%)',
    'radial-gradient(320px at 80% 86%, rgba(250, 204, 21, 0.08), transparent 70%)',
  ].join(', ');

  const purpleStroke = '#b56bff';
  const violetStroke = '#d8b4fe';
  const emeraldStroke = '#00d18f';
  const warmStroke = '#f59e0b';

  return (
    <div
      aria-hidden="true"
      className="lawd-ambient-bg fixed inset-0 pointer-events-none select-none overflow-hidden z-0"
      style={{ backgroundImage: bgGradient }}
    >
      <svg
        viewBox="0 0 1440 960"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
      >
        <g className="animate-orb-float-a">
          <circle
            cx="155"
            cy="155"
            r="138"
            fill="none"
            stroke={purpleStroke}
            strokeWidth="1.4"
            strokeDasharray="6 8"
            strokeOpacity={0.22}
          />
          <circle
            cx="155"
            cy="155"
            r="96"
            fill="none"
            stroke={violetStroke}
            strokeWidth="1.2"
            strokeDasharray="4 7"
            strokeOpacity={0.18}
          />
          <circle cx="260" cy="110" r="10" fill={purpleStroke} fillOpacity={0.24} />
          <circle cx="92" cy="275" r="6.5" fill={emeraldStroke} fillOpacity={0.3} />
          <circle cx="420" cy="168" r="5" fill={violetStroke} fillOpacity={0.28} />
          <circle cx="1210" cy="170" r="13" fill={purpleStroke} fillOpacity={0.22} />
          <circle cx="1115" cy="240" r="5.5" fill={warmStroke} fillOpacity={0.26} />
        </g>

        <g className="animate-orb-float-b">
          <path
            d="M 290 -40 C 560 220, 910 310, 1490 540"
            fill="none"
            stroke={purpleStroke}
            strokeWidth="1.4"
            strokeDasharray="9 11"
            strokeOpacity={0.22}
            strokeLinecap="round"
          />
          <path
            d="M 235 -40 C 520 250, 880 350, 1490 610"
            fill="none"
            stroke={violetStroke}
            strokeWidth="1.1"
            strokeOpacity={0.15}
          />
          <path
            d="M 185 -40 C 480 285, 850 390, 1490 675"
            fill="none"
            stroke={purpleStroke}
            strokeWidth="1"
            strokeOpacity={0.12}
          />
          <ellipse
            cx="720"
            cy="490"
            rx="610"
            ry="230"
            fill="none"
            stroke={purpleStroke}
            strokeWidth="1.4"
            strokeDasharray="7 14"
            strokeOpacity={0.15}
          />
          <circle cx="1285" cy="475" r="16" fill={violetStroke} fillOpacity={0.2} />
          <circle cx="1195" cy="550" r="7" fill={emeraldStroke} fillOpacity={0.28} />
          <circle cx="185" cy="560" r="11" fill={violetStroke} fillOpacity={0.2} />
          <circle cx="320" cy="480" r="4.5" fill={purpleStroke} fillOpacity={0.3} />
        </g>

        <g className="animate-orb-float-c">
          <circle
            cx="1290"
            cy="815"
            r="150"
            fill="none"
            stroke={violetStroke}
            strokeWidth="1.5"
            strokeDasharray="8 9"
            strokeOpacity={0.2}
          />
          <circle
            cx="1290"
            cy="815"
            r="102"
            fill="none"
            stroke={emeraldStroke}
            strokeWidth="1.2"
            strokeDasharray="5 9"
            strokeOpacity={0.18}
          />
          <circle cx="245" cy="830" r="14" fill={warmStroke} fillOpacity={0.18} />
          <circle cx="365" cy="770" r="6.5" fill={purpleStroke} fillOpacity={0.28} />
          <circle cx="960" cy="860" r="9" fill={violetStroke} fillOpacity={0.22} />
          <circle cx="1095" cy="785" r="5" fill={emeraldStroke} fillOpacity={0.3} />
          <path
            d="M -60 760 C 310 660, 620 880, 1080 790"
            fill="none"
            stroke={purpleStroke}
            strokeWidth="1.4"
            strokeDasharray="8 12"
            strokeOpacity={0.17}
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
};
