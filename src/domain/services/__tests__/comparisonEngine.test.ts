import { describe, expect, it, vi } from 'vitest';
import { CompareCompatibilityUseCase } from '../../../application/useCases/CompareCompatibilityUseCase';
import type { IngredientId } from '../../entities/Ingredient';
import type { InterestTag, Participant } from '../../entities/Participant';
import type { ParticipantRepository } from '../../repositories/ParticipantRepository';
import {
  buildOfficialStatusMap,
  compareParticipants,
  listComparisonCandidates,
} from '../comparisonEngine';

function makeParticipant(
  id: string,
  registrationNumber: number,
  fullName: string,
  primaryIngredient: IngredientId,
  options?: {
    area?: Participant['identification']['area'];
    institution?: Participant['identification']['institution'];
    interests?: InterestTag[];
  }
): Participant {
  return {
    id,
    registrationNumber,
    createdAt: `2026-11-29T10:0${registrationNumber}:00.000Z`,
    identification: {
      fullName,
      age: 21,
      institution: options?.institution ?? 'UFS',
      area: options?.area ?? 'Tecnologia / Exatas',
      interests: options?.interests ?? ['Desenvolvimento Web (LAWD)'],
      knewLawdBefore: 'sim',
      wantsLawdUpdates: true,
    },
    answers: {
      q1: 'q1_a',
      q2: 'q2_a',
      q3: 'q3_a',
      q4: 'q4_a',
    },
    result: {
      scores: {
        amendoim: primaryIngredient === 'amendoim' ? 2 : 0,
        milho: primaryIngredient === 'milho' ? 1 : 0,
        macaxeira: primaryIngredient === 'macaxeira' ? 1 : 0,
        caranguejo: primaryIngredient === 'caranguejo' ? 3 : 0,
        coco: primaryIngredient === 'coco' ? 2 : 0,
        aratu: primaryIngredient === 'aratu' ? 2 : 0,
      },
      totalPoints: 2,
      primaryIngredients: [primaryIngredient],
      secondaryIngredient: null,
      isTie: false,
      tieBreakApplied: false,
      tieBreakReason: 'none',
      ranking: [],
    },
    compatibilityChecks: [],
  };
}

describe('comparisonEngine & CompareCompatibilityUseCase', () => {
  it('builds read-only official couple status map preserving locked 100%, provisional, and waiting states', () => {
    const p1 = makeParticipant('p1', 1, 'Ana Caranguejo', 'caranguejo');
    const p2 = makeParticipant('p2', 2, 'Bruno Coco', 'coco'); // 100% locked with p1
    const p3 = makeParticipant('p3', 3, 'Carla Amendoim', 'amendoim'); // 75% provisional with p4
    const p4 = makeParticipant('p4', 4, 'Diego Amendoim', 'amendoim');
    const p5 = makeParticipant('p5', 5, 'Eva Aratu', 'aratu'); // waiting

    const statusMap = buildOfficialStatusMap([p1, p2, p3, p4, p5]);

    expect(statusMap.get('p1')?.status).toBe('locked-100');
    expect(statusMap.get('p1')?.partnerId).toBe('p2');
    expect(statusMap.get('p2')?.status).toBe('locked-100');
    expect(statusMap.get('p2')?.partnerId).toBe('p1');

    expect(statusMap.get('p3')?.status).toBe('provisional');
    expect(statusMap.get('p3')?.partnerId).toBe('p4');
    expect(statusMap.get('p5')?.status).toBe('waiting');
  });

  it('compares two participants without mutating official couple assignments', () => {
    const p1 = makeParticipant('p1', 1, 'Ana Caranguejo', 'caranguejo', {
      area: 'Tecnologia / Exatas',
      institution: 'UFS',
      interests: ['Desenvolvimento Web (LAWD)', 'Networking'],
    });
    const p2 = makeParticipant('p2', 2, 'Bruno Coco', 'coco', {
      area: 'Ciências Humanas',
      institution: 'UNIT',
      interests: [
        'Desenvolvimento Web (LAWD)',
        'Direitos humanos & Políticas públicas',
      ],
    });
    const p3 = makeParticipant('p3', 3, 'Clara Aratu', 'aratu', {
      area: 'Comunicação Social',
      institution: 'UFS',
      interests: ['Networking'],
    });

    const pool = [p1, p2, p3];
    const beforeSnapshot = JSON.stringify(pool);
    const statusMap = buildOfficialStatusMap(pool);

    // Compare p1 with p3 (not her official partner p2)
    const comparison = compareParticipants(p1, p3, statusMap);

    expect(comparison.compatibility.percentage).toBe(75);
    expect(comparison.sharedInterests).toEqual(['Networking']);
    expect(comparison.isCrossArea).toBe(true);
    expect(comparison.sameInstitution).toBe(true);
    expect(comparison.areOfficialCouple).toBe(false);
    expect(comparison.officialStatusA.status).toBe('locked-100');
    expect(comparison.officialStatusA.partnerId).toBe('p2');
    expect(comparison.officialStatusB.status).toBe('waiting');

    // Comparing official couple recognizes areOfficialCouple = true
    const officialComparison = compareParticipants(p1, p2, statusMap);
    expect(officialComparison.areOfficialCouple).toBe(true);
    expect(officialComparison.compatibility.percentage).toBe(100);

    // Pool remains 100% untouched
    expect(JSON.stringify(pool)).toBe(beforeSnapshot);
  });

  it('lists comparison candidates excluding the anchor and sorted by compatibility DESC then ID ASC', () => {
    const anchor = makeParticipant('p1', 1, 'Ana Caranguejo', 'caranguejo');
    const p2 = makeParticipant('p2', 2, 'Beto Milho', 'milho'); // 45%
    const p3 = makeParticipant('p3', 3, 'Caio Coco', 'coco'); // 100%
    const p4 = makeParticipant('p4', 4, 'Duda Aratu', 'aratu'); // 75%

    const candidates = listComparisonCandidates(anchor, [anchor, p2, p3, p4]);

    expect(candidates.map((c) => c.participant.id)).toEqual(['p3', 'p4', 'p2']);
    expect(candidates.every((c) => c.participant.id !== anchor.id)).toBe(true);
  });

  it('CompareCompatibilityUseCase operates strictly read-only on ParticipantRepository', async () => {
    const p1 = makeParticipant('p1', 1, 'Ana', 'caranguejo');
    const p2 = makeParticipant('p2', 2, 'Bruno', 'coco');
    const saveSpy = vi.fn();
    const deleteSpy = vi.fn();

    const mockRepo = {
      list: vi.fn().mockResolvedValue([p1, p2]),
      save: saveSpy,
      delete: deleteSpy,
    } as unknown as ParticipantRepository;

    const useCase = new CompareCompatibilityUseCase(mockRepo);
    const snapshot = await useCase.loadPool();
    const comparison = useCase.comparePair(p1, p2, snapshot.officialStatusMap);

    expect(comparison.compatibility.percentage).toBe(100);
    expect(comparison.areOfficialCouple).toBe(true);
    expect(saveSpy).not.toHaveBeenCalled();
    expect(deleteSpy).not.toHaveBeenCalled();
  });
});
