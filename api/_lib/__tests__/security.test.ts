import { describe, expect, it } from 'vitest';
import type { Participant } from '../../../src/domain/entities/Participant';
import { evaluateQuiz } from '../../../src/domain/services/quizEngine';
import {
  createSlidingWindowRateLimiter,
  extractClientIp,
  validateCompatibilityPayload,
  validateFeedbackPayload,
  validateParticipantPayload,
  validatePayloadByteSize,
} from '../security';

function makeValidPayload(overrides: Partial<Participant> = {}): Participant {
  const answers = {
    q1: 'q1_a',
    q2: 'q2_a',
    q3: 'q3_b',
    q4: 'q4_b',
  } as const;

  return {
    id: 'part-001',
    registrationNumber: 1,
    createdAt: new Date().toISOString(),
    identification: {
      fullName: 'João Silva',
      age: 21,
      contact: 'joao@email.com',
      institution: 'UFS',
      area: 'Comunicação Social',
      courseDetail: 'Publicidade',
      interests: ['Networking'],
      knewLawdBefore: 'sim',
      wantsLawdUpdates: true,
    },
    answers,
    result: evaluateQuiz(answers),
    compatibilityChecks: [],
    ...overrides,
  };
}

describe('API Anti-Spam, Validação de Payload & Rate Limiter', () => {
  it('PERMITE múltiplos participantes diferentes com exatamente o mesmo nome, email ou telefone', () => {
    const person1 = makeValidPayload({ id: 'uuid-pessoa-1' });
    const person2 = makeValidPayload({ id: 'uuid-pessoa-2' });

    // Mesmo nome, mesmo email/contato, mesma idade — ambos válidos!
    expect(validateParticipantPayload(person1).valid).toBe(true);
    expect(validateParticipantPayload(person2).valid).toBe(true);
  });

  it('rejeita textos acima do limite ou payload gigante contra spam/DoS (HTTP 413 / 400)', () => {
    const hugeContact = makeValidPayload({
      identification: {
        ...makeValidPayload().identification,
        contact: 'a'.repeat(150),
      },
    });
    expect(validateParticipantPayload(hugeContact)).toMatchObject({
      valid: false,
      status: 400,
    });

    const hugeName = makeValidPayload({
      identification: {
        ...makeValidPayload().identification,
        fullName: 'x'.repeat(120),
      },
    });
    expect(validateParticipantPayload(hugeName)).toMatchObject({
      valid: false,
      status: 400,
    });

    const giantPayload = { spam: 'z'.repeat(25_000) };
    expect(validatePayloadByteSize(giantPayload)).toMatchObject({
      valid: false,
      status: 413,
    });
  });

  it('rejeita respostas forjadas, idade inválida ou campos corrompidos', () => {
    const badAge = makeValidPayload({
      identification: {
        ...makeValidPayload().identification,
        age: 999,
      },
    });
    expect(validateParticipantPayload(badAge).valid).toBe(false);

    const badAnswers = makeValidPayload({
      answers: {
        q1: 'opcao_hackeada',
        q2: 'q2_a',
        q3: 'q3_b',
        q4: 'q4_b',
      },
    });
    expect(validateParticipantPayload(badAnswers).valid).toBe(false);
  });

  it('valida payload de feedback (1–5 estrelas e comentário <= 300 chars) e compatibilidade', () => {
    expect(
      validateFeedbackPayload({ rating: 5, comment: 'Muito bom!' }).valid
    ).toBe(true);
    expect(
      validateFeedbackPayload({ rating: 6 as unknown as 5, comment: 'Inválido' }).valid
    ).toBe(false);
    expect(
      validateFeedbackPayload({ rating: 4, comment: 'x'.repeat(350) }).valid
    ).toBe(false);

    expect(
      validateCompatibilityPayload({
        partnerIngredientId: 'coco',
        partnerName: 'Ana',
        percentage: 100,
        label: 'Combinação sem defeito',
      }).valid
    ).toBe(true);
    expect(
      validateCompatibilityPayload({
        partnerIngredientId: 'inexistente' as 'coco',
        percentage: 100,
        label: 'Teste',
      }).valid
    ).toBe(false);
  });

  it('bloqueia rajada automatizada de spam (429) e libera novamente quando a janela passa', () => {
    let fakeNow = 1_000_000;
    const limiter = createSlidingWindowRateLimiter({
      maxRequests: 3,
      windowMs: 10_000,
      now: () => fakeNow,
    });

    // 3 requisições legítimas passam
    expect(limiter.check('200.10.20.30').allowed).toBe(true);
    expect(limiter.check('200.10.20.30').allowed).toBe(true);
    expect(limiter.check('200.10.20.30').allowed).toBe(true);

    // 4ª na mesma janela é bloqueada com Retry-After
    const blocked = limiter.check('200.10.20.30');
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);

    // Outro IP não é afetado
    expect(limiter.check('189.50.60.70').allowed).toBe(true);

    // Avança 11s -> janela expirada, volta a aceitar normalmente
    fakeNow += 11_000;
    expect(limiter.check('200.10.20.30').allowed).toBe(true);
  });

  it('extrai IP real corretamente de headers proxy da Vercel (x-forwarded-for / x-real-ip)', () => {
    expect(
      extractClientIp({
        headers: { 'x-forwarded-for': '177.12.34.56, 10.0.0.1' },
        socket: { remoteAddress: '127.0.0.1' } as never,
      })
    ).toBe('177.12.34.56');

    expect(
      extractClientIp({
        headers: { 'x-real-ip': '191.20.30.40' },
        socket: { remoteAddress: '127.0.0.1' } as never,
      })
    ).toBe('191.20.30.40');
  });
});
