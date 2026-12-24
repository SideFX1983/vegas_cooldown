document.addEventListener('DOMContentLoaded', () => {
    const filterBlock = document.querySelector('.filter-block');
    if (!filterBlock) return;

    const trigger = filterBlock.querySelector('.filter-block__trigger');
    const panel = filterBlock.querySelector('.filter-block__panel');
    const yearStart = filterBlock.querySelector('[data-filter-year="start"]');
    const yearEnd = filterBlock.querySelector('[data-filter-year="end"]');
    const startBubble = filterBlock.querySelector('[data-filter-bubble="start"]');
    const endBubble = filterBlock.querySelector('[data-filter-bubble="end"]');
    const toggleInput = filterBlock.querySelector('.filter-toggle__input');
    const genreSelect = filterBlock.querySelector('#genre-filter');
    const publisherSelect = filterBlock.querySelector('#publisher-filter');
    const minYear = Number(yearStart?.min || 1990);
    const maxYear = Number(yearStart?.max || 2023);
    const range = maxYear - minYear;

    const state = {
        startYear: Number(yearStart?.value || minYear),
        endYear: Number(yearEnd?.value || maxYear),
        genres: new Set(),
        publishers: new Set(),
        sortMode: toggleInput?.checked ? 'worst' : 'best'
    };

    function populateFilterSelect(select, label, values) {
        if (!select) return;

        select.innerHTML = '';
        const allOption = document.createElement('option');
        allOption.value = 'all';
        allOption.textContent = `All ${label}`;
        select.appendChild(allOption);

        const sortedValues = [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
        sortedValues.forEach(value => {
            const option = document.createElement('option');
            option.value = value;
            option.textContent = value;
            select.appendChild(option);
        });

        select.value = 'all';
    }

    function populateFilterOptions() {
        const allGenres = (globalGameData?.cards || []).map(card => card.genre).filter(Boolean);
        const allPublishers = (globalGameData?.cards || []).map(card => card.publisher).filter(Boolean);

        populateFilterSelect(genreSelect, 'genres', allGenres);
        populateFilterSelect(publisherSelect, 'publishers', allPublishers);
    }

    const genreAliases = {
        fps: ['first-person shooter', 'first person shooter'],
        'first-person shooter': ['fps', 'first person shooter'],
        'first person shooter': ['fps', 'first-person shooter'],
        rts: ['real-time strategy', 'real time strategy'],
        'real-time strategy': ['rts', 'real time strategy'],
        'real time strategy': ['rts', 'real-time strategy'],
        'soul-like': ['souls-like'],
        'souls-like': ['soul-like']
    };

    function getPercent(value) {
        return `${((Number(value) - minYear) / range) * 100}%`;
    }

    function updateSlider() {
        if (!yearStart || !yearEnd) return;

        let startValue = Number(yearStart.value);
        let endValue = Number(yearEnd.value);

        if (startValue > endValue) {
            if (document.activeElement === yearStart) {
                startValue = endValue;
                yearStart.value = String(startValue);
            } else {
                endValue = startValue;
                yearEnd.value = String(endValue);
            }
        }

        state.startYear = startValue;
        state.endYear = endValue;
        filterBlock.style.setProperty('--slider-start', getPercent(startValue));
        filterBlock.style.setProperty('--slider-end', getPercent(endValue));

        if (startBubble) {
            startBubble.textContent = startValue;
            startBubble.style.left = getPercent(startValue);
        }

        if (endBubble) {
            endBubble.textContent = endValue;
            endBubble.style.left = getPercent(endValue);
        }
    }

    function showBubble(bubble) {
        bubble?.classList.add('is-visible');
    }

    function hideBubble(bubble) {
        bubble?.classList.remove('is-visible');
    }

    function bindYearInput(input, bubble) {
        if (!input) return;

        input.addEventListener('input', () => {
            updateSlider();
            showBubble(bubble);
            applyFilters();
        });
        input.addEventListener('pointerdown', () => showBubble(bubble));
        input.addEventListener('pointerup', () => hideBubble(bubble));
        input.addEventListener('pointercancel', () => hideBubble(bubble));
        input.addEventListener('focus', () => showBubble(bubble));
        input.addEventListener('blur', () => hideBubble(bubble));
        input.addEventListener('change', () => hideBubble(bubble));
    }

    function normalizeFilterValue(value) {
        return String(value || '')
            .trim()
            .toLowerCase()
            .replace(/[’]/g, "'")
            .replace(/\s+/g, ' ');
    }

    function getGenreValues(value) {
        const normalized = normalizeFilterValue(value);
        return new Set([normalized, ...(genreAliases[normalized] || [])]);
    }

    function cardMatchesGenre(cardGenre, selectedGenre) {
        const genreValues = getGenreValues(cardGenre);
        const selectedValues = getGenreValues(selectedGenre);

        if (selectedValues.has('rpg')) {
            return [...genreValues].some(genre => genre.includes('rpg') || genre.includes('role-playing'));
        }

        return [...selectedValues].some(selected => (
            [...genreValues].some(genre => genre === selected || genre.includes(selected))
        ));
    }

    function updateNoResultsMessage(hasVisibleCards) {
        const stack = document.getElementById('carousels-stack');
        if (!stack) return;

        if (stack.querySelector('.carousel-load-error')) {
            stack.querySelector('.filter-no-results')?.remove();
            return;
        }

        let message = stack.querySelector('.filter-no-results');
        if (!message) {
            message = document.createElement('section');
            message.className = 'filter-no-results';
            message.setAttribute('role', 'status');
            message.textContent = 'No games match the selected filters.';
            stack.appendChild(message);
        }

        message.hidden = hasVisibleCards;
    }

    function hasActiveFilters(selectedGenres, selectedPublishers) {
        return selectedGenres.length > 0
            || selectedPublishers.length > 0
            || state.startYear !== minYear
            || state.endYear !== maxYear;
    }

    function getFilterResultsSection(stack) {
        let section = stack.querySelector('.filter-results-section');
        if (section) return section;

        section = document.createElement('section');
        section.className = 'carousel-section filter-results-section is-filter-hidden';
        section.dataset.carouselType = 'filter-results';

        const title = document.createElement('h2');
        title.className = 'carousel-title';

        const carousel = document.createElement('div');
        carousel.className = 'game-card-carousel';

        section.append(title, carousel);
        stack.insertBefore(section, stack.firstChild);
        initializeCarouselScroll(carousel);

        return section;
    }

    function updateCarouselSections(showFilterResults) {
        const stack = document.getElementById('carousels-stack');
        if (!stack) return;

        stack.querySelectorAll('.carousel-section:not(.filter-results-section)')
            .forEach(section => section.classList.toggle('is-filter-hidden', showFilterResults));
        stack.querySelector('.filter-results-section')
            ?.classList.toggle('is-filter-hidden', !showFilterResults);
    }

    function cardMatchesPublisher(cardPublisher, selectedPublisher) {
        return normalizeFilterValue(cardPublisher).includes(normalizeFilterValue(selectedPublisher));
    }

    function applyFilters() {
        const selectedGenres = [...state.genres];
        const selectedPublishers = [...state.publishers];
        const showFilterResults = hasActiveFilters(selectedGenres, selectedPublishers);
        const stack = document.getElementById('carousels-stack');
        const resultsSection = showFilterResults && stack
            ? getFilterResultsSection(stack)
            : stack?.querySelector('.filter-results-section');

        updateCarouselSections(showFilterResults);

        if (showFilterResults && resultsSection) {
            const matchingCards = (globalGameData?.cards || [])
                .filter(card => {
                    const year = Number(card.releaseYear || 0);
                    const matchesYear = year >= state.startYear && year <= state.endYear;
                    const matchesGenre = selectedGenres.length === 0
                        || selectedGenres.some(genre => cardMatchesGenre(card.genre, genre));
                    const matchesPublisher = selectedPublishers.length === 0
                        || selectedPublishers.some(publisher => cardMatchesPublisher(card.publisher, publisher));

                    return matchesYear && matchesGenre && matchesPublisher;
                })
                .map(cloneCardData)
                .sort((firstCard, secondCard) => {
                    const sortDirection = state.sortMode === 'worst' ? 1 : -1;
                    return (getComputedTotalScoreFromCardData(firstCard) - getComputedTotalScoreFromCardData(secondCard)) * sortDirection;
                });

            const resultTitle = resultsSection.querySelector('.carousel-title');
            const resultCarousel = resultsSection.querySelector('.game-card-carousel');
            if (resultTitle) resultTitle.textContent = `Filtered Games (${matchingCards.length})`;
            if (resultCarousel) {
                populateCarouselFromCardData(resultCarousel, matchingCards);
                resultCarousel.dispatchEvent(new Event('scroll'));
            }
        }

        document.querySelectorAll('.game-card-carousel').forEach(carousel => {
            const cards = [...carousel.querySelectorAll('.ornate-game-card')];
            const section = carousel.closest('.carousel-section');
            const isFilterResults = section?.classList.contains('filter-results-section');
            let sortDirection = section?.dataset.carouselDefault === 'all-time-worst' ? 1 : -1;
            if (isFilterResults) {
                sortDirection = state.sortMode === 'worst' ? 1 : -1;
            }

            cards
                .sort((firstCard, secondCard) => {
                    const firstScore = Number(firstCard.dataset.filterScore || 0);
                    const secondScore = Number(secondCard.dataset.filterScore || 0);
                    return (firstScore - secondScore) * sortDirection;
                })
                .forEach(card => carousel.appendChild(card));

            cards.forEach(card => {
                const year = Number(card.dataset.filterYear || 0);
                const matchesYear = year >= state.startYear && year <= state.endYear;
                const matchesGenre = selectedGenres.length === 0
                    || selectedGenres.some(genre => cardMatchesGenre(card.dataset.filterGenre, genre));
                const matchesPublisher = selectedPublishers.length === 0
                    || selectedPublishers.some(publisher => cardMatchesPublisher(card.dataset.filterPublisher, publisher));

                card.classList.toggle('is-filter-hidden', !(matchesYear && matchesGenre && matchesPublisher));
            });

            const hasVisibleCards = cards.some(card => !card.classList.contains('is-filter-hidden'));
            carousel.closest('.carousel-section')?.classList.toggle('is-filter-empty', !hasVisibleCards);
        });

        const hasAnyVisibleCards = [...document.querySelectorAll('.carousel-section')].some(section => {
            if (section.classList.contains('is-filter-hidden') || section.classList.contains('is-filter-empty')) return false;
            return [...section.querySelectorAll('.ornate-game-card')].some(card => !card.classList.contains('is-filter-hidden'));
        });

        updateNoResultsMessage(hasAnyVisibleCards);
    }

    trigger?.addEventListener('click', () => {
        const isExpanded = filterBlock.classList.toggle('is-expanded');
        panel?.classList.toggle('is-expanded', isExpanded);
        if (panel) {
            panel.style.setProperty('height', isExpanded ? `${panel.scrollHeight}px` : '0px', 'important');
        }
        trigger.setAttribute('aria-expanded', String(isExpanded));
    });

    genreSelect?.addEventListener('change', () => {
        state.genres.clear();
        const value = genreSelect.value;
        if (value && value !== 'all') {
            state.genres.add(value);
        }
        applyFilters();
    });

    publisherSelect?.addEventListener('change', () => {
        state.publishers.clear();
        const value = publisherSelect.value;
        if (value && value !== 'all') {
            state.publishers.add(value);
        }
        applyFilters();
    });

    toggleInput?.addEventListener('change', () => {
        state.sortMode = toggleInput.checked ? 'worst' : 'best';
        applyFilters();
    });

    bindYearInput(yearStart, startBubble);
    bindYearInput(yearEnd, endBubble);
    updateSlider();
    populateFilterOptions();
    document.addEventListener('gamesCarouselReady', () => {
        populateFilterOptions();
        applyFilters();
    });
    document.addEventListener('gamesCarouselError', () => updateNoResultsMessage(true));

    filterBlock.filterState = state;
});
