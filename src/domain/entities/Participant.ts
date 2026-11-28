import type { IngredientId } from './Ingredient';
import type { QuestionId } from './Question';
import type { QuizEvaluationResult } from './QuizResult';

export type InstitutionType =
  | 'UFS'
  | 'UNIT'
  | 'Outra IES'
  | 'Mercado / Comunidade';

export type AcademicArea =
  | 'Comunicação Social'
  | 'Ciências Humanas'
  | 'Ciências da Natureza / Saúde'
  | 'Tecnologia / Exatas'
  | 'Outra Área';

export type InterestTag =
  | 'Mercado de trabalho'
  | 'Networking'
  | 'Portfólio & Prática'
  | 'Comunicação social'
  | 'Direitos humanos & Políticas públicas'
  | 'Segurança alimentar & Impacto social'
  | 'Desenvolvimento Web (LAWD)';

export type LawdAwareness = 'sim' | 'ouvi_falar' | 'nao';

export interface ParticipantIdentification {
  readonly fullName: string;
  readonly age: number;
  readonly contact?: string;
  readonly institution: InstitutionType;
  readonly area: AcademicArea;
  readonly courseDetail?: string;
  readonly interests: readonly InterestTag[];
  readonly knewLawdBefore: LawdAwareness;
  readonly wantsLawdUpdates: boolean;
}

export type QuizAnswers = Record<QuestionId, string>;

export interface CompatibilityInteraction {
  readonly partnerIngredientId: IngredientId;
  readonly partnerName?: string;
  readonly percentage: number;
  readonly label: string;
  readonly checkedAt: string;
}

export interface EventFeedback {
  readonly rating: 1 | 2 | 3 | 4 | 5;
  readonly comment?: string;
  readonly submittedAt: string;
}

export interface Participant {
  readonly id: string;
  /** Sequential registration order (#1, #2, #3...) used for FIFO couple precedence */
  readonly registrationNumber: number;
  readonly createdAt: string;
  readonly identification: ParticipantIdentification;
  readonly answers: QuizAnswers;
  readonly result: QuizEvaluationResult;
  readonly compatibilityChecks: readonly CompatibilityInteraction[];
  readonly feedback?: EventFeedback;
  readonly isSeedData?: boolean;
}

export interface StandAnalytics {
  readonly totalParticipants: number;
  readonly averageAge: number;
  readonly tieCount: number;
  readonly tiePercentage: number;
  readonly knewLawdRate: number;
  readonly wantsUpdatesCount: number;
  readonly averageRating: number | null;
  readonly feedbackCount: number;
  readonly ingredientCounts: Record<IngredientId, number>;
  readonly institutionCounts: Record<InstitutionType, number>;
  readonly areaCounts: Record<AcademicArea, number>;
  readonly interestCounts: Record<InterestTag, number>;
  readonly mostPopularIngredient: IngredientId | null;
}
