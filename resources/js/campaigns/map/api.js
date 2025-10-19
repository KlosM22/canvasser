export async function saveTurf(campaignId) {
    const csrf_token = document.querySelector('meta[name="csrf-token"]').getAttribute('content');
    const turf = window.newDraws.toGeoJSON();
    const body = {
        geometry: turf,
        campaign_id: campaignId,
    };
    const response = await fetch(`/${campaignId}/turfs`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-CSRF-TOKEN": csrf_token,
        },
        body: JSON.stringify(body)
    });
    const data = await response.json();
    if (data.success) {
        window.location.reload();
    }
}

export async function searchZipcode(zipcode) {
    const response = await fetch(`/api/zipcodes/${zipcode}`);
    return await response.json();
}

export async function searchAddress(address) {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${address}&format=json`);
    return await response.json();
}

export async function getBuildings() {
    const loader = createLoader();
    const turf = window.newDraws.toGeoJSON();
    const body = {
        turf: turf,
    };
    const response = await fetch(`/api/buildings/find`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body)
    });
    const data = await response.json();
    removeLoader(loader);
    return data;
}

export async function updateBuildingCount() {
    const buildings = await getBuildings();
    if (!window.infoBox) {
        window.infoBox = document.createElement("div");
        window.infoBox.classList.add("csr-info-box");
        document.body.appendChild(window.infoBox);
    }
    window.infoBox.numberOfBuildings = buildings.number_of_buildings.toLocaleString("de-CH");
    window.infoBox.numberOfApartments = buildings.number_of_apartments.toLocaleString("de-CH");
    window.infoBox.innerHTML = `
    <div class="csr-info-box-inner">
        <p><b>Anzahl Gebäude:</b> ${window.infoBox.numberOfBuildings}</p>
        <p><b>Anzahl Wohnungen:</b> ${window.infoBox.numberOfApartments}</p>
    </div>`;
}

function createLoader() {
    let loader = document.createElement("div");
    loader.classList.add("crs-form-loader");
    loader.innerHTML = `
  <div class="lds-default"><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div></div>
  `;
    document.body.appendChild(loader);
    setTimeout(() => {
        loader.style.opacity = 1;
    }, 100);
    return loader;
}

function removeLoader(loader) {
    loader.style.opacity = 0;
    setTimeout(() => {
        loader.remove();
    }, 500);
}
