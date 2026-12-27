import { useEffect, useRef, useState } from 'react';
import { useL } from './ui.jsx';

/** Leaflet-ийг зөвхөн газрын зураг нээхэд татна. Ажиллахгүй бол жагсаалт хэвээр. */
export default function ProjectMap({ projects }) {
  const { d, href, tr } = useL(), box = useRef(null), map = useRef(null), layer = useRef(null), [state, setState] = useState('loading');
  const ready = state === 'ok' || state === 'fail';
  useEffect(() => {
    let live = true;
    Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')]).then(([m]) => {
      if (!live) return;
      const L = m.default ?? m;
      map.current = L.map(box.current, { scrollWheelZoom: false, dragging: !L.Browser.mobile, zoomSnap: 0.25 }).setView([47.92, 106.94], 11);
      map.current.attributionControl.setPrefix(false);
      let got = false;
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' })
        .on('tileload', () => { got = true; setState('ok'); }).on('tileerror', () => { if (!got) setState('fail'); }).addTo(map.current);
      layer.current = L.layerGroup().addTo(map.current); layer.current.L = L;
      setState('ok');
    }).catch(() => live && setState('fail'));
    return () => { live = false; map.current?.remove(); map.current = null; };
  }, []);
  useEffect(() => {
    if (!ready || !layer.current || !map.current) return;
    const { L } = layer.current; layer.current.clearLayers();
    for (const p of projects) {
      const a = document.createElement('a'); a.href = href(`/projects/${p.slug}/`); a.textContent = tr(p.short);
      L.marker(p.coords, { keyboard: false, icon: L.divIcon({ className: 'pin', html: a, iconSize: null }) }).addTo(layer.current);
    }
    if (projects.length) map.current.fitBounds(projects.map((p) => p.coords), { paddingTopLeft: [24, 50], paddingBottomRight: [110, 30], maxZoom: 13, animate: false });
  }, [projects, ready]);
  return (
    <div className="map">
      <div ref={box} className="mapbox" role="region" aria-label={d.home.map} />
      <p className="mut sm" role="status">{state === 'loading' ? d.home.mapLoading : state === 'fail' ? d.home.mapFail : `${d.home.mapNote}${matchMedia('(pointer: coarse)').matches ? ` ${d.home.mapTouch}` : ''}`}</p>
    </div>
  );
}
