/* Shared score-tier and criterion mapping helpers. */

function getOrnateCardFrameClassByTier(tier) {
    const frameByTier = {
        5: 'card-frame-gold',
        4: 'card-frame-platinum',
        3: 'card-frame-violet',
        2: 'card-frame-emerald',
        1: 'card-frame-crimson'
    };

    return frameByTier[tier] || 'card-frame-crimson';
}

function getTierFromPercent(percent) {
    if (!Number.isFinite(percent)) return 1;
    if (percent >= 100) return 5;
    if (percent >= 80) return 4;
    if (percent >= 60) return 3;
    if (percent >= 40) return 2;
    return 1;
}

function getTierFromTotalScore(totalScore) {
    if (!Number.isFinite(totalScore)) return null;
    const boundedScore = Math.max(0, Math.min(100, totalScore));

    if (boundedScore >= 91) return 5;
    if (boundedScore >= 81) return 4;
    if (boundedScore >= 71) return 3;
    if (boundedScore >= 61) return 2;
    return 1;
}

function getTierFromPillars(pillars) {
    const pillarKeys = ['values', 'ethics', 'gameplay', 'accessibility', 'standards'];
    const pillarScores = pillarKeys.map(key => pillars?.[key]?.score);
    if (!pillarScores.every(Number.isFinite)) return null;

    const totalScore = pillarScores.reduce((sum, score) => sum + score, 0);
    return getTierFromTotalScore(totalScore);
}

function getTierFromCriterionScore(score, branches) {
    const scores = Object.keys(branches || {})
        .map(Number)
        .filter(Number.isFinite)
        .sort((firstScore, secondScore) => firstScore - secondScore);
    const uniqueScores = scores.filter((value, index) => index === 0 || value !== scores[index - 1]);
    const scoreIndex = uniqueScores.indexOf(Number(score));

    if (scoreIndex < 0 || uniqueScores.length === 0) return 1;
    if (uniqueScores.length === 1 || scoreIndex === uniqueScores.length - 1) return 5;
    if (scoreIndex === 0) return Number(score) > 0 ? 4 : 1;

    const rankFromHighest = uniqueScores.length - 1 - scoreIndex;
    return Math.max(2, 5 - rankFromHighest);
}
