import { Band, Gig } from '../types/gig';

export interface BandRecommendation {
  band: Band;
  score: number;
  similarTo: string[];
  matchedGenres: string[];
  matchedMoods: string[];
  reasonText: string;
  upcomingGigCount: number;
  nextGig?: Gig;
}

export interface TasteProfileSummary {
  followedBandObjects: Band[];
  topGenres: string[];
  topMoods: string[];
  recommendations: BandRecommendation[];
}

const GENERIC_MOOD_TAGS = new Set(['라이브장인', '페스티벌']);

function extractGenreRoots(genre: string): string[] {
  const normalized = genre.trim().toLowerCase();
  const roots = new Set<string>([normalized]);

  if (normalized.includes('사이키델릭')) roots.add('사이키델릭');
  if (normalized.includes('얼터너티브')) roots.add('얼터너티브');
  if (normalized.includes('모던록')) roots.add('모던록');
  if (normalized.includes('인디록') || normalized.includes('인디팝') || normalized.includes('로파이 인디')) {
    roots.add('인디');
  }
  if (normalized.includes('팝 록') || normalized.includes('신스팝') || normalized.includes('드림팝') || normalized.includes('앰비언스 팝')) {
    roots.add('팝록');
  }
  if (normalized.includes('하드록') || normalized.includes('펑크') || normalized.includes('헤비메탈')) {
    roots.add('하드록');
  }
  if (normalized.includes('포크') || normalized.includes('어쿠스틱')) {
    roots.add('어쿠스틱');
  }

  return Array.from(roots);
}

function formatMoodLabel(tag: string): string {
  return tag.replace(/_/g, ' ');
}

export function buildTasteRecommendations(
  followedBandNames: string[],
  allBands: Band[],
  allGigs: Gig[]
): TasteProfileSummary {
  const followedSet = new Set(followedBandNames);
  const followedBandObjects = allBands.filter((b) => followedSet.has(b.name));

  if (followedBandObjects.length === 0) {
    return {
      followedBandObjects: [],
      topGenres: [],
      topMoods: [],
      recommendations: [],
    };
  }

  const genreFreq = new Map<string, number>();
  const rootFreq = new Map<string, number>();
  const moodFreq = new Map<string, number>();

  for (const band of followedBandObjects) {
    for (const genre of band.genres) {
      genreFreq.set(genre, (genreFreq.get(genre) ?? 0) + 1);
      for (const root of extractGenreRoots(genre)) {
        rootFreq.set(root, (rootFreq.get(root) ?? 0) + 1);
      }
    }
    for (const mood of band.moodTags) {
      moodFreq.set(mood, (moodFreq.get(mood) ?? 0) + 1);
    }
  }

  const topGenres = Array.from(genreFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([g]) => g);

  const topMoods = Array.from(moodFreq.entries())
    .sort((a, b) => {
      const weightA = a[1] * (GENERIC_MOOD_TAGS.has(a[0]) ? 0.65 : 1);
      const weightB = b[1] * (GENERIC_MOOD_TAGS.has(b[0]) ? 0.65 : 1);
      return weightB - weightA;
    })
    .slice(0, 3)
    .map(([m]) => m);

  const gigsByBandId = new Map<string, Gig[]>();
  for (const gig of allGigs) {
    const list = gigsByBandId.get(gig.bandId) ?? [];
    list.push(gig);
    gigsByBandId.set(gig.bandId, list);
  }
  for (const list of gigsByBandId.values()) {
    list.sort((a, b) => a.date.localeCompare(b.date));
  }

  const candidates: BandRecommendation[] = [];

  for (const candidate of allBands) {
    if (followedSet.has(candidate.name)) continue;

    let score = 0;
    const matchedGenres: string[] = [];
    const matchedMoods: string[] = [];
    const matchedRoots = new Set<string>();

    for (const genre of candidate.genres) {
      const exactCount = genreFreq.get(genre) ?? 0;
      if (exactCount > 0) {
        score += 3.2 * exactCount;
        matchedGenres.push(genre);
      }
      for (const root of extractGenreRoots(genre)) {
        const rootCount = rootFreq.get(root) ?? 0;
        if (rootCount > 0 && !matchedRoots.has(root)) {
          matchedRoots.add(root);
          if (exactCount === 0) {
            score += 1.4 * rootCount;
          }
        }
      }
    }

    for (const mood of candidate.moodTags) {
      const count = moodFreq.get(mood) ?? 0;
      if (count > 0) {
        const weight = GENERIC_MOOD_TAGS.has(mood) ? 1.1 : 2.2;
        score += weight * count;
        matchedMoods.push(mood);
      }
    }

    // Find which followed bands have the closest musical overlap with this candidate
    const perFollowedScores = followedBandObjects
      .map((fb) => {
        let pairScore = 0;
        const fbRoots = new Set(fb.genres.flatMap(extractGenreRoots));
        for (const g of candidate.genres) {
          if (fb.genres.includes(g)) pairScore += 3;
          else if (extractGenreRoots(g).some((r) => fbRoots.has(r))) pairScore += 1.2;
        }
        for (const m of candidate.moodTags) {
          if (fb.moodTags.includes(m)) {
            pairScore += GENERIC_MOOD_TAGS.has(m) ? 1 : 2.1;
          }
        }
        return { name: fb.name, pairScore };
      })
      .filter((item) => item.pairScore > 0)
      .sort((a, b) => b.pairScore - a.pairScore);

    const similarTo = perFollowedScores.slice(0, 2).map((item) => item.name);
    const bandGigs = gigsByBandId.get(candidate.id) ?? [];
    const nextGig = bandGigs[0];

    if (bandGigs.length > 0) {
      score += 0.35;
    }

    // Build concise natural Korean reason text
    const distinctiveMoods = matchedMoods
      .filter((m) => !GENERIC_MOOD_TAGS.has(m))
      .map(formatMoodLabel);
    const fallbackMoods = matchedMoods.map(formatMoodLabel);
    const traitHighlights = [
      ...matchedGenres.slice(0, 2),
      ...(distinctiveMoods.length > 0 ? distinctiveMoods : fallbackMoods).slice(0, 2),
    ].slice(0, 2);

    const withGwaWa = (text: string): string => {
      const trimmed = text.trim();
      if (!trimmed) return text;
      const lastChar = trimmed[trimmed.length - 1];
      const code = lastChar.charCodeAt(0);
      // Hangul syllables: AC00 ~ D7A3
      if (code >= 0xac00 && code <= 0xd7a3) {
        const hasBatchim = (code - 0xac00) % 28 !== 0;
        return `${trimmed}${hasBatchim ? '과' : '와'}`;
      }
      // Common English endings with consonant sound (e.g., M, N, L, K, G, P, T, B)
      const lower = lastChar.toLowerCase();
      const hasConsonantEnd = ['l', 'm', 'n', 'r', 'k', 'g', 'p', 't', 'c'].includes(lower);
      return `${trimmed}${hasConsonantEnd ? '과' : '와'}`;
    };

    let reasonText: string;
    if (similarTo.length > 0 && traitHighlights.length > 0) {
      const anchorNames = similarTo.join(' · ');
      reasonText = `${withGwaWa(anchorNames)} 결이 닮은 ${traitHighlights.join(' · ')} 사운드`;
    } else if (similarTo.length > 0) {
      reasonText = `${similarTo.join(' · ')} 팬들에게 잘 어울리는 라이브 성향`;
    } else {
      reasonText = `${candidate.genres.join(' · ')} 중심의 밴드 사운드`;
    }

    candidates.push({
      band: candidate,
      score,
      similarTo,
      matchedGenres,
      matchedMoods,
      reasonText,
      upcomingGigCount: bandGigs.length,
      nextGig,
    });
  }

  candidates.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.upcomingGigCount - a.upcomingGigCount;
  });

  return {
    followedBandObjects,
    topGenres,
    topMoods,
    recommendations: candidates,
  };
}
