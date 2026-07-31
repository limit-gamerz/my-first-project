/**
 * Free Fire Tournament - Main Application Logic
 * ----------------------------------------------------------------------------
 * Responsible for:
 *   - Loading screen lifecycle
 *   - Mobile navigation
 *   - Scrollspy (active nav link highlighting)
 *   - Tournament countdown + live clock
 *   - Registration form validation + feedback
 *   - Back-to-top button
 *   - Background music toggle
 *   - Toast notifications
 *
 * Dependencies: none. Runs entirely client-side.
 */
(function () {
    "use strict";

    /* ------------------------------------------------------------------ *
     * 1. Application Configuration
     * ------------------------------------------------------------------ */

    const CONFIG = Object.freeze({
        tournamentDate: "2026-08-15T20:00:00",

        loader: {
            el: "loader",
            hideAfterMs: 2000,
        },

        nav: {
            toggle: "navToggle",
            menu: "navMenu",
            openClass: "navbar__menu--open",
            activeToggleClass: "navbar__toggle--active",
            linkSelector: ".navbar__link",
            sectionSelector: "section[id]",
            scrollOffset: 120,
        },

        form: {
            el: "registrationForm",
            inputSelector: "input",
            invalidClass: "invalid",
            successMessage: "Registration submitted successfully.",
            errorMessage: "Please fill all required fields correctly.",
        },

        countdown: {
            el: "timer",
            startedMessage: "🔥 Tournament Started!",
        },

        clock: {
            el: "liveClock",
        },

        backToTop: {
            el: "topBtn",
            showAfterScrollY: 400,
        },

        music: {
            audio: "bgMusic",
            button: "musicBtn",
            playLabel: "🎵 Music",
            stopLabel: "🔇 Stop Music",
        },

        toast: {
            containerId: "toastContainer",
            durationMs: 4000,
        },
    });

    /* ------------------------------------------------------------------ *
     * 2. DOM Helpers
     * ------------------------------------------------------------------ */

    function byId(id) {
        return document.getElementById(id);
    }

    function pad(value) {
        return String(value).padStart(2, "0");
    }

    function debounce(fn, delay) {
        let timerId = null;
        return function (...args) {
            window.clearTimeout(timerId);
            timerId = window.setTimeout(() => fn.apply(this, args), delay);
        };
    }

    /* ------------------------------------------------------------------ *
     * 3. Toast Notifications
     * ------------------------------------------------------------------ */

    const toast = (() => {
        let container = null;

        function ensureContainer() {
            if (container) return container;

            container = document.createElement("div");
            container.id = CONFIG.toast.containerId;
            container.className = "toast-container";
            container.setAttribute("aria-live", "polite");
            document.body.appendChild(container);
            return container;
        }

        function show(message, type) {
            const root = ensureContainer();

            const item = document.createElement("div");
            item.className = `toast toast--${type || "info"}`;
            item.setAttribute("role", "status");
            item.textContent = message;

            root.appendChild(item);
            window.setTimeout(() => item.classList.add("toast--visible"), 10);
            window.setTimeout(() => remove(item), CONFIG.toast.durationMs);
        }

        function remove(item) {
            item.classList.remove("toast--visible");
            window.setTimeout(() => item.remove(), 300);
        }

        return {
            success: (message) => show(message, "success"),
            error: (message) => show(message, "error"),
        };
    })();

    /* ------------------------------------------------------------------ *
     * 4. Loading Screen
     * ------------------------------------------------------------------ */

    function initLoader() {
        window.addEventListener("load", () => {
            window.setTimeout(() => {
                const loader = byId(CONFIG.loader.el);
                if (loader) loader.style.display = "none";
            }, CONFIG.loader.hideAfterMs);
        });
    }

    /* ------------------------------------------------------------------ *
     * 5. Mobile Navigation
     * ------------------------------------------------------------------ */

    function initMobileNav() {
        const toggle = byId(CONFIG.nav.toggle);
        const menu = byId(CONFIG.nav.menu);

        if (!toggle || !menu) return;

        function closeMenu() {
            menu.classList.remove(CONFIG.nav.openClass);
            toggle.classList.remove(CONFIG.nav.activeToggleClass);
            toggle.setAttribute("aria-expanded", "false");
        }

        toggle.addEventListener("click", () => {
            const isOpen = menu.classList.toggle(CONFIG.nav.openClass);
            toggle.classList.toggle(CONFIG.nav.activeToggleClass, isOpen);
            toggle.setAttribute("aria-expanded", String(isOpen));
        });

        menu.querySelectorAll(CONFIG.nav.linkSelector).forEach((link) => {
            link.addEventListener("click", closeMenu);
        });
    }

    /* ------------------------------------------------------------------ *
     * 6. Scrollspy - Highlights the active section in the navbar
     * ------------------------------------------------------------------ */

    function initScrollspy() {
        const sections = document.querySelectorAll(CONFIG.nav.sectionSelector);
        const links = document.querySelectorAll(CONFIG.nav.linkSelector);

        if (!sections.length || !links.length) return;

        const updateActiveLink = debounce(() => {
            let currentId = "";

            sections.forEach((section) => {
                if (window.scrollY >= section.offsetTop - CONFIG.nav.scrollOffset) {
                    currentId = section.id;
                }
            });

            links.forEach((link) => {
                const isActive = link.getAttribute("href") === `#${currentId}`;
                link.classList.toggle("active", isActive);
            });
        }, 50);

        window.addEventListener("scroll", updateActiveLink, { passive: true });
        updateActiveLink();
    }

    /* ------------------------------------------------------------------ *
     * 7. Countdown Timer
     * ------------------------------------------------------------------ */

    function initCountdown() {
        const timer = byId(CONFIG.countdown.el);
        if (!timer) return;

        const targetTime = new Date(CONFIG.tournamentDate).getTime();
        if (Number.isNaN(targetTime)) return;

        function tick() {
            const remaining = targetTime - Date.now();

            if (remaining <= 0) {
                timer.textContent = CONFIG.countdown.startedMessage;
                window.clearInterval(intervalId);
                return;
            }

            const days = Math.floor(remaining / 86_400_000);
            const hours = Math.floor((remaining % 86_400_000) / 3_600_000);
            const minutes = Math.floor((remaining % 3_600_000) / 60_000);
            const seconds = Math.floor((remaining % 60_000) / 1000);

            timer.textContent =
                `${pad(days)} Days ${pad(hours)} Hours ` +
                `${pad(minutes)} Minutes ${pad(seconds)} Seconds`;
        }

        tick();
        const intervalId = window.setInterval(tick, 1000);
    }

    /* ------------------------------------------------------------------ *
     * 8. Live Clock
     * ------------------------------------------------------------------ */

    function initClock() {
        const clock = byId(CONFIG.clock.el);
        if (!clock) return;

        function update() {
            const now = new Date();
            clock.textContent =
                `${now.toLocaleDateString()} • ${now.toLocaleTimeString()}`;
        }

        update();
        window.setInterval(update, 1000);
    }

    /* ------------------------------------------------------------------ *
     * 9. Registration Form
     * ------------------------------------------------------------------ */

    function initForm() {
        const form = byId(CONFIG.form.el);
        if (!form) return;

        function setFieldState(field, isInvalid) {
            field.classList.toggle(CONFIG.form.invalidClass, isInvalid);
            field.setAttribute("aria-invalid", String(isInvalid));
        }

        function validateField(field) {
            const isValid = field.checkValidity();
            setFieldState(field, !isValid);
            return isValid;
        }

        form.addEventListener(
            "input",
            (event) => {
                if (event.target.matches(CONFIG.form.inputSelector)) {
                    setFieldState(event.target, !event.target.checkValidity());
                }
            },
            true
        );

        form.addEventListener("submit", (event) => {
            event.preventDefault();

            const fields = Array.from(
                form.querySelectorAll(CONFIG.form.inputSelector)
            );
            const allValid = fields.every(validateField);

            if (!allValid) {
                toast.error(CONFIG.form.errorMessage);
                return;
            }

            const data = fields.reduce((acc, field) => {
                acc[field.name] = field.value.trim();
                return acc;
            }, {});

            console.info("Registration data:", data);
            toast.success(CONFIG.form.successMessage);
            form.reset();
        });
    }

    /* ------------------------------------------------------------------ *
     * 10. Back To Top Button
     * ------------------------------------------------------------------ */

    function initBackToTop() {
        const button = byId(CONFIG.backToTop.el);
        if (!button) return;

        const updateVisibility = debounce(() => {
            const shouldShow = window.scrollY > CONFIG.backToTop.showAfterScrollY;
            button.style.display = shouldShow ? "block" : "none";
        }, 50);

        window.addEventListener("scroll", updateVisibility, { passive: true });

        button.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    /* ------------------------------------------------------------------ *
     * 11. Background Music
     * ------------------------------------------------------------------ */

    function initMusic() {
        const audio = byId(CONFIG.music.audio);
        const button = byId(CONFIG.music.button);

        if (!audio || !button) return;

        button.addEventListener("click", () => {
            if (audio.paused) {
                audio.play().then(
                    () => {
                        button.textContent = CONFIG.music.stopLabel;
                    },
                    () => {
                        toast.error("Could not play audio.");
                    }
                );
            } else {
                audio.pause();
                button.textContent = CONFIG.music.playLabel;
            }
        });
    }

    /* ------------------------------------------------------------------ *
     * 12. Application Bootstrap
     * ------------------------------------------------------------------ */

    function init() {
        initLoader();
        initMobileNav();
        initScrollspy();
        initCountdown();
        initClock();
        initForm();
        initBackToTop();
        initMusic();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
