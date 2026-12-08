function initializeUpcounts() {
    const counters = document.querySelectorAll('.jve_upcount[data-target]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const observer = 'IntersectionObserver' in window && !reducedMotion
        ? new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    observer.unobserve(entry.target);
                    animateUpcount(entry.target);
                }
            });
        }, { threshold: 0.1 })
        : null;

    counters.forEach((counter) => {
        const target = Number(counter.dataset.target);
        const startValue = counter.dataset.value || '';
        const start = startValue.trim() === '' ? 0 : Number(startValue);
        if (counter.dataset.target.trim() === '' || !Number.isFinite(target) || !Number.isFinite(start)) {
            console.warn('Invalid upcount values', counter);
            return;
        }
        if (observer) {
            counter.textContent = String(start);
            observer.observe(counter);
        } else {
            counter.textContent = String(target);
        }
    });
}

function animateUpcount(counter) {
    const startValue = counter.dataset.value || '';
    const start = startValue.trim() === '' ? 0 : Number(startValue);
    const target = Number(counter.dataset.target);
    const duration = 2500;
    let startedAt;

    function update(timestamp) {
        if (startedAt === undefined) {
            startedAt = timestamp;
        }
        const progress = Math.min((timestamp - startedAt) / duration, 1);
        counter.textContent = String(progress === 1 ? target : Math.round(start + (target - start) * progress));
        if (progress < 1) {
            window.requestAnimationFrame(update);
        }
    }

    window.requestAnimationFrame(update);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeUpcounts, { once: true });
} else {
    initializeUpcounts();
}

document.addEventListener('click', (event) => {
    const upcount = event.target.closest('.jve_upcount_wrap');
    if (!upcount || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
        return;
    }

    const changedCheckboxes = new Set();
    [
        ['categories', 'jv_events_filter_cat-', '#jv_events_filter_categories input[type="checkbox"], input[type="checkbox"][id^="jv_events_filter_cat-"]'],
        ['tags', 'jv_events_filter_tag-', 'input[type="checkbox"].jv_events_filter_tag_check, input[type="checkbox"][id^="jv_events_filter_tag-"]'],
    ].forEach(([field, prefix, selector]) => {
        const ids = (upcount.dataset[field] || '').split(',').map((value) => value.trim()).filter((value) => /^\d+$/.test(value));
        const selectedIds = new Set(ids.map((id) => prefix + id));
        document.querySelectorAll(selector).forEach((checkbox) => {
            if (checkbox.checked && !selectedIds.has(checkbox.id)) {
                checkbox.checked = false;
                changedCheckboxes.add(checkbox);
            }
        });

        ids.forEach((id) => {
            const checkbox = document.getElementById(prefix + id);
            if (checkbox instanceof HTMLInputElement && checkbox.type === 'checkbox' && !checkbox.checked) {
                checkbox.checked = true;
                changedCheckboxes.add(checkbox);
            }
        });
    });

    changedCheckboxes.forEach((checkbox) => {
        checkbox.dispatchEvent(new Event('change', { bubbles: true }));
    });

    if (!upcount.dataset.scrollto) {
        const filter = document.getElementById('jv_events_filter_tags');
        if (filter) {
            filter.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return;
    }
    const url = new URL(upcount.dataset.scrollto, document.baseURI);
    if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search || !url.hash) {
        return;
    }
    const target = document.getElementById(url.hash.slice(1));
    if (!target) {
        return;
    }

    const link = event.target.closest('a');
    if (link && link.href === url.href) {
        event.preventDefault();
    }
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
