import type {
  CompatibilityInteraction,
  EventFeedback,
  Participant,
  ParticipantIdentification,
  QuizAnswers,
} from '../../domain/entities/Participant.js';
import { calculateCompatibility } from '../../domain/services/compatibilityEngine.js';
import { evaluateQuiz } from '../../domain/services/quizEngine.js';

interface SeedParticipantSpec {
  readonly id: string;
  readonly registrationNumber: number;
  readonly minutesAgo: number;
  readonly identification: ParticipantIdentification;
  readonly answers: QuizAnswers;
  readonly partnerCheck?: {
    readonly partnerIngredientId:
      | 'amendoim'
      | 'milho'
      | 'macaxeira'
      | 'caranguejo'
      | 'coco'
      | 'aratu';
    readonly partnerName: string;
  };
  readonly feedback?: {
    readonly rating: 1 | 2 | 3 | 4 | 5;
    readonly comment?: string;
  };
}

/**
 * 10 pre-registered realistic participants from Café com Case À MESA (UFS/UNIT/SE)
 * ordered chronologically (#1 -> #10) covering all 6 Sergipano ingredients + ties + feedbacks.
 */
const SEED_SPECS: readonly SeedParticipantSpec[] = [
  {
    id: 'seed-01',
    registrationNumber: 1,
    minutesAgo: 215,
    identification: {
      fullName: 'Mariana Santana Oliveira',
      age: 21,
      contact: '@marisantana.com',
      institution: 'UFS',
      area: 'Comunicação Social',
      courseDetail: 'Publicidade e Propaganda',
      interests: ['Portfólio & Prática', 'Networking', 'Comunicação social'],
      knewLawdBefore: 'sim',
      wantsLawdUpdates: true,
    },
    answers: { q1: 'q1_a', q2: 'q2_a', q3: 'q3_b', q4: 'q4_b' }, // Aratu
    partnerCheck: { partnerIngredientId: 'coco', partnerName: 'Lucas Mendonça' },
    feedback: {
      rating: 5,
      comment: 'Adorei o visual do quiz e a ideia dos ingredientes sergipanos!',
    },
  },
  {
    id: 'seed-02',
    registrationNumber: 2,
    minutesAgo: 192,
    identification: {
      fullName: 'Lucas Mendonça Ribeiro',
      age: 22,
      contact: 'lucas.mendonca@academico.ufs.br',
      institution: 'UFS',
      area: 'Comunicação Social',
      courseDetail: 'Jornalismo',
      interests: [
        'Comunicação social',
        'Direitos humanos & Políticas públicas',
        'Segurança alimentar & Impacto social',
      ],
      knewLawdBefore: 'nao',
      wantsLawdUpdates: true,
    },
    answers: { q1: 'q1_b', q2: 'q2_c', q3: 'q3_a', q4: 'q4_c' }, // Coco
    partnerCheck: { partnerIngredientId: 'aratu', partnerName: 'Mariana Santana' },
    feedback: {
      rating: 5,
      comment: 'Não conhecia a LAWD ainda, achei o stand muito acolhedor!',
    },
  },
  {
    id: 'seed-03',
    registrationNumber: 3,
    minutesAgo: 174,
    identification: {
      fullName: 'Beatriz Dantas Moura',
      age: 20,
      contact: '@biadantas_se',
      institution: 'UNIT',
      area: 'Comunicação Social',
      courseDetail: 'Comunicação Social - Audiovisual',
      interests: ['Mercado de trabalho', 'Portfólio & Prática', 'Networking'],
      knewLawdBefore: 'nao',
      wantsLawdUpdates: true,
    },
    answers: { q1: 'q1_b', q2: 'q2_a', q3: 'q3_b', q4: 'q4_a' }, // Amendoim
    partnerCheck: { partnerIngredientId: 'milho', partnerName: 'João Pedro Lima' },
    feedback: {
      rating: 4,
      comment: 'Super rápido de responder no celular e muito divertido!',
    },
  },
  {
    id: 'seed-04',
    registrationNumber: 4,
    minutesAgo: 158,
    identification: {
      fullName: 'João Pedro Lima Santos',
      age: 23,
      contact: '@jplima.ufs',
      institution: 'UFS',
      area: 'Ciências Humanas',
      courseDetail: 'Ciências Sociais',
      interests: [
        'Direitos humanos & Políticas públicas',
        'Segurança alimentar & Impacto social',
        'Networking',
      ],
      knewLawdBefore: 'ouvi_falar',
      wantsLawdUpdates: true,
    },
    answers: { q1: 'q1_a', q2: 'q2_c', q3: 'q3_a', q4: 'q4_c' }, // Milho
    partnerCheck: { partnerIngredientId: 'amendoim', partnerName: 'Beatriz Dantas' },
  },
  {
    id: 'seed-05',
    registrationNumber: 5,
    minutesAgo: 140,
    identification: {
      fullName: 'Camila Ferreira Nascimento',
      age: 19,
      contact: '@camilafn.dev',
      institution: 'UFS',
      area: 'Tecnologia / Exatas',
      courseDetail: 'Ciência da Computação',
      interests: [
        'Desenvolvimento Web (LAWD)',
        'Portfólio & Prática',
        'Mercado de trabalho',
      ],
      knewLawdBefore: 'sim',
      wantsLawdUpdates: true,
    },
    answers: { q1: 'q1_c', q2: 'q2_b', q3: 'q3_c', q4: 'q4_a' }, // Caranguejo
    partnerCheck: { partnerIngredientId: 'macaxeira', partnerName: 'Rafael Teles' },
    feedback: {
      rating: 5,
      comment: 'Quero muito participar do próximo processo seletivo da LAWD!',
    },
  },
  {
    id: 'seed-06',
    registrationNumber: 6,
    minutesAgo: 118,
    identification: {
      fullName: 'Rafael Teles Barreto',
      age: 24,
      contact: 'rafael.teles@gmail.com',
      institution: 'UNIT',
      area: 'Ciências da Natureza / Saúde',
      courseDetail: 'Nutrição',
      interests: [
        'Segurança alimentar & Impacto social',
        'Networking',
        'Mercado de trabalho',
      ],
      knewLawdBefore: 'nao',
      wantsLawdUpdates: false,
    },
    answers: { q1: 'q1_a', q2: 'q2_a', q3: 'q3_b', q4: 'q4_c' }, // Macaxeira
    partnerCheck: { partnerIngredientId: 'caranguejo', partnerName: 'Camila Ferreira' },
  },
  {
    id: 'seed-07',
    registrationNumber: 7,
    minutesAgo: 96,
    identification: {
      fullName: 'Larissa Rocha Andrade',
      age: 21,
      contact: '@larissarocha.aju',
      institution: 'UFS',
      area: 'Comunicação Social',
      courseDetail: 'Cinema e Audiovisual',
      interests: ['Portfólio & Prática', 'Comunicação social', 'Networking'],
      knewLawdBefore: 'ouvi_falar',
      wantsLawdUpdates: true,
    },
    answers: { q1: 'q1_c', q2: 'q2_a', q3: 'q3_a', q4: 'q4_a' }, // Caranguejo + Amendoim (Tie)
    partnerCheck: { partnerIngredientId: 'coco', partnerName: 'Gabriel Souza' },
    feedback: {
      rating: 5,
      comment: 'A dinâmica de compatibilidade rendeu ótimas conversas no stand!',
    },
  },
  {
    id: 'seed-08',
    registrationNumber: 8,
    minutesAgo: 73,
    identification: {
      fullName: 'Gabriel Souza Gois',
      age: 25,
      contact: '@gabrielgois.mkt',
      institution: 'Mercado / Comunidade',
      area: 'Comunicação Social',
      courseDetail: 'Estrategista de Conteúdo',
      interests: ['Networking', 'Mercado de trabalho', 'Desenvolvimento Web (LAWD)'],
      knewLawdBefore: 'nao',
      wantsLawdUpdates: true,
    },
    answers: { q1: 'q1_a', q2: 'q2_b', q3: 'q3_c', q4: 'q4_b' }, // Caranguejo + Aratu (Tie)
  },
  {
    id: 'seed-09',
    registrationNumber: 9,
    minutesAgo: 47,
    identification: {
      fullName: 'Isabela Menezes Costa',
      age: 20,
      contact: '@isameneses_',
      institution: 'Outra IES',
      area: 'Ciências Humanas',
      courseDetail: 'Serviço Social',
      interests: [
        'Direitos humanos & Políticas públicas',
        'Segurança alimentar & Impacto social',
      ],
      knewLawdBefore: 'nao',
      wantsLawdUpdates: true,
    },
    answers: { q1: 'q1_b', q2: 'q2_c', q3: 'q3_b', q4: 'q4_a' }, // Macaxeira + Milho (Tie)
    partnerCheck: { partnerIngredientId: 'coco', partnerName: 'Thiago Vasconcelos' },
    feedback: {
      rating: 5,
      comment: 'Amei o adesivo e a valorização da nossa cultura sergipana.',
    },
  },
  {
    id: 'seed-10',
    registrationNumber: 10,
    minutesAgo: 21,
    identification: {
      fullName: 'Thiago Vasconcelos Prado',
      age: 22,
      contact: '@thiagovprado',
      institution: 'UFS',
      area: 'Tecnologia / Exatas',
      courseDetail: 'Sistemas de Informação',
      interests: [
        'Desenvolvimento Web (LAWD)',
        'Networking',
        'Portfólio & Prática',
      ],
      knewLawdBefore: 'sim',
      wantsLawdUpdates: true,
    },
    answers: { q1: 'q1_b', q2: 'q2_b', q3: 'q3_a', q4: 'q4_c' }, // Caranguejo + Coco (Tie)
  },
];

export function buildSeedParticipants(referenceTime = new Date()): Participant[] {
  return SEED_SPECS.map((spec) => {
    const createdAt = new Date(
      referenceTime.getTime() - spec.minutesAgo * 60_000
    ).toISOString();
    const result = evaluateQuiz(spec.answers);

    const compatibilityChecks: CompatibilityInteraction[] = [];
    if (spec.partnerCheck) {
      const compat = calculateCompatibility(
        result.primaryIngredients[0],
        spec.partnerCheck.partnerIngredientId
      );
      compatibilityChecks.push({
        partnerIngredientId: spec.partnerCheck.partnerIngredientId,
        partnerName: spec.partnerCheck.partnerName,
        percentage: compat.percentage,
        label: compat.label,
        checkedAt: new Date(
          referenceTime.getTime() - Math.max(spec.minutesAgo - 2, 1) * 60_000
        ).toISOString(),
      });
    }

    const feedback: EventFeedback | undefined = spec.feedback
      ? {
          rating: spec.feedback.rating,
          comment: spec.feedback.comment,
          submittedAt: new Date(
            referenceTime.getTime() - Math.max(spec.minutesAgo - 3, 1) * 60_000
          ).toISOString(),
        }
      : undefined;

    return {
      id: spec.id,
      registrationNumber: spec.registrationNumber,
      createdAt,
      identification: spec.identification,
      answers: spec.answers,
      result,
      compatibilityChecks,
      feedback,
      isSeedData: true,
    };
  });
}
