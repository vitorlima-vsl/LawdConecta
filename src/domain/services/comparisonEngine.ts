import type { CompatibilityResult } from '../entities/Compatibility.js';
import type { InterestTag, Participant } from '../entities/Participant.js';
import {
  assignExclusiveFifoCouples,
  calculateBestGroupCompatibility,
  type ExclusiveFifoCouple,
} from './compatibilityEngine.js';

export type OfficialCoupleStatusKind = 'locked-100' | 'provisional' | 'waiting';

export interface OfficialCoupleStatus {
  readonly status: OfficialCoupleStatusKind;
  readonly coupleOrder?: number;
  readonly partnerId?: string;
  readonly partnerName?: string;
  readonly partnerRegistrationNumber?: number;
  readonly percentage?: number;
}

export interface ParticipantComparisonResult {
  readonly participantA: Participant;
  readonly participantB: Participant;
  readonly compatibility: CompatibilityResult;
  readonly sharedInterests: readonly InterestTag[];
  readonly isCrossArea: boolean;
  readonly sameInstitution: boolean;
  readonly officialStatusA: OfficialCoupleStatus;
  readonly officialStatusB: OfficialCoupleStatus;
  readonly areOfficialCouple: boolean;
}

export interface ComparisonCandidateSummary {
  readonly participant: Participant;
  readonly compatibility: CompatibilityResult;
  readonly sharedInterests: readonly InterestTag[];
  readonly officialStatus: OfficialCoupleStatus;
}

function isCoupleLockedPerfect(couple: ExclusiveFifoCouple): boolean {
  return (
    couple.compatibility.percentage === 100 &&
    !couple.compatibility.isSameIngredient
  );
}

/**
 * Builds a read-only lookup map of every participant's official couple status
 * from the canonical FIFO matchmaking engine without mutating any state.
 */
export function buildOfficialStatusMap(
  participants: readonly Participant[]
): ReadonlyMap<string, OfficialCoupleStatus> {
  const { couples, unpaired } = assignExclusiveFifoCouples(participants);
  const map = new Map<string, OfficialCoupleStatus>();

  for (const couple of couples) {
    const status: OfficialCoupleStatusKind = isCoupleLockedPerfect(couple)
      ? 'locked-100'
      : 'provisional';

    map.set(couple.participantA.id, {
      status,
      coupleOrder: couple.order,
      partnerId: couple.participantB.id,
      partnerName: couple.participantB.identification.fullName,
      partnerRegistrationNumber: couple.participantB.registrationNumber,
      percentage: couple.compatibility.percentage,
    });

    map.set(couple.participantB.id, {
      status,
      coupleOrder: couple.order,
      partnerId: couple.participantA.id,
      partnerName: couple.participantA.identification.fullName,
      partnerRegistrationNumber: couple.participantA.registrationNumber,
      percentage: couple.compatibility.percentage,
    });
  }

  for (const person of unpaired) {
    map.set(person.id, { status: 'waiting' });
  }

  return map;
}

/**
 * Compares any two participants side-by-side (sandbox simulation).
 * Pure function: never mutates participants or official couples.
 */
export function compareParticipants(
  participantA: Participant,
  participantB: Participant,
  officialStatusMap?: ReadonlyMap<string, OfficialCoupleStatus>
): ParticipantComparisonResult {
  const compatibility = calculateBestGroupCompatibility(
    participantA.result.primaryIngredients,
    participantB.result.primaryIngredients
  );

  const interestsA = new Set<InterestTag>(participantA.identification.interests);
  const sharedInterests = participantB.identification.interests.filter((tag) =>
    interestsA.has(tag)
  );

  const officialStatusA: OfficialCoupleStatus = officialStatusMap?.get(
    participantA.id
  ) ?? { status: 'waiting' };
  const officialStatusB: OfficialCoupleStatus = officialStatusMap?.get(
    participantB.id
  ) ?? { status: 'waiting' };

  const areOfficialCouple =
    officialStatusA.partnerId !== undefined &&
    officialStatusA.partnerId === participantB.id;

  return {
    participantA,
    participantB,
    compatibility,
    sharedInterests,
    isCrossArea:
      participantA.identification.area !== participantB.identification.area,
    sameInstitution:
      participantA.identification.institution ===
      participantB.identification.institution,
    officialStatusA,
    officialStatusB,
    areOfficialCouple,
  };
}

/**
 * Lists all other participants against an anchor participant for quick comparison,
 * sorted by compatibility DESC, complementary distinct ingredients first, then registrationNumber ASC.
 */
export function listComparisonCandidates(
  anchor: Participant,
  allParticipants: readonly Participant[],
  officialStatusMap?: ReadonlyMap<string, OfficialCoupleStatus>
): ComparisonCandidateSummary[] {
  const statusMap = officialStatusMap ?? buildOfficialStatusMap(allParticipants);
  const anchorInterests = new Set<InterestTag>(anchor.identification.interests);

  return allParticipants
    .filter((candidate) => candidate.id !== anchor.id)
    .map((candidate) => {
      const compatibility = calculateBestGroupCompatibility(
        anchor.result.primaryIngredients,
        candidate.result.primaryIngredients
      );
      const sharedInterests = candidate.identification.interests.filter((tag) =>
        anchorInterests.has(tag)
      );

      return {
        participant: candidate,
        compatibility,
        sharedInterests,
        officialStatus: statusMap.get(candidate.id) ?? { status: 'waiting' },
      };
    })
    .sort((a, b) => {
      if (b.compatibility.percentage !== a.compatibility.percentage) {
        return b.compatibility.percentage - a.compatibility.percentage;
      }
      if (a.compatibility.isSameIngredient !== b.compatibility.isSameIngredient) {
        return a.compatibility.isSameIngredient ? 1 : -1;
      }
      if (
        a.participant.registrationNumber !== b.participant.registrationNumber
      ) {
        return (
          a.participant.registrationNumber - b.participant.registrationNumber
        );
      }
      return b.sharedInterests.length - a.sharedInterests.length;
    });
}
