import { describe, expect, it } from 'vitest';
import {
  buildParticipantIdentification,
  INITIAL_IDENTIFICATION_DRAFT,
  validateIdentificationStep1,
  validateIdentificationStep2,
  validateIdentificationStep3,
} from '../validation';

describe('validation — Formulário de Identificação por Etapas', () => {
  it('valida Etapa 1 (nome, idade e contato opcional)', () => {
    expect(
      validateIdentificationStep1({ fullName: 'A', age: '5', contact: '' })
        .valid
    ).toBe(false);

    expect(
      validateIdentificationStep1({
        fullName: 'Ana Clara',
        age: '21.5',
        contact: '',
      }).valid
    ).toBe(false);

    const ok = validateIdentificationStep1({
      fullName: 'Ana Clara',
      age: '21',
      contact: '@anaclara.se',
    });
    expect(ok.valid).toBe(true);
    expect(ok.errors).toEqual({});
  });

  it('valida Etapa 2 (instituição e área acadêmica)', () => {
    expect(
      validateIdentificationStep2({
        institution: '',
        area: '',
        courseDetail: '',
      }).valid
    ).toBe(false);

    expect(
      validateIdentificationStep2({
        institution: 'UFS',
        area: 'Comunicação Social',
        courseDetail: 'Jornalismo',
      }).valid
    ).toBe(true);
  });

  it('valida Etapa 3 (interesses e conhecimento prévio da LAWD)', () => {
    expect(
      validateIdentificationStep3({
        interests: [],
        knewLawdBefore: '',
      }).valid
    ).toBe(false);

    expect(
      validateIdentificationStep3({
        interests: ['Networking', 'Portfólio & Prática'],
        knewLawdBefore: 'nao',
      }).valid
    ).toBe(true);
  });

  it('buildParticipantIdentification limpa espaços e converte idade em número inteiro', () => {
    const built = buildParticipantIdentification({
      fullName: '  Pedro Lucas  ',
      age: '22',
      contact: '  @pedrolucas  ',
      institution: 'UFS',
      area: 'Tecnologia / Exatas',
      courseDetail: '  Sistemas de Informação  ',
      interests: ['Desenvolvimento Web (LAWD)', 'Networking'],
      knewLawdBefore: 'sim',
      wantsLawdUpdates: true,
    });

    expect(built.fullName).toBe('Pedro Lucas');
    expect(built.age).toBe(22);
    expect(built.contact).toBe('@pedrolucas');
    expect(built.courseDetail).toBe('Sistemas de Informação');
    expect(built.wantsLawdUpdates).toBe(true);

    expect(() =>
      buildParticipantIdentification(INITIAL_IDENTIFICATION_DRAFT)
    ).toThrow();
  });
});
