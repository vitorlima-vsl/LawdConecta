import type {
  AcademicArea,
  InstitutionType,
  InterestTag,
  LawdAwareness,
  ParticipantIdentification,
} from '../entities/Participant';

export interface IdentificationDraft {
  fullName: string;
  age: string;
  contact: string;
  institution: InstitutionType | '';
  area: AcademicArea | '';
  courseDetail: string;
  interests: InterestTag[];
  knewLawdBefore: LawdAwareness | '';
  wantsLawdUpdates: boolean;
}

export interface StepValidationResult {
  readonly valid: boolean;
  readonly errors: Readonly<Record<string, string>>;
}

export const INITIAL_IDENTIFICATION_DRAFT: IdentificationDraft = {
  fullName: '',
  age: '',
  contact: '',
  institution: '',
  area: '',
  courseDetail: '',
  interests: [],
  knewLawdBefore: '',
  wantsLawdUpdates: true,
};

export function validateIdentificationStep1(
  draft: Pick<IdentificationDraft, 'fullName' | 'age' | 'contact'>
): StepValidationResult {
  const errors: Record<string, string> = {};
  const trimmedName = draft.fullName.trim();

  if (trimmedName.length < 2) {
    errors.fullName = 'Informe seu nome (mínimo 2 caracteres).';
  } else if (trimmedName.length > 80) {
    errors.fullName = 'O nome deve ter no máximo 80 caracteres.';
  }

  const parsedAge = Number(draft.age);
  if (
    draft.age.trim() === '' ||
    !Number.isInteger(parsedAge) ||
    parsedAge < 10 ||
    parsedAge > 110
  ) {
    errors.age = 'Informe uma idade válida entre 10 e 110 anos.';
  }

  if (draft.contact.trim().length > 100) {
    errors.contact = 'Contato muito longo (máximo 100 caracteres).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateIdentificationStep2(
  draft: Pick<IdentificationDraft, 'institution' | 'area' | 'courseDetail'>
): StepValidationResult {
  const errors: Record<string, string> = {};

  if (!draft.institution) {
    errors.institution = 'Selecione sua instituição ou vínculo.';
  }

  if (!draft.area) {
    errors.area = 'Selecione sua área de estudo ou atuação.';
  }

  if (draft.courseDetail.trim().length > 80) {
    errors.courseDetail = 'O curso/detalhe deve ter no máximo 80 caracteres.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateIdentificationStep3(
  draft: Pick<IdentificationDraft, 'interests' | 'knewLawdBefore'>
): StepValidationResult {
  const errors: Record<string, string> = {};

  if (draft.interests.length === 0) {
    errors.interests = 'Escolha pelo menos um tema do seu interesse.';
  }

  if (!draft.knewLawdBefore) {
    errors.knewLawdBefore = 'Conta pra gente se você já conhecia a LAWD!';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildParticipantIdentification(
  draft: IdentificationDraft
): ParticipantIdentification {
  const s1 = validateIdentificationStep1(draft);
  const s2 = validateIdentificationStep2(draft);
  const s3 = validateIdentificationStep3(draft);

  if (!s1.valid || !s2.valid || !s3.valid) {
    throw new Error('Dados de identificação incompletos ou inválidos.');
  }

  return {
    fullName: draft.fullName.trim(),
    age: Number(draft.age),
    contact: draft.contact.trim() || undefined,
    institution: draft.institution as InstitutionType,
    area: draft.area as AcademicArea,
    courseDetail: draft.courseDetail.trim() || undefined,
    interests: [...draft.interests],
    knewLawdBefore: draft.knewLawdBefore as LawdAwareness,
    wantsLawdUpdates: draft.wantsLawdUpdates,
  };
}
