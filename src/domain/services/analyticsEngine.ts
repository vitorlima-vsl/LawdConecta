import { INGREDIENTS } from '../data/ingredients';
import type { CompatibilityResult } from '../entities/Compatibility';
import { INGREDIENT_IDS, type IngredientId } from '../entities/Ingredient';
import type {
  AcademicArea,
  InstitutionType,
  InterestTag,
  Participant,
  StandAnalytics,
} from '../entities/Participant';
import {
  assignExclusiveFifoCouples,
  rankParticipantsByCompatibility,
} from './compatibilityEngine';

export interface ParticipantFilter {
  readonly search?: string;
  readonly ingredientId?: IngredientId | 'all';
  readonly institution?: InstitutionType | 'all';
  readonly area?: AcademicArea | 'all';
}

export interface SuggestedDuoPair {
  readonly id: string;
  readonly order: number;
  readonly participantA: Participant;
  readonly participantB: Participant;
  readonly compatibility: CompatibilityResult;
  readonly sharedInterests: readonly InterestTag[];
  readonly isCrossArea: boolean;
  readonly isExtraOddMatch: boolean;
}

export interface RecordedStandMatch {
  readonly participantName: string;
  readonly participantIngredient: IngredientId;
  readonly partnerName: string;
  readonly partnerIngredient: IngredientId;
  readonly percentage: number;
  readonly label: string;
  readonly checkedAt: string;
}

export interface CompatibilityReport {
  readonly generatedAt: string;
  readonly totalParticipants: number;
  readonly suggestedDuos: readonly SuggestedDuoPair[];
  readonly waitingParticipants: readonly Participant[];
  readonly recordedMatches: readonly RecordedStandMatch[];
  readonly averageCompatibility: number;
  readonly perfectMatchCount: number;
  readonly goodMatchCount: number;
  readonly spiceMatchCount: number;
  readonly crossAreaDuoCount: number;
}

export function computeStandAnalytics(
  participants: readonly Participant[]
): StandAnalytics {
  const ingredientCounts: Record<IngredientId, number> = {
    amendoim: 0,
    milho: 0,
    macaxeira: 0,
    caranguejo: 0,
    coco: 0,
    aratu: 0,
  };

  const institutionCounts: Record<InstitutionType, number> = {
    UFS: 0,
    UNIT: 0,
    'Outra IES': 0,
    'Mercado / Comunidade': 0,
  };

  const areaCounts: Record<AcademicArea, number> = {
    'Comunicação Social': 0,
    'Ciências Humanas': 0,
    'Ciências da Natureza / Saúde': 0,
    'Tecnologia / Exatas': 0,
    'Outra Área': 0,
  };

  const interestCounts: Record<InterestTag, number> = {
    'Mercado de trabalho': 0,
    Networking: 0,
    'Portfólio & Prática': 0,
    'Comunicação social': 0,
    'Direitos humanos & Políticas públicas': 0,
    'Segurança alimentar & Impacto social': 0,
    'Desenvolvimento Web (LAWD)': 0,
  };

  const totalParticipants = participants.length;
  if (totalParticipants === 0) {
    return {
      totalParticipants: 0,
      averageAge: 0,
      tieCount: 0,
      tiePercentage: 0,
      knewLawdRate: 0,
      wantsUpdatesCount: 0,
      averageRating: null,
      feedbackCount: 0,
      ingredientCounts,
      institutionCounts,
      areaCounts,
      interestCounts,
      mostPopularIngredient: null,
    };
  }

  let ageSum = 0;
  let tieCount = 0;
  let knewLawdCount = 0;
  let wantsUpdatesCount = 0;
  let ratingSum = 0;
  let feedbackCount = 0;

  for (const participant of participants) {
    ageSum += participant.identification.age;

    if (participant.result.isTie) {
      tieCount += 1;
    }

    if (participant.identification.knewLawdBefore === 'sim') {
      knewLawdCount += 1;
    }

    if (participant.identification.wantsLawdUpdates) {
      wantsUpdatesCount += 1;
    }

    if (participant.feedback) {
      ratingSum += participant.feedback.rating;
      feedbackCount += 1;
    }

    for (const primaryId of participant.result.primaryIngredients) {
      ingredientCounts[primaryId] += 1;
    }

    institutionCounts[participant.identification.institution] += 1;
    areaCounts[participant.identification.area] += 1;

    for (const interest of participant.identification.interests) {
      interestCounts[interest] += 1;
    }
  }

  let mostPopularIngredient: IngredientId | null = null;
  let highestCount = -1;
  for (const id of INGREDIENT_IDS) {
    if (ingredientCounts[id] > highestCount) {
      highestCount = ingredientCounts[id];
      mostPopularIngredient = id;
    }
  }

  return {
    totalParticipants,
    averageAge: Math.round((ageSum / totalParticipants) * 10) / 10,
    tieCount,
    tiePercentage: Math.round((tieCount / totalParticipants) * 100),
    knewLawdRate: Math.round((knewLawdCount / totalParticipants) * 100),
    wantsUpdatesCount,
    averageRating:
      feedbackCount > 0
        ? Math.round((ratingSum / feedbackCount) * 10) / 10
        : null,
    feedbackCount,
    ingredientCounts,
    institutionCounts,
    areaCounts,
    interestCounts,
    mostPopularIngredient,
  };
}

/**
 * Builds the Stand Compatibility & Networking Duos Report using the exact
 * FIFO precedence rule (lower registrationNumber pairs first at each compatibility tier).
 */
export function generateCompatibilityReport(
  participants: readonly Participant[],
  generatedAt = new Date().toISOString()
): CompatibilityReport {
  const recordedMatches: RecordedStandMatch[] = [];

  for (const p of participants) {
    const primary = p.result.primaryIngredients[0];
    for (const chk of p.compatibilityChecks) {
      recordedMatches.push({
        participantName: p.identification.fullName,
        participantIngredient: primary,
        partnerName:
          chk.partnerName ||
          `Visitante (${INGREDIENTS[chk.partnerIngredientId].name})`,
        partnerIngredient: chk.partnerIngredientId,
        percentage: chk.percentage,
        label: chk.label,
        checkedAt: chk.checkedAt,
      });
    }
  }

  recordedMatches.sort(
    (a, b) => new Date(b.checkedAt).getTime() - new Date(a.checkedAt).getTime()
  );

  if (participants.length < 2) {
    return {
      generatedAt,
      totalParticipants: participants.length,
      suggestedDuos: [],
      waitingParticipants: [...participants],
      recordedMatches,
      averageCompatibility: 0,
      perfectMatchCount: 0,
      goodMatchCount: 0,
      spiceMatchCount: 0,
      crossAreaDuoCount: 0,
    };
  }

  const { couples, unpaired } = assignExclusiveFifoCouples(participants);

  const suggestedDuos: SuggestedDuoPair[] = couples.map((couple) => ({
    id: couple.id,
    order: couple.order,
    participantA: couple.participantA,
    participantB: couple.participantB,
    compatibility: couple.compatibility,
    sharedInterests: couple.sharedInterests,
    isCrossArea: couple.isCrossArea,
    isExtraOddMatch: false,
  }));

  // For any odd waiting participant, also suggest their best match as an optional Trio suggestion
  for (const waiting of unpaired) {
    const ranked = rankParticipantsByCompatibility(
      waiting.result.primaryIngredients,
      participants,
      {
        excludeParticipantId: waiting.id,
        sourceInterests: waiting.identification.interests,
      }
    );
    const best = ranked[0];
    if (best) {
      suggestedDuos.push({
        id: `duo-extra-${waiting.id}-${best.candidate.id}`,
        order: suggestedDuos.length + 1,
        participantA: waiting,
        participantB: best.candidate,
        compatibility: best.compatibility,
        sharedInterests: best.sharedInterests,
        isCrossArea:
          waiting.identification.area !== best.candidate.identification.area,
        isExtraOddMatch: true,
      });
    }
  }

  const exclusiveDuos = suggestedDuos.filter((d) => !d.isExtraOddMatch);
  const pctSum = exclusiveDuos.reduce(
    (acc, d) => acc + d.compatibility.percentage,
    0
  );
  const averageCompatibility =
    exclusiveDuos.length > 0
      ? Math.round((pctSum / exclusiveDuos.length) * 10) / 10
      : 0;

  return {
    generatedAt,
    totalParticipants: participants.length,
    suggestedDuos,
    waitingParticipants: unpaired,
    recordedMatches,
    averageCompatibility,
    perfectMatchCount: exclusiveDuos.filter(
      (d) => d.compatibility.tier === 'perfeita'
    ).length,
    goodMatchCount: exclusiveDuos.filter((d) => d.compatibility.tier === 'boa')
      .length,
    spiceMatchCount: exclusiveDuos.filter(
      (d) => d.compatibility.tier === 'tempero'
    ).length,
    crossAreaDuoCount: exclusiveDuos.filter((d) => d.isCrossArea).length,
  };
}

export function filterParticipants(
  participants: readonly Participant[],
  filter: ParticipantFilter
): Participant[] {
  const normalizedSearch = filter.search?.trim().toLowerCase() ?? '';

  return participants.filter((participant) => {
    if (
      filter.ingredientId &&
      filter.ingredientId !== 'all' &&
      !participant.result.primaryIngredients.includes(filter.ingredientId)
    ) {
      return false;
    }

    if (
      filter.institution &&
      filter.institution !== 'all' &&
      participant.identification.institution !== filter.institution
    ) {
      return false;
    }

    if (
      filter.area &&
      filter.area !== 'all' &&
      participant.identification.area !== filter.area
    ) {
      return false;
    }

    if (normalizedSearch.length > 0) {
      const searchable = [
        `#${participant.registrationNumber}`,
        participant.identification.fullName,
        participant.identification.contact ?? '',
        participant.identification.courseDetail ?? '',
        participant.identification.institution,
        participant.identification.area,
        ...participant.result.primaryIngredients.map((id) => INGREDIENTS[id].name),
      ]
        .join(' ')
        .toLowerCase();

      if (!searchable.includes(normalizedSearch)) {
        return false;
      }
    }

    return true;
  });
}

function escapeCsvField(value: string | number | boolean): string {
  const str = String(value);
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes(';')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportParticipantsToCsv(
  participants: readonly Participant[]
): string {
  const headers = [
    'Ordem (#)',
    'ID',
    'Data/Hora',
    'Nome',
    'Idade',
    'Contato',
    'Instituição',
    'Área',
    'Curso / Detalhe',
    'Interesses',
    'Já conhecia a LAWD',
    'Quer novidades LAWD',
    'Personalidade Predominante',
    'Personalidade Secundária',
    'Empate',
    'Nota Stand (1-5)',
    'Feedback',
    'Q1',
    'Q2',
    'Q3',
    'Q4',
  ];

  const rows = participants.map((p) => [
    p.registrationNumber,
    p.id,
    p.createdAt,
    p.identification.fullName,
    p.identification.age,
    p.identification.contact ?? '',
    p.identification.institution,
    p.identification.area,
    p.identification.courseDetail ?? '',
    p.identification.interests.join(' | '),
    p.identification.knewLawdBefore,
    p.identification.wantsLawdUpdates ? 'Sim' : 'Não',
    p.result.primaryIngredients.map((id) => INGREDIENTS[id].name).join(' + '),
    p.result.secondaryIngredient ? INGREDIENTS[p.result.secondaryIngredient].name : '',
    p.result.isTie ? 'Sim' : 'Não',
    p.feedback?.rating ?? '',
    p.feedback?.comment ?? '',
    p.answers.q1,
    p.answers.q2,
    p.answers.q3,
    p.answers.q4,
  ]);

  return [
    headers.map(escapeCsvField).join(','),
    ...rows.map((row) => row.map(escapeCsvField).join(',')),
  ].join('\n');
}

export function exportCompatibilityReportToCsv(
  report: CompatibilityReport
): string {
  const headers = [
    'Ordem',
    'Tipo de Par',
    'Ordem #1',
    'Participante 1',
    'Instituição 1',
    'Contato 1',
    'Ingrediente 1',
    'Ordem #2',
    'Participante 2',
    'Instituição 2',
    'Contato 2',
    'Ingrediente 2',
    'Compatibilidade (%)',
    'Classificação',
    'Interesses em Comum',
    'Troca Interdisciplinar',
  ];

  const rows = report.suggestedDuos.map((duo) => [
    duo.order,
    duo.isExtraOddMatch ? 'Aguardando Par (Sugestão Extra)' : 'Dupla Oficial (FIFO)',
    `#${duo.participantA.registrationNumber}`,
    duo.participantA.identification.fullName,
    `${duo.participantA.identification.institution} - ${duo.participantA.identification.area}`,
    duo.participantA.identification.contact ?? '',
    INGREDIENTS[duo.compatibility.ingredientA].name,
    `#${duo.participantB.registrationNumber}`,
    duo.participantB.identification.fullName,
    `${duo.participantB.identification.institution} - ${duo.participantB.identification.area}`,
    duo.participantB.identification.contact ?? '',
    INGREDIENTS[duo.compatibility.ingredientB].name,
    duo.compatibility.percentage,
    duo.compatibility.label,
    duo.sharedInterests.join(' | '),
    duo.isCrossArea ? 'Sim' : 'Não',
  ]);

  return [
    headers.map(escapeCsvField).join(','),
    ...rows.map((row) => row.map(escapeCsvField).join(',')),
  ].join('\n');
}
