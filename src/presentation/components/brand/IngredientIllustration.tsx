import React from 'react';
import type { IngredientId } from '../../../domain/entities/Ingredient';

interface IngredientIllustrationProps {
  readonly ingredientId: IngredientId;
  readonly className?: string;
  readonly decorative?: boolean;
}

/**
 * Custom expressive anthropomorphic SVG characters for all 6 Sergipano ingredients,
 * implementing the briefing's anthropomorphism concept (Section 3 & Section 7).
 */
export const IngredientIllustration: React.FC<IngredientIllustrationProps> = ({
  ingredientId,
  className = 'w-28 h-28',
  decorative = false,
}) => {
  const a11yProps = (label: string) =>
    decorative
      ? ({ 'aria-hidden': true } as const)
      : ({ role: 'img', 'aria-label': label } as const);

  switch (ingredientId) {
    case 'amendoim':
      return (
        <svg viewBox="0 0 120 120" className={className} {...a11yProps('Ilustração do Amendoim Afetuoso')}>
          <defs>
            <linearGradient id="amendoimBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5C07A" />
              <stop offset="100%" stopColor="#D9822B" />
            </linearGradient>
          </defs>
          {/* Soft glow circle */}
          <circle cx="60" cy="62" r="46" fill="#E89B48" fillOpacity="0.18" />
          {/* Peanut shell figure-8 silhouette */}
          <path
            d="M60 16 C79 16, 87 30, 81 46 C77 54, 79 59, 85 68 C94 82, 84 104, 60 104 C36 104, 26 82, 35 68 C41 59, 43 54, 39 46 C33 30, 41 16, 60 16 Z"
            fill="url(#amendoimBody)"
            stroke="#5A2E0C"
            strokeWidth="3.5"
          />
          {/* Subtle shell texture */}
          <path d="M47 26 Q60 31 73 26" stroke="#B6651A" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.55" />
          <path d="M43 92 Q60 97 77 92" stroke="#B6651A" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.55" />
          {/* Cute hugging arms */}
          <path d="M36 66 Q24 72 34 80" stroke="#5A2E0C" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M84 66 Q96 72 86 80" stroke="#5A2E0C" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          {/* Floating little heart */}
          <path
            d="M91 34 C91 30 96 29 98 32 C100 29 105 30 105 34 C105 39 98 44 98 44 C98 44 91 39 91 34 Z"
            fill="#FB7185"
          />
          {/* Expressive warm eyes & rosy cheeks */}
          <circle cx="49" cy="44" r="4" fill="#2A1205" />
          <circle cx="47.8" cy="42.6" r="1.4" fill="#FFFFFF" />
          <circle cx="71" cy="44" r="4" fill="#2A1205" />
          <circle cx="69.8" cy="42.6" r="1.4" fill="#FFFFFF" />
          <ellipse cx="42" cy="52" rx="5.5" ry="3" fill="#FB7185" opacity="0.55" />
          <ellipse cx="78" cy="52" rx="5.5" ry="3" fill="#FB7185" opacity="0.55" />
          {/* Sweet smile */}
          <path d="M51 54 Q60 63 69 54" stroke="#2A1205" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          {/* Little heart held at belly */}
          <path
            d="M53 76 C53 72.5 57.5 71 60 74.5 C62.5 71 67 72.5 67 76 C67 81 60 86 60 86 C60 86 53 81 53 76 Z"
            fill="#F43F5E"
          />
        </svg>
      );

    case 'milho':
      return (
        <svg viewBox="0 0 120 120" className={className} {...a11yProps('Ilustração do Milho Generoso')}>
          <defs>
            <linearGradient id="milhoCob" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#EAB308" />
            </linearGradient>
            <linearGradient id="milhoLeaf" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4ADE80" />
              <stop offset="100%" stopColor="#15803D" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="62" r="46" fill="#FACC15" fillOpacity="0.18" />
          {/* Golden cob */}
          <rect
            x="38"
            y="18"
            width="44"
            height="76"
            rx="22"
            fill="url(#milhoCob)"
            stroke="#713F12"
            strokeWidth="3.5"
          />
          {/* Kernel grid accents */}
          <path d="M46 31 H74 M44 43 H76 M45 68 H75" stroke="#CA8A04" strokeWidth="2" strokeDasharray="5 5" strokeLinecap="round" opacity="0.6" />
          {/* Welcoming green husks */}
          <path
            d="M39 58 C24 58, 22 86, 46 102 C52 106, 58 106, 60 100 C51 86, 46 72, 39 58 Z"
            fill="url(#milhoLeaf)"
            stroke="#14532D"
            strokeWidth="3.2"
          />
          <path
            d="M81 58 C96 58, 98 86, 74 102 C68 106, 62 106, 60 100 C69 86, 74 72, 81 58 Z"
            fill="url(#milhoLeaf)"
            stroke="#14532D"
            strokeWidth="3.2"
          />
          {/* Sparkle of generosity */}
          <path d="M95 25 L98 31 L104 34 L98 37 L95 43 L92 37 L86 34 L92 31 Z" fill="#FACC15" />
          {/* Joyful open eyes & big smile */}
          <circle cx="50" cy="48" r="4.2" fill="#291A06" />
          <circle cx="48.8" cy="46.6" r="1.4" fill="#FFFFFF" />
          <circle cx="70" cy="48" r="4.2" fill="#291A06" />
          <circle cx="68.8" cy="46.6" r="1.4" fill="#FFFFFF" />
          <ellipse cx="43" cy="56" rx="4.5" ry="2.6" fill="#FB923C" opacity="0.55" />
          <ellipse cx="77" cy="56" rx="4.5" ry="2.6" fill="#FB923C" opacity="0.55" />
          <path d="M49 58 Q60 70 71 58 Z" fill="#713F12" />
          <path d="M53 63 Q60 67 67 63" stroke="#FB7185" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'macaxeira':
      return (
        <svg viewBox="0 0 120 120" className={className} {...a11yProps('Ilustração da Macaxeira Versátil')}>
          <defs>
            <linearGradient id="macaxeiraRoot" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#B88456" />
              <stop offset="100%" stopColor="#7C4D2B" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="62" r="46" fill="#D6B892" fillOpacity="0.2" />
          {/* Sprouting green leaves on top */}
          <path d="M60 24 C54 11, 39 10, 42 22 C44 27, 54 27, 60 24 Z" fill="#22C55E" stroke="#14532D" strokeWidth="2.8" />
          <path d="M60 24 C67 10, 82 11, 78 22 C76 27, 66 27, 60 24 Z" fill="#4ADE80" stroke="#14532D" strokeWidth="2.8" />
          {/* Cassava root silhouette */}
          <path
            d="M52 24 C67 22, 82 32, 84 52 C86 73, 77 95, 62 103 C54 107, 45 103, 41 93 C35 76, 33 56, 39 39 C42 30, 46 25, 52 24 Z"
            fill="url(#macaxeiraRoot)"
            stroke="#422006"
            strokeWidth="3.5"
          />
          {/* Creamy inner stripe slice showing versatility */}
          <path
            d="M46 42 C55 38, 69 39, 75 45 C77 62, 72 80, 62 90 C53 92, 46 84, 44 70 C43 59, 43 49, 46 42 Z"
            fill="#FEF3C7"
            opacity="0.92"
          />
          {/* Playful arms */}
          <path d="M36 62 Q23 54 27 44" stroke="#422006" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M84 62 Q97 56 94 46" stroke="#422006" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          {/* Creative sparkle star */}
          <path d="M97 24 L100 30 L106 33 L100 36 L97 42 L94 36 L88 33 L94 30 Z" fill="#A855F7" />
          {/* Confident playful face */}
          <circle cx="51" cy="57" r="3.8" fill="#291507" />
          <circle cx="50" cy="55.8" r="1.3" fill="#FFFFFF" />
          {/* Winking right eye */}
          <path d="M64 57 Q68 53 72 57" stroke="#291507" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <ellipse cx="45" cy="64" rx="4" ry="2.2" fill="#F59E0B" opacity="0.45" />
          <ellipse cx="74" cy="64" rx="4" ry="2.2" fill="#F59E0B" opacity="0.45" />
          <path d="M52 68 Q60 76 69 67" stroke="#291507" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'caranguejo':
      return (
        <svg viewBox="0 0 120 120" className={className} {...a11yProps('Ilustração do Caranguejo Protetor')}>
          <defs>
            <linearGradient id="crabShell" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="64" r="46" fill="#F45D48" fillOpacity="0.18" />
          {/* Protective claws raised */}
          <path d="M32 54 C20 46, 14 34, 22 25 C28 19, 38 25, 34 34 C38 30, 44 36, 37 44 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M88 54 C100 46, 106 34, 98 25 C92 19, 82 25, 86 34 C82 30, 76 36, 83 44 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3.2" strokeLinejoin="round" />
          {/* Little sturdy legs */}
          <path d="M29 73 L17 82 M32 82 L22 93 M91 73 L103 82 M88 82 L98 93" stroke="#7F1D1D" strokeWidth="3.8" strokeLinecap="round" />
          {/* Eye stalks */}
          <path d="M48 48 L45 35 M72 48 L75 35" stroke="#7F1D1D" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="44" cy="33" r="6" fill="#FFFFFF" stroke="#7F1D1D" strokeWidth="3" />
          <circle cx="76" cy="33" r="6" fill="#FFFFFF" stroke="#7F1D1D" strokeWidth="3" />
          <circle cx="45" cy="33" r="2.7" fill="#1F0909" />
          <circle cx="75" cy="33" r="2.7" fill="#1F0909" />
          {/* Main round shell */}
          <ellipse cx="60" cy="70" rx="34" ry="25" fill="url(#crabShell)" stroke="#7F1D1D" strokeWidth="3.5" />
          {/* Belly shield emblem */}
          <ellipse cx="60" cy="75" rx="20" ry="13" fill="#FECDD3" opacity="0.6" />
          {/* Warm determined smile */}
          <ellipse cx="41" cy="68" rx="4.5" ry="2.5" fill="#BE123C" opacity="0.45" />
          <ellipse cx="79" cy="68" rx="4.5" ry="2.5" fill="#BE123C" opacity="0.45" />
          <path d="M50 71 Q60 80 70 71" stroke="#450A0A" strokeWidth="3.4" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'coco':
      return (
        <svg viewBox="0 0 120 120" className={className} {...a11yProps('Ilustração do Coco Tranquilo')}>
          <defs>
            <linearGradient id="cocoGreen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="64" r="46" fill="#34D399" fillOpacity="0.18" />
          {/* Playful purple LAWD straw! */}
          <path d="M68 38 L78 16 L94 14" stroke="#8B3BFF" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Coconut body */}
          <path
            d="M60 28 C82 28, 95 45, 93 69 C91 89, 77 101, 60 101 C43 101, 29 89, 27 69 C25 45, 38 28, 60 28 Z"
            fill="url(#cocoGreen)"
            stroke="#064E3B"
            strokeWidth="3.5"
          />
          {/* Top cut white coconut meat rim */}
          <ellipse cx="60" cy="36" rx="18" ry="6.5" fill="#ECFDF5" stroke="#064E3B" strokeWidth="2.8" />
          <ellipse cx="60" cy="36" rx="10" ry="3.2" fill="#A7F3D0" />
          {/* Chill breeze lines */}
          <path d="M12 49 Q20 45 24 49" stroke="#34D399" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <path d="M96 54 Q104 50 110 54" stroke="#34D399" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          {/* Peaceful zen curved eyes */}
          <path d="M43 64 Q49 58 55 64" stroke="#022C22" strokeWidth="3.4" strokeLinecap="round" fill="none" />
          <path d="M65 64 Q71 58 77 64" stroke="#022C22" strokeWidth="3.4" strokeLinecap="round" fill="none" />
          <ellipse cx="40" cy="71" rx="4.5" ry="2.5" fill="#FDE047" opacity="0.55" />
          <ellipse cx="80" cy="71" rx="4.5" ry="2.5" fill="#FDE047" opacity="0.55" />
          {/* Calm serene smile */}
          <path d="M52 74 Q60 81 68 74" stroke="#022C22" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'aratu':
      return (
        <svg viewBox="0 0 120 120" className={className} {...a11yProps('Ilustração do Aratu Ágil')}>
          <defs>
            <linearGradient id="aratuGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#E11D48" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="64" r="46" fill="#FB7185" fillOpacity="0.18" />
          {/* Speed motion streaks */}
          <path d="M10 42 H24 M7 54 H19 M12 66 H22" stroke="#F97316" strokeWidth="3" strokeLinecap="round" opacity="0.75" />
          {/* Lightning bolt energy accent */}
          <path d="M95 16 L88 29 H96 L91 41 L104 26 H96 Z" fill="#FACC15" stroke="#9A3412" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Agile mangrove legs */}
          <path d="M35 76 L21 88 M41 84 L30 98 M85 76 L99 88 M79 84 L90 98" stroke="#7C2D12" strokeWidth="3.5" strokeLinecap="round" />
          {/* Quick raised pincers */}
          <path d="M36 53 C26 42, 27 29, 36 28 C41 28, 43 35, 39 39 C44 38, 46 44, 41 49 Z" fill="#F97316" stroke="#7C2D12" strokeWidth="3" strokeLinejoin="round" />
          <path d="M84 53 C94 42, 93 29, 84 28 C79 28, 77 35, 81 39 C76 38, 74 44, 79 49 Z" fill="#F97316" stroke="#7C2D12" strokeWidth="3" strokeLinejoin="round" />
          {/* Square-ish agile Aratu shell */}
          <rect x="33" y="46" width="54" height="42" rx="18" fill="url(#aratuGrad)" stroke="#7C2D12" strokeWidth="3.5" />
          {/* Bright energetic eyes */}
          <circle cx="49" cy="59" r="5.5" fill="#FFFFFF" stroke="#7C2D12" strokeWidth="2.5" />
          <circle cx="71" cy="59" r="5.5" fill="#FFFFFF" stroke="#7C2D12" strokeWidth="2.5" />
          <circle cx="50.5" cy="59" r="2.6" fill="#2A0A0A" />
          <circle cx="72.5" cy="59" r="2.6" fill="#2A0A0A" />
          {/* Energetic grin */}
          <path d="M49 72 Q60 82 71 72 Z" fill="#FFFFFF" stroke="#7C2D12" strokeWidth="2.6" strokeLinejoin="round" />
        </svg>
      );
  }
};
