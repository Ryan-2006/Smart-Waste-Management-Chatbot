// User Eco Dashboard & Statistics Interface
document.addEventListener('DOMContentLoaded', () => {
    loadDashboardData();
    window.loadDashboardData = loadDashboardData;
});

async function loadDashboardData() {
    const totalScansEl = document.getElementById('stat-total-scans');
    const itemsRecycledEl = document.getElementById('stat-items-recycled');
    const co2SavedEl = document.getElementById('stat-co2-saved');
    const streakEl = document.getElementById('stat-streak');
    const historyTableBody = document.getElementById('history-table-body');
    const categoryBarsContainer = document.getElementById('category-bars-container');

    if (!totalScansEl) return;

    try {
        const response = await fetch('/api/dashboard');
        const data = await response.json();

        const stats = data.stats;
        animateNumber(totalScansEl, stats.total_scans || 0);
        animateNumber(itemsRecycledEl, stats.items_recycled || 0);
        
        const co2Val = (stats.co2_saved_kg || 0).toFixed(2);
        co2SavedEl.innerText = `${co2Val} kg`;
        
        streakEl.innerText = `${stats.streak_days || 1} Days 🔥`;

        // Render Recent History Table
        if (historyTableBody) {
            if (!data.recent_scans || data.recent_scans.length === 0) {
                historyTableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#94a3b8;">No scans recorded yet. Try scanning an item!</td></tr>`;
            } else {
                historyTableBody.innerHTML = data.recent_scans.map(scan => `
                    <tr>
                        <td style="font-weight: 600;">${scan.item_name}</td>
                        <td><span style="background: rgba(255,255,255,0.1); padding: 4px 10px; border-radius: 12px; font-size: 0.85rem;">${scan.category}</span></td>
                        <td>${(scan.confidence * 100).toFixed(1)}%</td>
                        <td>${scan.is_recyclable ? '♻️ Recyclable' : (scan.is_hazardous ? '⚠️ Hazardous' : '🌱 Compost')}</td>
                        <td style="color: #34d399; font-weight: 600;">+${scan.co2_saved} kg</td>
                    </tr>
                `).join('');
            }
        }

        // Render Category Breakdown Bars
        if (categoryBarsContainer) {
            const counts = data.category_counts || {};
            const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
            
            const catColors = {
                "Recyclable Waste": "#0288d1",
                "Organic Waste": "#2e7d32",
                "Hazardous Waste": "#ef4444",
                "Electronic Waste": "#a855f7"
            };

            categoryBarsContainer.innerHTML = Object.entries(counts).map(([cat, count]) => {
                const pct = ((count / total) * 100).toFixed(0);
                const color = catColors[cat] || '#10b981';
                return `
                    <div style="margin-bottom: 1rem;">
                        <div style="display: flex; justify-content: space-between; font-size: 0.9rem; margin-bottom: 4px;">
                            <span>${cat}</span>
                            <span style="color: ${color}; font-weight: bold;">${count} items (${pct}%)</span>
                        </div>
                        <div style="background: rgba(255,255,255,0.1); height: 10px; border-radius: 5px; overflow: hidden;">
                            <div style="width: ${pct}%; background: ${color}; height: 100%; transition: width 0.8s ease;"></div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        updateEcoBadges(stats);
    } catch (err) {
        console.error("Error loading dashboard data:", err);
    }
}

function animateNumber(element, target) {
    let current = 0;
    const step = Math.ceil(target / 20) || 1;
    const timer = setInterval(() => {
        current += step;
        if (current >= target) {
            element.innerText = target;
            clearInterval(timer);
        } else {
            element.innerText = current;
        }
    }, 30);
}

function updateEcoBadges(stats) {
    const badgesContainer = document.getElementById('eco-badges-container');
    if (!badgesContainer) return;

    const totalScans = stats.total_scans || 0;
    const co2Saved = stats.co2_saved_kg || 0;

    const badges = [
        { name: "Waste Explorer", desc: "Scanned first item", unlocked: totalScans >= 1, icon: "🌱" },
        { name: "Recycling Champion", desc: "10+ items segregated", unlocked: totalScans >= 10, icon: "♻️" },
        { name: "Planet Protector", desc: "Saved 5kg+ CO₂ emissions", unlocked: co2Saved >= 5.0, icon: "🌍" },
        { name: "Eco Legend", desc: "Maintained 7 day streak", unlocked: stats.streak_days >= 7, icon: "👑" }
    ];

    badgesContainer.innerHTML = badges.map(b => `
        <div style="background: ${b.unlocked ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255,255,255,0.04)'}; border: 1px solid ${b.unlocked ? '#10b981' : 'var(--border-color)'}; border-radius: 12px; padding: 1rem; text-align: center; opacity: ${b.unlocked ? '1' : '0.5'};">
            <div style="font-size: 2.2rem; margin-bottom: 6px;">${b.icon}</div>
            <h4 style="font-size: 0.95rem; font-family: var(--font-heading);">${b.name}</h4>
            <p style="font-size: 0.8rem; color: #94a3b8; margin-top: 4px;">${b.desc}</p>
            <span style="font-size: 0.75rem; font-weight: bold; color: ${b.unlocked ? '#34d399' : '#64748b'}; display: block; margin-top: 6px;">
                ${b.unlocked ? 'UNLOCKED ✨' : 'LOCKED 🔒'}
            </span>
        </div>
    `).join('');
}
