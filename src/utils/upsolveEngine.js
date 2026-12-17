function roundToNearest100(rating) {
  return Math.round(rating / 100) * 100;
}

function getWeakestTags(tagStats = []) {
  // Primary: tags with at least 3 attempts, sorted by lowest solve rate
  const qualified = tagStats
    .filter((item) => item.attempted >= 3)
    .sort((a, b) => {
      const rateA = a.solved / a.attempted;
      const rateB = b.solved / b.attempted;
      if (rateA !== rateB) return rateA - rateB;
      return b.attempted - a.attempted; // tie-break: more attempts first
    });

  const picked = qualified.slice(0, 3);

  // Fallback: if fewer than 3 tags qualify, fill with least-solved remaining tags
  if (picked.length < 3) {
    const pickedNames = new Set(picked.map((t) => t.tag));
    const fallback = tagStats
      .filter((item) => !pickedNames.has(item.tag))
      .sort((a, b) => a.solved - b.solved)
      .slice(0, 3 - picked.length);

    picked.push(...fallback);
  }

  return picked.map((item) => item.tag);
}

export function generateUpsolveQueue(userRating, tagStats, solvedSet, allProblems = []) {
  const weakestTags = getWeakestTags(tagStats);
  const weakTagSet = new Set(weakestTags);

  const isRated = typeof userRating === 'number';
  const minRating = isRated ? roundToNearest100(userRating) + 100 : 800;
  const maxRating = isRated ? roundToNearest100(userRating) + 300 : 1100;

  const matchingProblems = allProblems.filter((problem) => {
    if (!problem || !problem.contestId || !problem.index) return false;

    // Must match the same key format used in parseSubmissions
    const key = `${problem.contestId || 'gym'}-${problem.index}-${problem.name}`;
    if (solvedSet.has(key)) return false;

    if (typeof problem.rating !== 'number') return false;
    if (problem.rating < minRating || problem.rating > maxRating) return false;

    if (!Array.isArray(problem.tags)) return false;
    return problem.tags.some((tag) => weakTagSet.has(tag));
  });

  const recommendations = matchingProblems.slice(0, 30).map((problem) => ({
    contestId: problem.contestId,
    index: problem.index,
    name: problem.name,
    rating: problem.rating,
    tags: problem.tags,
    url: `https://codeforces.com/problemset/problem/${problem.contestId}/${problem.index}`,
  }));

  return {
    weakestTags,
    targetRange: { minRating, maxRating },
    recommendations,
  };
}