let ornateTitleCurveId = 0;

function renderOrnateGameCardTitle(titleElement, title) {
    if (!titleElement) return;

    const gameTitle = String(title || '').trim();
    const svgNamespace = 'http://www.w3.org/2000/svg';
    const titleSvg = document.createElementNS(svgNamespace, 'svg');
    const titlePathId = `ornate-game-title-curve-${ornateTitleCurveId++}`;
    const titleDefs = document.createElementNS(svgNamespace, 'defs');
    const titlePath = document.createElementNS(svgNamespace, 'path');
    const titleText = document.createElementNS(svgNamespace, 'text');
    const titleTextPath = document.createElementNS(svgNamespace, 'textPath');

    titleSvg.setAttribute('class', `game-title-curve${gameTitle.length > 22 ? ' long-title' : ''}`);
    titleSvg.setAttribute('viewBox', '0 0 300 44');
    titleSvg.setAttribute('aria-hidden', 'true');
    titlePath.setAttribute('id', titlePathId);
    titlePath.setAttribute('d', 'M 10 34 Q 150 4 290 34');
    titleTextPath.setAttribute('href', `#${titlePathId}`);
    titleTextPath.setAttribute('startOffset', '50%');
    titleTextPath.setAttribute('text-anchor', 'middle');
    titleTextPath.textContent = gameTitle.toUpperCase();

    if (gameTitle.length > 22) {
        titleTextPath.setAttribute('textLength', '270');
        titleTextPath.setAttribute('lengthAdjust', 'spacingAndGlyphs');
    }

    titleDefs.appendChild(titlePath);
    titleText.appendChild(titleTextPath);
    titleSvg.append(titleDefs, titleText);
    titleElement.setAttribute('aria-label', gameTitle);
    titleElement.replaceChildren(titleSvg);

    const cardElement = titleElement.closest('.ornate-game-card');
    if (cardElement && !cardElement.hasAttribute('href') && !cardElement.hasAttribute('role')) {
        cardElement.setAttribute('aria-label', `${gameTitle} score card`);
    }
}

function updateOrnateGameCardScore(cardElement, totalScore, suppliedTier) {
    if (!cardElement || !Number.isFinite(totalScore)) return null;

    const roundedScore = Math.round(totalScore);
    const tier = Number.isFinite(Number(suppliedTier))
        ? Number(suppliedTier)
        : null;
    const frameClasses = [
        'card-frame-gold',
        'card-frame-platinum',
        'card-frame-violet',
        'card-frame-emerald',
        'card-frame-crimson'
    ];

    cardElement.classList.remove(...frameClasses);
    cardElement.classList.add(tier
        ? getOrnateCardFrameClassByTier(tier)
        : 'card-frame-crimson');

    const scoreElement = cardElement.querySelector('.game-score');
    if (scoreElement) scoreElement.textContent = `${roundedScore}/100`;

    const tierLabelElement = cardElement.querySelector('.game-tier-label');
    const tierStarsElement = cardElement.querySelector('.game-tier-stars');
    if (tierLabelElement) tierLabelElement.textContent = tier ? `Tier ${tier}` : 'Unrated';
    if (tierStarsElement) {
        tierStarsElement.textContent = tier ? '★'.repeat(tier) : '';
        tierStarsElement.setAttribute('aria-label', tier ? `${tier} ${tier === 1 ? 'star' : 'stars'}` : 'Unrated');
    }

    return tier;
}

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.ornate-game-card .game-name-banner[data-title]').forEach(titleElement => {
        renderOrnateGameCardTitle(titleElement, titleElement.dataset.title);
    });

    document.querySelectorAll('.ornate-game-card').forEach(cardElement => {
        const score = Number.parseFloat(cardElement.querySelector('.game-score')?.textContent || '');
        const suppliedTier = Number(cardElement.dataset.filterTier || cardElement.querySelector('.game-tier-label')?.textContent?.match(/\d+/)?.[0]);
        updateOrnateGameCardScore(cardElement, score, suppliedTier);
    });
});
