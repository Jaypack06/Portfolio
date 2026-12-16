/* Shared by index.html and projects.html */
        (function () {
            var items = document.querySelectorAll('.reveal');
            if (!('IntersectionObserver' in window)) {
                items.forEach(function (el) { el.classList.add('in'); });
                return;
            }
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    var el = entry.target;
                    var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
                    el.style.transitionDelay = (idx % 4) * 100 + 'ms';   // gentle stagger
                    el.classList.add('in');
                    setTimeout(function () { el.style.transitionDelay = ''; }, 1200);
                    io.unobserve(el);
                });
            }, { threshold: 0.12 });
            items.forEach(function (el) { io.observe(el); });
        })();
    
        (function () {
            const bar = document.getElementById('taskbar');
            if (!bar) return;

            const mq = window.matchMedia('(max-width: 900px)');
            const THRESHOLD = 120;   // don't hide until scrolled this far
            const DELTA = 8;         // ignore tiny scroll jitters

            let hidden = false;
            let lastY = window.scrollY;
            let ticking = false;
            let navigating = false;  // true while a nav-link smooth scroll is running
            let navTimer;

            /* Only a CSS class toggle: the rail slides with transform and the page
               layout never changes, so scrolling can't feed back into itself. */
            function setHidden(state) {
                if (state && mq.matches) state = false;   // never hide on phones/tablets
                if (state === hidden) return;
                hidden = state;
                bar.classList.toggle('hidden', state);
            }

            function update() {
                ticking = false;
                const y = Math.max(0, window.scrollY);

                if (mq.matches || navigating) { lastY = y; return; }

                if (y <= THRESHOLD) {
                    setHidden(false);
                    lastY = y;
                    return;
                }

                const diff = y - lastY;
                if (Math.abs(diff) > DELTA) {
                    if (!bar.matches(':hover')) setHidden(diff > 0);
                    lastY = y;
                }
            }

            function endNavSoon(ms) {
                clearTimeout(navTimer);
                navTimer = setTimeout(function () {
                    navigating = false;
                    lastY = window.scrollY;
                }, ms);
            }

            window.addEventListener('scroll', function () {
                if (navigating) endNavSoon(150);          // keep lock until scrolling settles
                if (ticking) return;
                ticking = true;
                requestAnimationFrame(update);
            }, { passive: true });

            // Clicking a nav link: keep the rail visible while the page scrolls there
            bar.querySelectorAll('a[href^="#"]').forEach(function (a) {
                a.addEventListener('click', function () {
                    navigating = true;
                    setHidden(false);
                    endNavSoon(250);
                });
            });

            // Bring the rail back by moving the mouse to the left edge, or by keyboard focus
            window.addEventListener('mousemove', function (e) {
                if (hidden && e.clientX <= 24) setHidden(false);
            }, { passive: true });
            bar.addEventListener('focusin', function () { setHidden(false); });

            function onViewportChange() {
                if (mq.matches) setHidden(false);
                lastY = window.scrollY;
            }
            if (mq.addEventListener) mq.addEventListener('change', onViewportChange);
            else mq.addListener(onViewportChange);        // Safari < 14

            /* ---- highlight the link for the section currently on screen ---- */
            const links = Array.from(bar.querySelectorAll('a[href^="#"]'));
            const byTarget = new Map();
            links.forEach(function (a) {
                const target = document.querySelector(a.getAttribute('href'));
                if (target) byTarget.set(target, a);
            });

            function setActive(link) {
                links.forEach(function (a) {
                    const on = a === link;
                    a.classList.toggle('active', on);
                    if (on) a.setAttribute('aria-current', 'true');
                    else a.removeAttribute('aria-current');
                });
            }

            if ('IntersectionObserver' in window) {
                const io = new IntersectionObserver(function (entries) {
                    entries.forEach(function (entry) {
                        if (entry.isIntersecting) setActive(byTarget.get(entry.target));
                    });
                }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });   // thin band mid-screen
                byTarget.forEach(function (_, section) { io.observe(section); });
            }
        })();
    
