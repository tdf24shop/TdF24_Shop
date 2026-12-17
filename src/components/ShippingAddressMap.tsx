import React, { useCallback, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  Map as GoogleMap,
  MapCameraChangedEvent,
  MapMouseEvent,
  Pin,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { LocateFixed, MapPin, Loader2, RotateCcw } from 'lucide-react';
import { MapCoordinates } from '../data/storeData';

const DEFAULT_MAP_CENTER: MapCoordinates = { lat: 23.8103, lng: 90.4125 };

interface ShippingAddressMapProps {
  address: string;
  onAddressChange: (next: string) => void;
  coordinates: MapCoordinates | null;
  onCoordinatesChange: (coords: MapCoordinates | null) => void;
  required?: boolean;
  rows?: number;
  label?: string;
  placeholder?: string;
  compact?: boolean;
}

interface InteractiveMapCanvasProps {
  coordinates: MapCoordinates | null;
  onSelectLocation: (coords: MapCoordinates, resolvedAddress?: string) => void;
  onStatusChange: (status: { type: 'info' | 'err'; text: string } | null) => void;
  compact?: boolean;
}

function isQuotaError(err: unknown): boolean {
  const msg = String(err ?? '');
  return (
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OverQuotaMapError') ||
    msg.includes('429')
  );
}

const InteractiveMapCanvas: React.FC<InteractiveMapCanvasProps> = ({
  coordinates,
  onSelectLocation,
  onStatusChange,
  compact,
}) => {
  const geocodingLib = useMapsLibrary('geocoding');
  const [locating, setLocating] = useState(false);
  const [camera, setCamera] = useState<{ center: MapCoordinates; zoom: number }>({
    center: coordinates ?? DEFAULT_MAP_CENTER,
    zoom: coordinates ? 15 : 11,
  });

  const resolveCoordinates = useCallback(
    async (nextCoords: MapCoordinates, sourceLabel: string) => {
      let formatted: string | undefined;
      if (geocodingLib) {
        try {
          const geocoder = new geocodingLib.Geocoder();
          const response = await geocoder.geocode({ location: nextCoords });
          formatted = response.results?.[0]?.formatted_address;
        } catch (err: unknown) {
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          // Non-quota geocoder fallback (e.g. coordinates-only mode) proceeds cleanly
        }
      }

      if (formatted) {
        onSelectLocation(nextCoords, formatted);
        onStatusChange({
          type: 'info',
          text: `${sourceLabel}: ${formatted}`,
        });
      } else {
        onSelectLocation(
          nextCoords,
          `Device Pin (${nextCoords.lat.toFixed(5)}, ${nextCoords.lng.toFixed(5)})`
        );
        onStatusChange({
          type: 'info',
          text: `${sourceLabel}: ${nextCoords.lat.toFixed(5)}, ${nextCoords.lng.toFixed(5)}`,
        });
      }
    },
    [geocodingLib, onSelectLocation, onStatusChange]
  );

  const handleCameraChanged = useCallback((ev: MapCameraChangedEvent) => {
    setCamera({
      center: ev.detail.center,
      zoom: ev.detail.zoom,
    });
  }, []);

  const handleMapClick = useCallback(
    (ev: MapMouseEvent) => {
      const latLng = ev.detail.latLng;
      if (!latLng) return;
      const nextCoords: MapCoordinates = {
        lat: Number(latLng.lat.toFixed(6)),
        lng: Number(latLng.lng.toFixed(6)),
      };
      setCamera((prev) => ({ ...prev, center: nextCoords, zoom: Math.max(prev.zoom, 15) }));
      void resolveCoordinates(nextCoords, 'Pinned on map');
    },
    [resolveCoordinates]
  );

  const handleUseDeviceLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      onStatusChange({
        type: 'err',
        text: 'Device location is not supported in this browser.',
      });
      return;
    }

    setLocating(true);
    onStatusChange(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextCoords: MapCoordinates = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        };
        setCamera({ center: nextCoords, zoom: 16 });
        setLocating(false);
        void resolveCoordinates(nextCoords, 'Device GPS');
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          onStatusChange({
            type: 'err',
            text: 'Location permission denied. Allow browser location or tap directly on the map.',
          });
        } else if (err.code === err.TIMEOUT) {
          onStatusChange({
            type: 'err',
            text: 'Location request timed out. Tap the map to pin your address.',
          });
        } else {
          onStatusChange({
            type: 'err',
            text: 'Unable to read device GPS. Please type your address or tap the map.',
          });
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const markerPosition = coordinates;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleUseDeviceLocation}
          disabled={locating}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d72eb] hover:bg-[#095bc2] disabled:opacity-60 text-white text-[12px] font-semibold transition-colors cursor-pointer"
        >
          {locating ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <LocateFixed className="w-3.5 h-3.5" />
          )}
          <span>{locating ? 'Locating Device...' : 'Use Device Location'}</span>
        </button>

        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Tap map to move delivery pin
        </span>
      </div>

      <div
        className={`w-full ${
          compact ? 'h-[175px]' : 'h-[220px]'
        } rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800`}
      >
        <GoogleMap
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          center={camera.center}
          zoom={camera.zoom}
          onCameraChanged={handleCameraChanged}
          onClick={handleMapClick}
          gestureHandling="greedy"
          mapTypeControl={false}
          streetViewControl={false}
          fullscreenControl={false}
          className="w-full h-full"
        >
          {markerPosition && (
            <AdvancedMarker position={markerPosition} title="Delivery Location">
              <Pin background="#0d72eb" borderColor="#095bc2" glyphColor="#ffffff" />
            </AdvancedMarker>
          )}
        </GoogleMap>
      </div>
    </div>
  );
};

export const ShippingAddressMap: React.FC<ShippingAddressMapProps> = ({
  address,
  onAddressChange,
  coordinates,
  onCoordinatesChange,
  required = true,
  rows = 2,
  label = 'Shipping Address',
  placeholder = 'Write house, road, area, city, country...',
  compact = false,
}) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [status, setStatus] = useState<{ type: 'info' | 'err'; text: string } | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);

  const handleSelectLocation = useCallback(
    (coords: MapCoordinates, resolvedAddress?: string) => {
      onCoordinatesChange(coords);
      if (resolvedAddress) {
        onAddressChange(resolvedAddress);
      }
    },
    [onAddressChange, onCoordinatesChange]
  );

  const handleFallbackDeviceLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setStatus({
        type: 'err',
        text: 'Device location is not available in this browser.',
      });
      return;
    }

    setGpsLoading(true);
    setStatus(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextCoords: MapCoordinates = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        };
        setGpsLoading(false);
        onCoordinatesChange(nextCoords);
        if (!address.trim()) {
          onAddressChange(
            `Device Location (${nextCoords.lat.toFixed(5)}, ${nextCoords.lng.toFixed(5)})`
          );
        }
        setStatus({
          type: 'info',
          text: `Device GPS captured: ${nextCoords.lat.toFixed(5)}, ${nextCoords.lng.toFixed(5)}`,
        });
      },
      () => {
        setGpsLoading(false);
        setStatus({
          type: 'err',
          text: 'Location access denied. Please type your full shipping address.',
        });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-[12px] font-semibold text-slate-700 dark:text-slate-300">
          {label}
        </label>
        {coordinates && (
          <button
            type="button"
            onClick={() => {
              onCoordinatesChange(null);
              setStatus(null);
            }}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-rose-500 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Clear Pin</span>
          </button>
        )}
      </div>

      <textarea
        required={required}
        rows={rows}
        value={address}
        onChange={(e) => onAddressChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[13px] text-[#162235] dark:text-slate-100 focus:outline-none focus:border-[#0d72eb]"
      />

      {apiKey ? (
        <APIProvider apiKey={apiKey} language="en">
          <InteractiveMapCanvas
            coordinates={coordinates}
            onSelectLocation={handleSelectLocation}
            onStatusChange={setStatus}
            compact={compact}
          />
        </APIProvider>
      ) : (
        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[12px] text-slate-600 dark:text-slate-300">
            <MapPin className="w-4 h-4 text-[#0d72eb] shrink-0" />
            <span>Use device GPS coordinates or type shipping address above.</span>
          </div>
          <button
            type="button"
            onClick={handleFallbackDeviceLocation}
            disabled={gpsLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d72eb] hover:bg-[#095bc2] text-white text-[12px] font-semibold shrink-0 cursor-pointer"
          >
            {gpsLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <LocateFixed className="w-3.5 h-3.5" />
            )}
            <span>Use Device Location</span>
          </button>
        </div>
      )}

      {coordinates && (
        <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-emerald-700 dark:text-emerald-400 tabular-nums">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span>
            Pinned Coordinates: {coordinates.lat.toFixed(5)}, {coordinates.lng.toFixed(5)}
          </span>
        </div>
      )}

      {status && (
        <p
          className={`text-[11.5px] leading-snug ${
            status.type === 'err'
              ? 'text-rose-600 dark:text-rose-400 font-medium'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          {status.text}
        </p>
      )}
    </div>
  );
};
