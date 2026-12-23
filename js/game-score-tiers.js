/* Shared score-tier and criterion mapping helpers. */

function getTierFromTotalScore(totalScore) {
    if (!Number.isFinite(totalScore)) return null;

    if (totalScore >= 95) return 5;
    if (totalScore >= 85) return 4;
    if (totalScore >= 75) return 3;
    if (totalScore >= 41) return 2;
    if (totalScore < 41) return 1;

    return null;
}

function getOrnateCardFrameClass(totalScore) {
    const frameByTier = {
        5: 'card-frame-gold',
        4: 'card-frame-platinum',
        3: 'card-frame-violet',
        2: 'card-frame-emerald',
        1: 'card-frame-crimson'
    };

    return frameByTier[getTierFromTotalScore(totalScore)] || 'card-frame-crimson';
}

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
