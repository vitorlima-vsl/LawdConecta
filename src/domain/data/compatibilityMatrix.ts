import type { CompatibilityTier } from '../entities/Compatibility';
import type { IngredientId } from '../entities/Ingredient';

export interface CompatibilityDefinition {
  readonly percentage: number;
  readonly tier: CompatibilityTier;
  readonly label: string;
  readonly description: string;
}

export function buildPairKey(a: IngredientId, b: IngredientId): string {
  return [a, b].sort().join('+');
}

/**
 * Dynamic 1-to-1 compatibility matrix across all 6 Sergipe ingredients:
 * - Exactly ONE exclusive 100% soulmate pair per ingredient (3 perfect pairs total):
 *     1. Coco + Caranguejo = 100%
 *     2. Milho + Amendoim  = 100%
 *     3. Macaxeira + Aratu = 100%
 * - Every ingredient has 6 strictly distinct percentages (from 35% to 100%)
 *   across all 5 other ingredients + same-ingredient Dose Dupla, making the
 *   stand networking & /duplas matchmaking exciting, fair, and varied.
 */
export const COMPATIBILITY_MATRIX: Record<string, CompatibilityDefinition> = {
  // --- 3 Exclusive 100% Soulmate Pairs (1 per ingredient) ---
  [buildPairKey('coco', 'caranguejo')]: {
    percentage: 100,
    tier: 'perfeita',
    label: 'Combinação sem defeito',
    description:
      'Vocês combinam demais! Um traz a calma da brisa de Aracaju, o outro traz foco e proteção. Juntos, formam a dupla mais equilibrada da mesa — segurança, carinho e tranquilidade na medida certa!',
  },
  [buildPairKey('milho', 'amendoim')]: {
    percentage: 100,
    tier: 'perfeita',
    label: 'Combinação sem defeito',
    description:
      'Clássico absoluto do São João sergipano! Um reparte de coração aberto, o outro retribui em dobro com afeto. Juntos, formam uma parceria acolhedora onde nunca falta sintonia!',
  },
  [buildPairKey('macaxeira', 'aratu')]: {
    percentage: 100,
    tier: 'perfeita',
    label: 'Combinação sem defeito',
    description:
      'Raiz criativa com energia elétrica dos manguezais! Um se adapta a qualquer desafio, o outro faz tudo acontecer na hora. Juntos, transformam qualquer ideia em uma grande história!',
  },

  // --- High Affinity Pairs (70% – 85% • Boa combinação) ---
  [buildPairKey('macaxeira', 'coco')]: {
    percentage: 85,
    tier: 'boa',
    label: 'Boa combinação',
    description:
      'Igual bolo de macaxeira com coco: leveza e criatividade na mesma receita! Um improvisa mil saídas, o outro mantém a mente fria. Uma parceria fluida e gostosa de conviver!',
  },
  [buildPairKey('macaxeira', 'milho')]: {
    percentage: 80,
    tier: 'boa',
    label: 'Boa combinação',
    description:
      'Base farta da mesa nordestina! Um chega cheio de possibilidades criativas, o outro não economiza na generosidade. Juntos, somam ideias e multiplicam resultados pra turma toda!',
  },
  [buildPairKey('caranguejo', 'amendoim')]: {
    percentage: 80,
    tier: 'boa',
    label: 'Boa combinação',
    description:
      'Proteção firme com carinho de roda! Um blinda a equipe e segura as pontas, o outro cuida dos detalhes e faz todo mundo se sentir em casa. Dupla de confiança rara!',
  },
  [buildPairKey('aratu', 'caranguejo')]: {
    percentage: 75,
    tier: 'boa',
    label: 'Boa combinação',
    description:
      'Primos do manguezal sergipano! Um vai na frente com agilidade, o outro garante a retaguarda com firmeza. Quando alinham o plano, resolvem qualquer desafio rapidinho!',
  },
  [buildPairKey('coco', 'milho')]: {
    percentage: 70,
    tier: 'boa',
    label: 'Boa combinação',
    description:
      'Canjica com leite de coco na mesa: conversa boa, sem pressa e acolhedora! Um traz serenidade, o outro traz generosidade — combinação leve que deixa o ambiente bem mais agradável.',
  },

  // --- Mid-Range Pairs (50% – 65% • Química que pede tempero) ---
  [buildPairKey('aratu', 'milho')]: {
    percentage: 65,
    tier: 'tempero',
    label: 'Química que pede tempero',
    description:
      'Um vive no 220v puxando a fila, o outro gosta de incluir todo mundo sem olhar pro relógio. Se acertarem o compasso, misturam animação de festa com coração gigante!',
  },
  [buildPairKey('macaxeira', 'amendoim')]: {
    percentage: 60,
    tier: 'tempero',
    label: 'Química que pede tempero',
    description:
      'Um reinventa o caminho a cada esquina, o outro valoriza constância e apego aos detalhes. Com diálogo e um pouquinho de paciência, essa dupla descobre um ritmo bem especial!',
  },
  [buildPairKey('coco', 'amendoim')]: {
    percentage: 55,
    tier: 'tempero',
    label: 'Química que pede tempero',
    description:
      'Dois jeitos calmos e discretos: se ninguém puxar o primeiro assunto, o papo demora a esquentar! Mas basta quebrar o gelo que a conversa vira puro aconchego.',
  },
  [buildPairKey('macaxeira', 'caranguejo')]: {
    percentage: 50,
    tier: 'tempero',
    label: 'Química que pede tempero',
    description:
      'Improviso contra plano fechado! Um adora mudar a rota no meio do caminho, o outro prefere segurança e foco firme. Funciona muito bem quando combinam as regras antes de começar!',
  },

  // --- Bold Contrast Pairs (35% – 45% • Tempero ousado) ---
  [buildPairKey('caranguejo', 'milho')]: {
    percentage: 45,
    tier: 'tempero',
    label: 'Tempero ousado',
    description:
      'Contrastes à mesa! Um prefere blindar a estratégia num grupo focado, o outro quer abrir a porta e chamar o evento inteiro pra roda. Mistura improvável que rende boas histórias!',
  },
  [buildPairKey('coco', 'aratu')]: {
    percentage: 40,
    tier: 'tempero',
    label: 'Tempero ousado',
    description:
      'Água de coco gelada na sombra contra a correria elétrica do mangue! Ritmos completamente opostos — mas quando dão risada das diferenças, conseguem equilibrar os extremos!',
  },
  [buildPairKey('aratu', 'amendoim')]: {
    percentage: 35,
    tier: 'tempero',
    label: 'Tempero ousado',
    description:
      'O mais acelerado com o mais devagarinho da mesa! Um já está no terceiro projeto enquanto o outro ainda está saboreando o primeiro café. Desafio divertido pra sair da zona de conforto!',
  },

  // --- 6 Same-Ingredient Pairs (Dose Dupla — varied & never 100%) ---
  [buildPairKey('milho', 'milho')]: {
    percentage: 85,
    tier: 'boa',
    label: 'Fartura em dobro',
    description:
      'Generosidade multiplicada por dois! Quando dois Milhos se encontram à mesa, ninguém sai sem sorriso, boa conversa e vontade de somar junto.',
  },
  [buildPairKey('amendoim', 'amendoim')]: {
    percentage: 75,
    tier: 'boa',
    label: 'Afeto em dose dupla',
    description:
      'Dois corações que valorizam presença e carinho em cada gesto! Juntos, criam uma roda acolhedora onde o papo rende a tarde inteira.',
  },
  [buildPairKey('macaxeira', 'macaxeira')]: {
    percentage: 75,
    tier: 'boa',
    label: 'Versatilidade em dobro',
    description:
      'Duas mentes criativas inventando mil saídas ao mesmo tempo! Só cuidado pra escolher um plano antes de criar mais dez versões dele.',
  },
  [buildPairKey('coco', 'coco')]: {
    percentage: 75,
    tier: 'boa',
    label: 'Brisa em pura sintonia',
    description:
      'Calma dobrada e zero estresse! Vocês se entendem na leveza — tanta tranquilidade que às vezes quase esquecem de olhar o relógio.',
  },
  [buildPairKey('caranguejo', 'caranguejo')]: {
    percentage: 65,
    tier: 'tempero',
    label: 'Dois cascos firmes',
    description:
      'Determinação e lealdade em dobro! Formam uma fortaleza quando concordam — mas se teimarem juntos, ninguém cede fácil!',
  },
  [buildPairKey('aratu', 'aratu')]: {
    percentage: 60,
    tier: 'tempero',
    label: 'Energia no 220v',
    description:
      'Agilidade ao quadrado e faísca pra todo lado! As ideias saem do papel num piscar de olhos — só não esqueçam de respirar entre uma aventura e outra!',
  },
};
