'use client';

import { useState, useCallback } from 'react';

export type Coords = { latitude: number; longitude: number };

type GeoState = {
  coords: Coords | null;
  status: 'idle' | 'locating' | 'success' | 'denied' | 'error';
  errorMessage: string | null;
};

export function useGeolocation() {
  const [state, setState] = useState<GeoState>({
    coords: null,
    status: 'idle',
    errorMessage: null,
  });

  const requestLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setState({ coords: null, status: 'error', errorMessage: 'Geolocation is not supported in this browser.' });
      return;
    }
    setState((s) => ({ ...s, status: 'locating', errorMessage: null }));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setState({
          coords: { latitude: pos.coords.latitude, longitude: pos.coords.longitude },
          status: 'success',
          errorMessage: null,
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setState({ coords: null, status: 'denied', errorMessage: 'Location permission denied.' });
        } else {
          setState({ coords: null, status: 'error', errorMessage: err.message || 'Could not get your location.' });
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 }
    );
  }, []);

  const setManualCoords = useCallback((coords: Coords) => {
    setState({ coords, status: 'success', errorMessage: null });
  }, []);

  return { ...state, requestLocation, setManualCoords };
}
