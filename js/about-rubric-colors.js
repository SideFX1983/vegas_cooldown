function formatAboutRubricLists() {
    document.querySelectorAll('.about-grid .game-pillar-content ul').forEach(list => {
        list.classList.add('game-benchmark-list');

        Array.from(list.children).forEach(item => {
            if (item.tagName !== 'LI') return;

            const spans = Array.from(item.children).filter(child => child.tagName === 'SPAN');
            const label = spans[0];
            const points = spans.find(span => /[+-]?\d+(?:\.\d+)?\s*points?/i.test(span.textContent));
            if (!label || !points) return;

            const descriptionText = Array.from(item.childNodes)
                .filter(node => node !== label && node !== points)
                .map(node => node.textContent)
                .join('')
                .trim()
                .replace(/\s+/g, ' ');

            const result = document.createElement('div');
            result.className = 'benchmark-result';

            label.classList.add('benchmark-label');
            points.classList.add('benchmark-points');
            result.appendChild(label);

            if (descriptionText) {
                const description = document.createElement('span');
                description.className = 'benchmark-description';
                description.textContent = descriptionText;
                result.appendChild(description);
            }

            result.appendChild(points);
            item.replaceChildren(result);
        });
    });
}

formatAboutRubricLists();

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.about-grid .game-benchmark-list').forEach(list => {
        const items = [...list.querySelectorAll(':scope > li')];
        const scoreEntries = items.map(item => {
            const scoreElement = [...item.querySelectorAll('span')]
                .find(span => /[+-]?\d+(?:\.\d+)?\s*points?/i.test(span.textContent));
            const scoreMatch = scoreElement?.textContent.match(/[+-]?\d+(?:\.\d+)?/);
            return { item, scoreElement, score: scoreMatch ? Number(scoreMatch[0]) : NaN };
        });
        const branches = Object.fromEntries(
            scoreEntries
                .filter(entry => Number.isFinite(entry.score))
                .map(entry => [entry.score, true])
        );

        scoreEntries.forEach(({ item, scoreElement, score }) => {
            if (!scoreElement || !Number.isFinite(score)) return;
            const tier = getTierFromCriterionScore(score, branches);
            item.querySelectorAll('.benchmark-label, .benchmark-points').forEach(span => {
                span.classList.remove('criterion-tier-1', 'criterion-tier-2', 'criterion-tier-3', 'criterion-tier-4', 'criterion-tier-5');
                span.classList.add(`criterion-tier-${tier}`);
            });
        });
    });
});