// SPA Navigation & Theme Management
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initTheme();
});

function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const tabViews = document.querySelectorAll('.tab-view');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetTab = item.getAttribute('data-tab');

            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');

            tabViews.forEach(view => {
                if (view.id === `${targetTab}-tab`) {
                    view.classList.add('active-view');
                } else {
                    view.classList.remove('active-view');
                }
            });

            // Trigger leaf map resize if map tab opened
            if (targetTab === 'location' && window.leafletMap) {
                setTimeout(() => window.leafletMap.invalidateSize(), 200);
            }
            if (targetTab === 'dashboard' && window.loadDashboardData) {
                window.loadDashboardData();
            }
            if (targetTab === 'catalog' && window.loadCatalogItems) {
                window.loadCatalogItems();
            }
            if (targetTab === 'quiz' && window.initQuiz) {
                window.initQuiz();
            }
        });
    });
}

function switchTab(tabName) {
    const navItem = document.querySelector(`.nav-item[data-tab="${tabName}"]`);
    if (navItem) navItem.click();
}

function initTheme() {
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (!themeBtn) return;

    themeBtn.addEventListener('click', () => {
        const currentTheme = document.body.getAttribute('data-theme') || 'dark';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.body.setAttribute('data-theme', newTheme);
        themeBtn.innerHTML = newTheme === 'dark' ? '🌙' : '☀️';
    });
}

// Toast notification helper
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.style.cssText = `
        position: fixed; bottom: 20px; right: 20px;
        background: #10b981; color: white; padding: 12px 24px;
        border-radius: 8px; font-weight: 600; box-shadow: 0 10px 25px rgba(0,0,0,0.3);
        z-index: 9999; animation: slideIn 0.3s ease-in-out;
    `;
    toast.innerText = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
}
