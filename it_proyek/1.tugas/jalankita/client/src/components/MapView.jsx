import { useEffect, useRef } from 'react';
import L from 'leaflet';

// Status -> marker color (matches the task spec)
const STATUS_COLORS = {
  Baru: '#dc2626', // red
  Verifikasi: '#ea580c', // orange
  Diproses: '#2563eb', // blue
  Selesai: '#16a34a', // green
};

const JAKARTA_CENTER = [-6.2088, 106.8456];
const DEFAULT_ZOOM = 13;

function escapeHtml(s) {
  return String(s == null ? '' : s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}

/**
 * Leaflet map with OpenStreetMap tiles.
 *
 * Props:
 *  - reports: array of { id, ticket, category, description, status, geom: {coordinates:[lng,lat]} }
 *  - onLocationSelect: ( {lat, lng} ) => void   (clicking the map sets a pin)
 *  - selectedLatLng:   { lat, lng } | null      (controlled pin from the form)
 *  - interactive:      boolean (default true)  (enable scroll/click)
 *  - height:           CSS height (default '60vh')
 */
export default function MapView({
  reports = [],
  onLocationSelect,
  selectedLatLng,
  interactive = true,
  height = '60vh',
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);
  const selectedMarkerRef = useRef(null);

  // init map once
  useEffect(() => {
    if (mapRef.current) return;
    const map = L.map(containerRef.current, {
      scrollWheelZoom: interactive,
      zoomControl: true,
      attributionControl: true,
    }).setView(JAKARTA_CENTER, DEFAULT_ZOOM);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    // ensure correct sizing after layout settles
    const t = setTimeout(() => map.invalidateSize(), 200);
    const onResize = () => map.invalidateSize();
    window.addEventListener('resize', onResize);

    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', onResize);
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      selectedMarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // refresh report markers
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    for (const r of reports) {
      const geom = r.geom;
      if (!geom || !Array.isArray(geom.coordinates) || geom.coordinates.length < 2) continue;
      const [lng, lat] = geom.coordinates;
      const color = STATUS_COLORS[r.status] || '#64748b';
      const marker = L.circleMarker([lat, lng], {
        radius: 8,
        color: '#ffffff',
        weight: 2,
        fillColor: color,
        fillOpacity: 0.92,
      });
      const popup = `
        <div style="min-width:200px;max-width:240px">
          <div style="font-weight:700;color:#1F3A5F;font-size:13px">${escapeHtml(r.category)}</div>
          <div style="font-size:11px;color:#64748b;margin:2px 0 6px">Tiket: <span style="font-family:monospace">${escapeHtml(
            r.ticket
          )}</span></div>
          <span style="display:inline-block;padding:2px 8px;border-radius:9999px;font-size:11px;font-weight:600;color:#fff;background:${color}">${escapeHtml(
            r.status
          )}</span>
          ${r.description ? `<div style="margin-top:6px;font-size:12px;color:#334155">${escapeHtml(r.description)}</div>` : ''}
        </div>`;
      marker.bindPopup(popup);
      marker.addTo(layer);
    }
  }, [reports]);

  // map click -> location select
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !onLocationSelect) return;
    const onClick = (e) => onLocationSelect({ lat: e.latlng.lat, lng: e.latlng.lng });
    map.on('click', onClick);
    return () => map.off('click', onClick);
  }, [onLocationSelect]);

  // selected location pin (controlled by parent)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (selectedMarkerRef.current) {
      map.removeLayer(selectedMarkerRef.current);
      selectedMarkerRef.current = null;
    }
    if (selectedLatLng && Number.isFinite(selectedLatLng.lat) && Number.isFinite(selectedLatLng.lng)) {
      const icon = L.divIcon({
        className: '',
        html:
          '<div style="width:24px;height:24px;border-radius:50% 50% 50% 0;' +
          'background:#1F3A5F;border:3px solid #ffffff;box-shadow:0 3px 8px rgba(0,0,0,.45);' +
          'transform:rotate(-45deg)"></div>',
        iconSize: [24, 24],
        iconAnchor: [12, 22],
      });
      selectedMarkerRef.current = L.marker([selectedLatLng.lat, selectedLatLng.lng], { icon }).addTo(map);
      map.panTo([selectedLatLng.lat, selectedLatLng.lng], { animate: true });
    }
  }, [selectedLatLng]);

  return (
    <div
      ref={containerRef}
      style={{ height, width: '100%' }}
      className="rounded-xl overflow-hidden border border-slate-200 shadow-sm"
      aria-label="Peta interaktif laporan kerusakan jalan"
    />
  );
}
