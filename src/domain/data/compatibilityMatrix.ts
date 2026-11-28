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
 * All 15 distinct pairs transcribed directly from Section 11 of
 * "LAWD no Café com Case À MESA.txt", plus all 6 same-ingredient pairs
 * so any two visitors at the stand always receive a joyful, accurate result.
 */
export const COMPATIBILITY_MATRIX: Record<string, CompatibilityDefinition> = {
  // --- 15 Distinct Pairs from Briefing Section 11 ---
  [buildPairKey('macaxeira', 'caranguejo')]: {
    percentage: 100,
    tier: 'perfeita',
    label: 'Combinação sem defeito',
    description:
      'Vocês combinam demais! Um se adapta a qualquer situação, enquanto o outro está sempre pronto para proteger. Juntos, formam uma dupla de confiança, daquelas que têm tudo para dar certo!',
  },
  [buildPairKey('macaxeira', 'coco')]: {
    percentage: 100,
    tier: 'perfeita',
    label: 'Combinação sem defeito',
    description:
      'Vocês combinam demais! Um se adapta a tudo, enquanto o outro tem paciência de sobra. Juntos, formam uma dupla que se completa, se entende e encara qualquer desafio.',
  },
  [buildPairKey('macaxeira', 'aratu')]: {
    percentage: 100,
    tier: 'perfeita',
    label: 'Combinação sem defeito',
    description:
      'Vocês combinam demais! Um encara qualquer aventura, enquanto o outro está sempre cheio de energia. Juntos, fazem acontecer e transformam qualquer momento em uma boa história!',
  },
  [buildPairKey('coco', 'milho')]: {
    percentage: 100,
    tier: 'perfeita',
    label: 'Combinação sem defeito',
    description:
      'Vocês combinam demais! Um é pura generosidade, o outro transmite tranquilidade. Juntos, encontram o equilíbrio perfeito e fazem tudo ficar mais leve!',
  },
  [buildPairKey('coco', 'aratu')]: {
    percentage: 100,
    tier: 'perfeita',
    label: 'Combinação sem defeito',
    description:
      'Vocês são parceiros de verdade! Um corre na frente, o outro mantém a calma. Juntos, encontram o ritmo perfeito e se entendem até no olhar!',
  },
  [buildPairKey('coco', 'caranguejo')]: {
    percentage: 100,
    tier: 'perfeita',
    label: 'Combinação sem defeito',
    description:
      'Vocês combinam demais! Um traz a calma, o outro traz a proteção. Juntos, formam uma dupla que transmite segurança, carinho e tranquilidade!',
  },
  [buildPairKey('aratu', 'caranguejo')]: {
    percentage: 100,
    tier: 'perfeita',
    label: 'Combinação sem defeito',
    description:
      'Vocês combinam demais! Um é pura agilidade, o outro é proteção. Juntos, formam uma dupla que sabe agir na hora certa e cuidar um do outro!',
  },
  [buildPairKey('milho', 'amendoim')]: {
    percentage: 100,
    tier: 'perfeita',
    label: 'Combinação sem defeito',
    description:
      'Vocês combinam demais! Um reparte, o outro retribui em dobro. Juntos, formam uma mistura de generosidade e afeto, daquelas que nunca deixam faltar carinho!',
  },
  [buildPairKey('macaxeira', 'milho')]: {
    percentage: 95,
    tier: 'boa',
    label: 'Boa combinação',
    description:
      'Vocês combinam demais! Um é cheio de possibilidades, o outro não economiza na generosidade. Juntos, fazem uma dupla que tem tudo para dar certo!',
  },
  [buildPairKey('macaxeira', 'amendoim')]: {
    percentage: 85,
    tier: 'boa',
    label: 'Boa combinação',
    description:
      'Vocês se completam! Um se adapta a qualquer situação, o outro demonstra carinho em cada detalhe. Com jeitinho, tudo se encaixa!',
  },
  [buildPairKey('coco', 'amendoim')]: {
    percentage: 85,
    tier: 'boa',
    label: 'Boa combinação',
    description:
      'Vocês têm tudo para dar certo! Um traz tranquilidade, o outro espalha carinho. Juntos, deixam qualquer momento mais gostoso!',
  },
  [buildPairKey('caranguejo', 'milho')]: {
    percentage: 80,
    tier: 'tempero',
    label: 'Química que pede tempero',
    description:
      'Vocês têm jeitos diferentes de demonstrar cuidado: um protege, o outro compartilha. Com compreensão e um pouquinho de jogo de cintura, essa parceria fica ainda melhor!',
  },
  [buildPairKey('caranguejo', 'amendoim')]: {
    percentage: 80,
    tier: 'tempero',
    label: 'Química que pede tempero',
    description:
      'Vocês são aquela combinação que surpreende! Um cuida e protege, o outro enche de carinho. Só precisam encontrar o jeitinho certo de demonstrar tudo isso!',
  },
  [buildPairKey('aratu', 'amendoim')]: {
    percentage: 70,
    tier: 'tempero',
    label: 'Química que pede tempero',
    description:
      'Vocês têm ritmos diferentes: um está sempre na correria, o outro gosta de aproveitar cada momento. Se cada um respeitar o tempo do outro, a parceria promete!',
  },
  [buildPairKey('aratu', 'milho')]: {
    percentage: 70,
    tier: 'tempero',
    label: 'Química que pede tempero',
    description:
      'Vocês precisam acertar o compasso: um vive acelerado, o outro gosta de compartilhar sem pressa. Com paciência e compreensão, até os ritmos mais diferentes entram em sintonia!',
  },

  // --- 6 Same-Ingredient Pairs (Dose Dupla at the Stand!) ---
  [buildPairKey('amendoim', 'amendoim')]: {
    percentage: 95,
    tier: 'boa',
    label: 'Afeto em dose dupla',
    description:
      'Dois corações que valorizam presença e carinho em cada gesto! Juntos, vocês criam um espaço acolhedor onde todo mundo se sente parte da roda.',
  },
  [buildPairKey('milho', 'milho')]: {
    percentage: 100,
    tier: 'perfeita',
    label: 'Combinação sem defeito',
    description:
      'Generosidade multiplicada por dois! Quando dois Milhos se encontram à mesa, ninguém sai sem sorriso, boa conversa e vontade de somar junto.',
  },
  [buildPairKey('macaxeira', 'macaxeira')]: {
    percentage: 95,
    tier: 'boa',
    label: 'Versatilidade em dobro',
    description:
      'Duas mentes criativas que se adaptam a qualquer desafio! Não importa o tamanho do imprevisto: vocês sempre reinventam o caminho e fazem acontecer.',
  },
  [buildPairKey('caranguejo', 'caranguejo')]: {
    percentage: 90,
    tier: 'boa',
    label: 'Parceria de casco firme',
    description:
      'Determinação, foco e proteção em dobro! Vocês se entendem na lealdade e formam uma fortaleza capaz de encarar qualquer meta lado a lado.',
  },
  [buildPairKey('coco', 'coco')]: {
    percentage: 95,
    tier: 'boa',
    label: 'Brisa em pura sintonia',
    description:
      'Calma dobrada e zero estresse! Vocês se comunicam com leveza, observam com sabedoria e transformam qualquer rotina agitada em paz de espírito.',
  },
  [buildPairKey('aratu', 'aratu')]: {
    percentage: 90,
    tier: 'boa',
    label: 'Energia no volume máximo',
    description:
      'Agilidade ao quadrado! Quando dois Aratus se juntam, as ideias saem do papel na hora — só não esqueçam de respirar entre uma aventura e outra!',
  },
};
