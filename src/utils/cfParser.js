export function parseSubmissions(submissions = []) {
  const solvedSet = new Set();
  const verdictCounts = {};
  const tagMap = new Map(); // tag -> { solved: Set, attempted: Set }
  const ratingStats = {};

  let okWithoutRating = 0;
  let skippedNoProblem = 0;

  for (const sub of submissions) {
    // 1. Count every submission's verdict
    const verdict = sub.verdict || 'UNKNOWN';
    verdictCounts[verdict] = (verdictCounts[verdict] || 0) + 1;

    const problem = sub.problem;
    if (!problem) {
      skippedNoProblem += 1;
      continue;
    }

    const problemKey = `${problem.contestId || 'gym'}-${problem.index}-${problem.name}`;
    const isSolved = verdict === 'OK';
    const isFirstSolve = isSolved && !solvedSet.has(problemKey);

    if (isFirstSolve) {
      solvedSet.add(problemKey);

      // 2. Only skip unrated problems inside ratingStats, never totalSolved
      if (typeof problem.rating === 'number') {
        ratingStats[problem.rating] = (ratingStats[problem.rating] || 0) + 1;
      } else {
        okWithoutRating += 1;
      }
    }

    // 3. Track unique attempted & solved problems per tag
    if (Array.isArray(problem.tags)) {
      for (const tag of problem.tags) {
        if (!tagMap.has(tag)) {
          tagMap.set(tag, { solved: new Set(), attempted: new Set() });
        }
        const entry = tagMap.get(tag);
        entry.attempted.add(problemKey);
        if (isSolved) {
          entry.solved.add(problemKey);
        }
      }
    }
  }

  console.log('[AlgoTrace] Submission Breakdown:', {
    totalSubmissions: submissions.length,
    totalSolved: solvedSet.size,
    uniqueSolvedWithoutRating: okWithoutRating,
    skippedMissingProblemObject: skippedNoProblem,
  });

  const tagStats = Array.from(tagMap.entries())
    .map(([tag, sets]) => ({
      tag,
      solved: sets.solved.size,
      attempted: sets.attempted.size,
    }))
    .sort((a, b) => b.attempted - a.attempted);

  return {
    totalSolved: solvedSet.size,
    solvedSet,
    verdictCounts,
    tagStats,
    ratingStats,
  };
}