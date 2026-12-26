'use client';

import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

interface FlyToMarkerProps {
  position: [number, number];
  zoomLevel?: number;
}

export default function FlyToMarker({ position, zoomLevel }: FlyToMarkerProps) {
  const map = useMap();

  useEffect(() => {
    const targetZoom = zoomLevel ?? map.getZoom();
    // Slight latitude offset keeps the popup visible above the marker
    map.flyTo([position[0] + 0.012, position[1]], targetZoom, {
      duration: 0.8,
    });
  }, [map, position, zoomLevel]);

  return null;
}
