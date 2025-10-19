import { saveTurf, searchZipcode, searchAddress, updateBuildingCount } from './api.js';

export function initializeUI(campaign) {
    const controlButtons = document.querySelectorAll('.csr-csr-control:not(#csr-show-controls)');

    controlButtons.forEach(button => {
        button.addEventListener('click', function (e) {
            let controlButton = e.target.closest('.csr-csr-control');
            let activeControlButton = document.querySelector('.csr-csr-control-active');
            if (activeControlButton && activeControlButton !== controlButton) {
                window.map.pm.disableGlobalEditMode();
                window.map.pm.disableGlobalRemovalMode();
                window.map.pm.disableDraw();
                document.querySelector("#csr-add-polygon").dataset.addPolygon = "false";
                activeControlButton.classList.remove('csr-csr-control-active');
            }
            controlButton.classList.toggle('csr-csr-control-active');
        });
    });

    document.querySelector("#csr-show-controls").addEventListener("click", function (e) {
        controlButtons.forEach((button, i) => {
            setTimeout(() => {
                button.animate([
                    { transform: 'translateY(0)' },
                    { transform: `translateY(calc(-${100 * (i + 1)}% - ${(i + 1) * 0.5}rem))` },
                ], {
                    duration: 500,
                    easing: 'ease-in-out',
                    fill: 'forwards',
                });
            }, 100 * (i + 1));
        });
    });

    document.querySelector("#csr-save-turf").addEventListener("click", () => saveTurf(campaign.id));
    document.querySelector("#csr-add-polygon").addEventListener("click", toggleAddPolygon);
    document.querySelector("#csr-edit-turf").addEventListener("click", () => window.map.pm.toggleGlobalEditMode());
    document.querySelector("#csr-delete-turf").addEventListener("click", () => window.map.pm.enableGlobalRemovalMode());
    document.querySelector("#csr-search-zipcode").addEventListener("click", showZipcodeSearch);
    document.querySelector("#csr-search-zipcode-close").addEventListener("click", hideZipcodeSearch);
    document.querySelector("#csr-search-zipcode-form").addEventListener("submit", handleZipcodeSearch);
    document.querySelector("#csr-search-bar-form").addEventListener("submit", handleAddressSearch);

    window.map.on('pm:create', function (e) {
        document.querySelector("#csr-add-polygon").dataset.addPolygon = "false";
        document.querySelector("#csr-add-polygon").classList.remove('csr-csr-control-active');
        updateBuildingCount();
    });

    window.map.on('pm:remove', updateBuildingCount);
    window.map.on("pm:globaleditmodetoggled", updateBuildingCount);

    window.addEventListener("keydown", function (e) {
        if ((e.metaKey || e.ctrlKey) && e.key === "k") {
            document.querySelector("#csr-search-bar-form").querySelector("[name=search]").focus();
        }
    });
}

function toggleAddPolygon() {
    const addPolygonButton = document.querySelector("#csr-add-polygon");
    if (addPolygonButton.dataset.addPolygon === "true") {
        window.map.pm.disableDraw();
        addPolygonButton.dataset.addPolygon = "false";
    } else {
        window.map.pm.enableDraw("Polygon", {
            allowSelfIntersection: false,
        });
        addPolygonButton.dataset.addPolygon = "true";
    }
}

function showZipcodeSearch() {
    document.querySelector("#csr-search-zipcode-blind").animate([
        { opacity: 0, visibility: 'hidden' },
        { opacity: 1, visibility: 'visible' },
    ], {
        duration: 500,
        easing: 'ease-in-out',
        fill: 'forwards',
    });
    document.querySelector("#csr-search-zipcode-form").querySelector("[name=zipcode]").focus();
}

function hideZipcodeSearch() {
    document.querySelector("#csr-search-zipcode-blind").animate([
        { opacity: 1, visibility: 'visible' },
        { opacity: 0, visibility: 'hidden' },
    ], {
        duration: 500,
        easing: 'ease-in-out',
        fill: 'forwards',
    });
    document.querySelector("#csr-search-zipcode").classList.remove('csr-csr-control-active');
}

async function handleZipcodeSearch(e) {
    e.preventDefault();
    const form = e.target.closest("#csr-search-zipcode-form");
    const zipcode = form.querySelector("[name=zipcode]").value;
    const data = await searchZipcode(zipcode);

    if (data.length > 1) {
        alert("Multiple zipcodes found. Please try again.");
    } else if (data.length === 0) {
        alert("No zipcodes found. Please try again.");
    } else {
        const zipcodeShape = L.geoJSON(data[0].geoShape, {
            style: { color: '#49138F' },
        });
        window.newDraws.addLayer(zipcodeShape);
        window.map.fitBounds(zipcodeShape.getBounds());
        hideZipcodeSearch();
        updateBuildingCount();
    }
}

async function handleAddressSearch(e) {
    e.preventDefault();
    const form = e.target.closest("#csr-search-bar-form");
    const search = form.querySelector("[name=search]").value;
    const data = await searchAddress(search);
    window.map.flyTo([data[0].lat, data[0].lon], window.map.getZoom(), {
        duration: 1,
    });
}
