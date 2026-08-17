// Waste Catalog Encyclopedia Module
document.addEventListener('DOMContentLoaded', () => {
    initCatalog();
});

function initCatalog() {
    const catalogGrid = document.getElementById('catalog-grid');
    const searchInput = document.getElementById('catalog-search');
    const categoryFilter = document.getElementById('catalog-filter');

    if (!catalogGrid) return;

    loadCatalogItems();

    if (searchInput) {
        searchInput.addEventListener('input', () => loadCatalogItems());
    }

    if (categoryFilter) {
        categoryFilter.addEventListener('change', () => loadCatalogItems());
    }
}

async function loadCatalogItems() {
    const catalogGrid = document.getElementById('catalog-grid');
    const searchInput = document.getElementById('catalog-search');
    const categoryFilter = document.getElementById('catalog-filter');

    const search = searchInput ? searchInput.value.trim() : '';
    const category = categoryFilter ? categoryFilter.value : 'all';

    const url = `/api/catalog?search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}`;

    try {
        const response = await fetch(url);
        const items = await response.json();

        if (items.length === 0) {
            catalogGrid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: #94a3b8; padding: 2rem;">No items found matching your search criteria.</div>`;
            return;
        }

        catalogGrid.innerHTML = items.map(item => {
            const isRecyclable = item.is_recyclable;
            const isHazardous = item.is_hazardous;
            const badgeBg = isHazardous ? '#ef4444' : (isRecyclable ? '#0288d1' : '#2e7d32');
            const badgeLabel = isRecyclable ? '♻️ Recyclable' : (isHazardous ? '⚠️ Hazardous' : '🌱 Organic');

            return `
                <div class="glass-panel" style="padding: 1.5rem; display: flex; flex-direction: column; justify-content: space-between;">
                    <div>
                        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.8rem;">
                            <h3 style="font-family: var(--font-heading); font-size: 1.15rem;">${item.item_name}</h3>
                            <span style="background: ${badgeBg}; color: white; padding: 2px 8px; border-radius: 12px; font-size: 0.75rem; font-weight: bold; white-space: nowrap;">
                                ${badgeLabel}
                            </span>
                        </div>
                        
                        <div style="font-size: 0.85rem; color: #94a3b8; margin-bottom: 0.5rem;">
                            Subcategory: <strong style="color: #f8fafc;">${item.subcategory}</strong> | Recommended Bin: <strong style="color: #34d399;">${item.bin_color}</strong>
                        </div>

                        <p style="font-size: 0.88rem; color: #cbd5e1; line-height: 1.5; margin-bottom: 0.8rem;">
                            ${item.disposal_instructions}
                        </p>
                    </div>

                    <div style="background: rgba(16, 185, 129, 0.1); padding: 8px 12px; border-radius: 8px; border-left: 3px solid #10b981; font-size: 0.82rem;">
                        💡 <strong>Eco Tip:</strong> ${item.eco_tip}
                    </div>
                </div>
            `;
        }).join('');
    } catch (err) {
        console.error("Error loading catalog:", err);
    }
}
