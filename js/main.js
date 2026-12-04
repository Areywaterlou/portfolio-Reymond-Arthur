// ===================================================
// IMAGES DE SECOURS (remplace les onerror inline, incompatibles avec la CSP)
// ===================================================
function applyImageFallback(img) {
    const fb = img.dataset.fallback;
    if (!fb || img.dataset.fallbackDone) return;
    img.dataset.fallbackDone = '1';
    img.src = fb;
}
document.addEventListener('error', e => {
    if (e.target && e.target.tagName === 'IMG') applyImageFallback(e.target);
}, true);
document.querySelectorAll('img[data-fallback]').forEach(img => {
    if (img.complete && img.naturalWidth === 0) applyImageFallback(img);
});

// ===================================================
        // FOOTER : année dynamique, retour en haut
        // ===================================================
        document.getElementById('footer-year').textContent = new Date().getFullYear();

        const backToTop = document.getElementById('backToTop');
        window.addEventListener('scroll', () => {
            backToTop.classList.toggle('is-visible', window.scrollY > 600);
        });
        backToTop.addEventListener('click', () => {
            document.getElementById('accueil').scrollIntoView({ behavior: 'smooth' });
        });

        // ===================================================
        // MODALES PROJETS
        // ===================================================
        let lastFocused = null;

        function openModal(id) {
            const modal = document.getElementById(id);
            if (!modal) return;
            lastFocused = document.activeElement;
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
            requestAnimationFrame(() => requestAnimationFrame(() => modal.classList.add('modal--open')));
            modal.querySelector('.close').focus();
        }

        function closeModal(id) {
            const modal = document.getElementById(id);
            if (!modal || !modal.classList.contains('modal--open')) return;
            modal.classList.remove('modal--open');
            let done = false;
            const finish = () => {
                if (done) return;
                done = true;
                modal.style.display = 'none';
                document.body.style.overflow = 'auto';
                if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
            };
            modal.addEventListener('transitionend', finish, { once: true });
            setTimeout(finish, 450); // sécurité si transitionend ne se déclenche pas (mouvement réduit)
        }

        // Piège de focus : Tab/Maj+Tab restent dans la modale ouverte
        document.addEventListener('keydown', e => {
            if (e.key !== 'Tab') return;
            const modal = document.querySelector('.modal.modal--open');
            if (!modal) return;
            const focusables = modal.querySelectorAll('a[href], button:not([disabled])');
            if (!focusables.length) return;
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        });

        document.querySelectorAll('[data-modal]').forEach(card => {
            card.setAttribute('role', 'button');
            card.addEventListener('click', () => openModal(card.dataset.modal));
            card.addEventListener('keydown', e => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openModal(card.dataset.modal);
                }
            });
        });

        document.querySelectorAll('[data-close]').forEach(btn => {
            btn.addEventListener('click', () => closeModal(btn.closest('.modal').id));
        });

        window.addEventListener('click', e => {
            if (e.target.classList.contains('modal')) closeModal(e.target.id);
        });

        window.addEventListener('keydown', e => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal').forEach(m => {
                    if (m.classList.contains('modal--open')) closeModal(m.id);
                });
            }
        });

        // ===================================================
        // FILTRES PROJETS (instantané, sans dépendance à transitionend)
        // ===================================================
        const tabBtns = document.querySelectorAll('.tab-btn');
        const cards   = document.querySelectorAll('.project-card');

        function applyFilter(filter) {
            tabBtns.forEach(b => {
                const active = b.dataset.filter === filter;
                b.classList.toggle('active', active);
                b.setAttribute('aria-selected', String(active));
            });

            let visibleIndex = 0;
            cards.forEach(card => {
                const domains = (card.dataset.domain || '').split(' ');
                const match = filter === 'all' || domains.includes(filter);

                if (match) {
                    card.hidden = false;
                    card.style.setProperty('--stagger', `${visibleIndex * 45}ms`);
                    card.classList.remove('card-pop');
                    void card.offsetWidth; // force le reflow pour rejouer l'animation
                    card.classList.add('card-pop');
                    visibleIndex++;
                } else {
                    card.hidden = true;
                }
            });
        }

        tabBtns.forEach(btn => btn.addEventListener('click', () => applyFilter(btn.dataset.filter)));

        // ===================================================
        // CHIPS DE COMPÉTENCE -> FILTRE + SURBRILLANCE PROJETS
        // ===================================================
        document.querySelectorAll('.skill-list-complex .item').forEach(chip => {
            chip.addEventListener('click', () => {
                const tech = chip.dataset.tech.toLowerCase();
                applyFilter('all');

                const matches = [];
                cards.forEach(card => {
                    const tags = [...card.querySelectorAll('.project-tags span')].map(s => s.textContent.toLowerCase());
                    const isMatch = tags.some(t => t.includes(tech) || tech.includes(t));
                    card.classList.toggle('tech-highlight', isMatch);
                    if (isMatch) matches.push(card);
                });

                if (matches.length) {
                    document.getElementById('projets').scrollIntoView({ behavior: 'smooth', block: 'start' });
                    setTimeout(() => matches[0].scrollIntoView({ behavior: 'smooth', block: 'center' }), 350);
                }

                setTimeout(() => cards.forEach(c => c.classList.remove('tech-highlight')), 2600);
            });
        });

        // ===================================================
        // SCROLL REVEAL (apparition progressive au défilement)
        // ===================================================
        const revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const delay = parseInt(el.dataset.delay || 0);
                    setTimeout(() => el.classList.add('revealed'), delay);
                    revealObserver.unobserve(el);
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('.reveal').forEach((el, i) => {
            if (el.closest('.projects-grid')) el.dataset.delay = (i % 4) * 70;
            revealObserver.observe(el);
        });

        // ===================================================
        // NAVIGATION ACTIVE AU DÉFILEMENT (One-Page)
        // ===================================================
        const navSections = document.querySelectorAll('main > section, header#accueil');
        const navLinks = document.querySelectorAll('.nav-links a');

        const navObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    navLinks.forEach(link => link.classList.remove('active'));
                    const active = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
                    if (active) active.classList.add('active');
                }
            });
        }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

        navSections.forEach(s => navObserver.observe(s));
