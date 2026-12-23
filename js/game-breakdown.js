document.addEventListener('DOMContentLoaded', () => {
    const pillars = Array.from(document.querySelectorAll('.game-pillar'));
    const expandAllButton = document.getElementById('expand-all-pillars');

    function setExpanded(pillar, expanded) {
        const toggle = pillar.querySelector('.game-pillar-toggle');
        const content = pillar.querySelector('.game-pillar-content');

        pillar.classList.toggle('is-expanded', expanded);
        toggle?.setAttribute('aria-expanded', String(expanded));
        if (content) content.hidden = !expanded;
    }

    pillars.forEach(pillar => {
        const toggle = pillar.querySelector('.game-pillar-toggle');
        if (!toggle) return;

        toggle.addEventListener('click', () => {
            setExpanded(pillar, toggle.getAttribute('aria-expanded') !== 'true');
            if (expandAllButton) {
                const allExpanded = pillars.every(item => item.classList.contains('is-expanded'));
                expandAllButton.textContent = allExpanded ? 'Collapse all' : 'Expand all';
                expandAllButton.setAttribute('aria-expanded', String(allExpanded));
            }
        });
    });

    expandAllButton?.addEventListener('click', () => {
        const shouldExpand = !pillars.every(pillar => pillar.classList.contains('is-expanded'));
        pillars.forEach(pillar => setExpanded(pillar, shouldExpand));
        expandAllButton.textContent = shouldExpand ? 'Collapse all' : 'Expand all';
        expandAllButton.setAttribute('aria-expanded', String(shouldExpand));
    });
});
