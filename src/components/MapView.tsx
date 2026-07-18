"use client";

import { APIProvider, Map, Marker, InfoWindow, useApiIsLoaded } from "@vis.gl/react-google-maps";
import type { Restaurant } from "@/lib/types";

interface MapViewProps {
  apiKey: string;
  center: { lat: number; lng: number };
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

/**
 * `google.maps.SymbolPath` only exists once the Maps JS script has actually
 * loaded, so this must render after `useApiIsLoaded()` is true — referencing
 * it eagerly throws "google is not defined" on first paint.
 */
function UserLocationMarker({ position }: { position: { lat: number; lng: number } }) {
  const apiIsLoaded = useApiIsLoaded();
  if (!apiIsLoaded) return null;

  return (
    <Marker
      position={position}
      icon={{
        path: google.maps.SymbolPath.CIRCLE,
        scale: 8,
        fillColor: "#2563eb",
        fillOpacity: 1,
        strokeColor: "#ffffff",
        strokeWeight: 2,
      }}
      title="你的位置"
    />
  );
}

export default function MapView({ apiKey, center, restaurants, selectedId, onSelect }: MapViewProps) {
  const selected = restaurants.find((r) => r.id === selectedId) ?? null;

  return (
    <APIProvider apiKey={apiKey}>
      <Map
        defaultCenter={center}
        defaultZoom={15}
        center={selected ? { lat: selected.lat, lng: selected.lng } : undefined}
        gestureHandling="greedy"
        disableDefaultUI={false}
        className="h-full w-full"
        onClick={() => onSelect(null)}
      >
        <UserLocationMarker position={center} />

        {restaurants.map((r, index) => (
          <Marker
            key={r.id}
            position={{ lat: r.lat, lng: r.lng }}
            label={{
              text: String(index + 1),
              color: "#ffffff",
              fontSize: "11px",
              fontWeight: "bold",
            }}
            title={r.name}
            onClick={(e) => {
              e.domEvent.stopPropagation();
              onSelect(r.id);
            }}
          />
        ))}

        {selected && (
          <InfoWindow
            position={{ lat: selected.lat, lng: selected.lng }}
            onCloseClick={() => onSelect(null)}
          >
            <div className="max-w-[220px] text-sm text-gray-800">
              <p className="font-semibold">{selected.name}</p>
              <p className="text-gray-600">
                {selected.rating ? `${selected.rating.toFixed(1)} ★` : "無評分"} (
                {selected.userRatingCount} 則評論)
              </p>
              <p className="text-gray-600">{selected.address}</p>
            </div>
          </InfoWindow>
        )}
      </Map>
    </APIProvider>
  );
}
