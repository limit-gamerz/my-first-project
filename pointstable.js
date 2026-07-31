/**
 * Free Fire Tournament - Live Points Table
 * ----------------------------------------------------------------------------
 * Reads placement & kill points from pointstable.html, calculates totals,
 * sorts teams by total points (highest first) and re-numbers the ranks.
 *
 * Scores are edited directly in pointstable.html.
 */
(function () {
    "use strict";

    /* ------------------------------------------------------------------ *
     * 1. Configuration
     * ------------------------------------------------------------------ */

    const CONFIG = Object.freeze({
        bodyId: "standingsBody",
        rowSelector: "tbody tr",
        teamSelector: ".js-team",
        placementSelector: ".js-placement",
        killSelector: ".js-kill",
        totalSelector: ".js-total",
        rankSelector: ".js-rank",
    });

    /* ------------------------------------------------------------------ *
     * 2. Helpers
     * ------------------------------------------------------------------ */

    function toPositiveInt(value) {
        const parsed = parseInt(value, 10);
        return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    }

    function getRowTotal(row) {
        const placement = toPositiveInt(
            row.querySelector(CONFIG.placementSelector).textContent
        );
        const kills = toPositiveInt(
            row.querySelector(CONFIG.killSelector).textContent
        );
        return placement + kills;
    }

    /* ------------------------------------------------------------------ *
     * 3. Rendering
     * ------------------------------------------------------------------ */

    function calculateTotals() {
        document.querySelectorAll(CONFIG.rowSelector).forEach((row) => {
            const totalCell = row.querySelector(CONFIG.totalSelector);
            if (totalCell) totalCell.textContent = getRowTotal(row);
        });
    }

    function sortByTotal() {
        const tbody = document.getElementById(CONFIG.bodyId);
        if (!tbody) return;

        const rows = Array.from(tbody.querySelectorAll("tr"));
        rows.sort((a, b) => getRowTotal(b) - getRowTotal(a));
        rows.forEach((row) => tbody.appendChild(row));
    }

    function updateRanks() {
        document.querySelectorAll(CONFIG.rowSelector).forEach((row, index) => {
            const rankCell = row.querySelector(CONFIG.rankSelector);
            if (rankCell) rankCell.textContent = index + 1;
        });
    }

    function renderStandings() {
        calculateTotals();
        sortByTotal();
        updateRanks();
    }

    /* ------------------------------------------------------------------ *
     * 4. Bootstrap
     * ------------------------------------------------------------------ */

    function init() {
        if (!document.getElementById(CONFIG.bodyId)) return;
        renderStandings();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
