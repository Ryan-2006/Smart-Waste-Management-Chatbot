// Leaflet Interactive Map & Collection Point Finder
document.addEventListener('DOMContentLoaded', () => {
    initLeafletMap();
});

let leafletMap = null;
let currentMarkers = [];
let userLocation = { lat: 37.7749, lon: -122.4194 };

function initLeafletMap() {
    const mapDiv = document.getElementById('map-container');
    if (!mapDiv) return;

    // Initialize Leaflet Map centered around SF default (or user location)
    leafletMap = L.map('map-container').setView([userLocation.lat, userLocation.lon], 13);
    window.leafletMap = leafletMap;

    // OpenStreetMap Dark/Standard Tile Layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(leafletMap);

    // Get User Geolocation if permitted
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((pos) => {
            userLocation.lat = pos.coords.latitude;
            userLocation.lon = pos.coords.longitude;
            leafletMap.setView([userLocation.lat, userLocation.lon], 13);

            // User Marker
            L.marker([userLocation.lat, userLocation.lon], {
                icon: L.divIcon({
                    className: 'user-pin',
                    html: '📍 You Are Here',
                    iconSize: [90, 30]
                })
            }).addTo(leafletMap).bindPopup("<b>Your Current Location</b>");

            loadCollectionPoints();
        }, () => loadCollectionPoints());
    } else {
        loadCollectionPoints();
    }

    // Attach Category Filter Buttons
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const cat = btn.getAttribute('data-cat');
            loadCollectionPoints(cat);
        });
    });

    // Search bar listener
    const searchInput = document.getElementById('map-search-input');
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            const activeBtn = document.querySelector('.filter-btn.active');
            const cat = activeBtn ? activeBtn.getAttribute('data-cat') : 'all';
            loadCollectionPoints(cat, searchInput.value.trim());
        });
    }
}

async function loadCollectionPoints(category = 'all', search = '') {
    if (!leafletMap) return;

    // Clear existing markers
    currentMarkers.forEach(m => leafletMap.removeLayer(m));
    currentMarkers = [];

    const url = `/api/locations?category=${encodeURIComponent(category)}&user_lat=${userLocation.lat}&user_lon=${userLocation.lon}&search=${encodeURIComponent(search)}`;

    try {
        const response = await fetch(url);
        const locations = await response.json();
        renderFacilitiesList(locations);

        locations.forEach(fac => {
            const markerColor = getCategoryColor(fac.accepted_categories);
            const customIcon = L.divIcon({
                className: 'custom-facility-pin',
                html: `<div style="background:${markerColor}; color:white; padding:6px 10px; border-radius:12px; font-weight:bold; font-size:12px; box-shadow: 0 4px 10px rgba(0,0,0,0.3); border:2px solid white;">♻️ ${fac.name}</div>`,
                iconSize: [120, 35]
            });

            const marker = L.marker([fac.latitude, fac.longitude], { icon: customIcon }).addTo(leafletMap);
            
            const popupContent = `
                <div style="font-family: var(--font-body); color: #0f172a; padding: 4px;">
                    <h3 style="margin:0 0 6px 0; font-size: 1.1rem; color: #059669;">${fac.name}</h3>
                    <p style="margin:0 0 4px 0; font-size: 0.85rem; color: #64748b;">${fac.facility_type}</p>
                    <div style="margin: 6px 0; font-size: 0.85rem;"><strong>Accepted:</strong> ${fac.accepted_categories}</div>
                    <div style="font-size: 0.85rem;">📍 ${fac.address} (${fac.distance_km} km away)</div>
                    <div style="font-size: 0.85rem;">🕒 ${fac.hours}</div>
                    <div style="font-size: 0.85rem;">📞 ${fac.phone}</div>
                    <a href="https://maps.google.com/?q=${fac.latitude},${fac.longitude}" target="_blank" style="display:inline-block; margin-top:8px; background:#10b981; color:white; padding:4px 10px; border-radius:6px; text-decoration:none; font-weight:bold; font-size:0.8rem;">Navigate Directions ↗</a>
                </div>
            `;
            marker.bindPopup(popupContent);
            currentMarkers.push(marker);
        });
    } catch (err) {
        console.error("Error loading location markers:", err);
    }
}

function renderFacilitiesList(locations) {
    const listContainer = document.getElementById('facilities-list');
    if (!listContainer) return;

    if (locations.length === 0) {
        listContainer.innerHTML = `<p style="color: #94a3b8; text-align: center; padding: 2rem;">No recycling facilities found matching this filter.</p>`;
        return;
    }

    listContainer.innerHTML = locations.map(fac => `
        <div style="background: rgba(255,255,255,0.06); border-radius: 12px; padding: 1rem; border: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center;">
            <div>
                <h4 style="color: #f8fafc; font-size: 1.05rem; margin-bottom: 4px;">${fac.name} <span style="font-size: 0.8rem; color: #fbbf24;">★ ${fac.rating}</span></h4>
                <p style="color: #94a3b8; font-size: 0.85rem; margin-bottom: 4px;">${fac.accepted_categories}</p>
                <div style="color: #64748b; font-size: 0.8rem;">📍 ${fac.address} • <strong>${fac.distance_km} km away</strong></div>
            </div>
            <a href="https://maps.google.com/?q=${fac.latitude},${fac.longitude}" target="_blank" class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.85rem;">Directions</a>
        </div>
    `).join('');
}

function getCategoryColor(accepted) {
    if (accepted.includes('Hazardous') || accepted.includes('Batteries')) return '#ef4444';
    if (accepted.includes('Phones') || accepted.includes('Cables')) return '#a855f7';
    if (accepted.includes('Food Waste') || accepted.includes('Compost')) return '#2e7d32';
    return '#0288d1';
}
