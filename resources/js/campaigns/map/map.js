export function initializeMap(campaign) {
    const map = L.map('csr-map');
    window.map = map;

    if (localStorage.getItem(`csr-map-bounds|${campaign.slug}`)) {
        let bounds = JSON.parse(localStorage.getItem(`csr-map-bounds|${campaign.slug}`));
        map.fitBounds([bounds._southWest, bounds._northEast]);
    } else {
        map.fitBounds(campaign.bounds[campaign.region]);
    }

    L.tileLayer('https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.{ext}', {
        minZoom: 0,
        maxZoom: 20,
        attribution: '&copy; <a href="https://www.stadiamaps.com/" target="_blank">Stadia Maps</a> &copy; <a href="https://openmaptiles.org/" target="_blank">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        ext: 'png'
    }).addTo(map);

    const newDraws = L.featureGroup().addTo(map);
    window.newDraws = newDraws;

    map.pm.setGlobalOptions({
        layerGroup: newDraws,
        pathOptions: {
            color: '#49138F'
        }
    });

    let existingTurfs = new L.featureGroup();
    let turf;
    var existingTurfStyle = {
        "color": "#FF5B51"
    };
    campaign.turfs.forEach(turfData => {
        turf = L.geoJSON(turfData.geometry, { pmIgnore: true, style: existingTurfStyle });
        existingTurfs.addLayer(turf);
    });
    existingTurfs.addTo(map);

    map.on('moveend', function (e) {
        var bounds = map.getBounds();
        localStorage.setItem(`csr-map-bounds|${campaign.slug}`, JSON.stringify(bounds));
    });

    return map;
}
