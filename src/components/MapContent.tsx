import React, { useEffect, useCallback, useMemo } from "react";
import {
  Marker,
  InfoWindow,
  DirectionsService,
  DirectionsRenderer,
  useGoogleMap,
} from "@react-google-maps/api";
import { SheetRow } from "../types/SheetRow";
import { selectedIcon, routeColors } from "../utils/constants";

import { renderPointInfo } from "../utils/renderPointInfo";

interface MapContentProps {
  positions: Array<{ lat: number; lng: number; originalIndex: number }>;
  directionsResults: Record<string, google.maps.DirectionsResult | null>;
  selectedIndex: number | null;
  zoom: number;
  sheetData: SheetRow[];
  setSelectedIndex: (index: number | null) => void;
  setDirectionsResults: React.Dispatch<
    React.SetStateAction<Record<string, google.maps.DirectionsResult | null>>
  >;
  setZoom: (zoom: number) => void;
}

const MapContent: React.FC<MapContentProps> = ({
  positions,
  directionsResults,
  selectedIndex,
  zoom,
  sheetData,
  setSelectedIndex,
  setDirectionsResults,
  setZoom,
}) => {
  const map = useGoogleMap();

  // Memoize waypoint chunks grouped by day
  const waypointChunks = useMemo(() => {
    const groupedByDay = positions.reduce(
      (acc, pos) => {
        const jour = sheetData[pos.originalIndex]?.jour;
        if (jour) {
          acc[jour] ??= [];
          acc[jour].push(pos);
        }
        return acc;
      },
      {} as Record<string, typeof positions>,
    );
    return Object.entries(groupedByDay)
      .filter(([, chunk]) => chunk.length > 1)
      .map(([jour, chunk]) => ({ jour, positions: chunk }))
      .sort((a, b) => Number(a.jour) - Number(b.jour));
  }, [positions, sheetData]);

  // Memoize directions callback to prevent recreation on every render
  const handleDirectionsCallback = useCallback(
    (jour: string) => {
      return (
        result: google.maps.DirectionsResult | null,
        status: google.maps.DirectionsStatus,
      ) => {
        if (status === google.maps.DirectionsStatus.OK && result) {
          setDirectionsResults((prev) => {
            if (prev[jour]) return prev; // already set
            return { ...prev, [jour]: result };
          });
        } else {
          setDirectionsResults((prev) => ({ ...prev, [jour]: null }));
        }
      };
    },
    [setDirectionsResults],
  );

  // Fit map bounds once all directions are loaded
  useEffect(() => {
    if (
      map &&
      Object.keys(directionsResults).length > 0 &&
      Object.values(directionsResults).every(
        (result: google.maps.DirectionsResult | null) => result !== null,
      )
    ) {
      const bounds = new google.maps.LatLngBounds();
      Object.values(directionsResults).forEach(
        (result: google.maps.DirectionsResult | null) => {
          if (result?.routes[0]?.overview_path) {
            result.routes[0].overview_path.forEach(
              (latLng: google.maps.LatLng) => bounds.extend(latLng),
            );
          }
        },
      );
      positions.forEach((pos) =>
        bounds.extend(new google.maps.LatLng(pos.lat, pos.lng)),
      );
      map.fitBounds(bounds);
    } else if (map && positions.length > 0) {
      // Fallback to positions if no directions
      const bounds = new google.maps.LatLngBounds();
      positions.forEach((pos) =>
        bounds.extend(new google.maps.LatLng(pos.lat, pos.lng)),
      );
      map.fitBounds(bounds);
    }
  }, [map, directionsResults, positions]);

  // Listen to zoom changes
  useEffect(() => {
    if (!map) return;
    setZoom(map.getZoom()!);
    const listener = map.addListener("zoom_changed", () => {
      setZoom(map.getZoom()!);
    });
    return () => google.maps.event.removeListener(listener);
  }, [map, setZoom]);

  return (
    <>
      {positions.map((pos, index) => (
        <Marker
          key={`${pos.lat}-${pos.lng}-${index}`}
          position={{ lat: pos.lat, lng: pos.lng }}
          title={sheetData[pos.originalIndex]?.quoi ?? `Point ${index + 1}`}
          icon={selectedIndex === pos.originalIndex ? selectedIcon : undefined}
          onClick={() => setSelectedIndex(pos.originalIndex)}
        />
      ))}

      {selectedIndex !== null && (
        <InfoWindow
          position={positions.find((p) => p.originalIndex === selectedIndex)!}
          onCloseClick={() => setSelectedIndex(null)}
          options={{
            pixelOffset: new google.maps.Size(0, -20 - zoom * 2),
          }}
        >
          <div>{renderPointInfo(sheetData[selectedIndex]!)}</div>
        </InfoWindow>
      )}

      {/* Render route segments grouped by day, connected between days */}
      {console.log(waypointChunks)}
      {waypointChunks.map(({ jour, positions: chunk }, index) => {
        if (chunk.length < 2) return null;

        let origin, waypoints;
        console.log(index);
        if (index === 0) {
          // First chunk: start from first point
          origin = { lat: chunk[0]!.lat, lng: chunk[0]!.lng };
          waypoints = chunk.slice(1, -1).map((pos) => ({
            location: { lat: pos.lat, lng: pos.lng },
            stopover: true,
          }));
        } else {
          // Subsequent chunks: start from last point of previous chunk
          const prevChunk = waypointChunks[index - 1].positions;
          const prevLast = prevChunk[prevChunk.length - 1]!;
          origin = { lat: prevLast.lat, lng: prevLast.lng };
          waypoints = chunk.slice(0, -1).map((pos) => ({
            location: { lat: pos.lat, lng: pos.lng },
            stopover: true,
          }));
        }

        const destination = {
          lat: chunk[chunk.length - 1]!.lat,
          lng: chunk[chunk.length - 1]!.lng,
        };

        if (
          origin.lat === destination.lat &&
          origin.lng === destination.lng &&
          waypoints.length === 0
        )
          return null;

        console.log(origin, destination, waypoints);

        return (
          <DirectionsService
            key={`directions-${jour}`}
            options={{
              destination,
              origin,
              waypoints,
              travelMode: google.maps.TravelMode.WALKING,
            }}
            callback={handleDirectionsCallback(jour)}
          />
        );
      })}

      {/* Render route segments with different colors */}
      {Object.entries(directionsResults).map(([jour, directions], index) => {
        if (!directions) return null;

        const colorIndex = index % routeColors.length;
        const strokeColor = routeColors[colorIndex] ?? "#FF0000";

        return (
          <DirectionsRenderer
            key={`renderer-${jour}`}
            directions={directions}
            options={{
              polylineOptions: {
                strokeColor,
                strokeWeight: 4,
                strokeOpacity: 0.8,
              },
              suppressMarkers: true,
              preserveViewport: true,
            }}
          />
        );
      })}
    </>
  );
};

export default MapContent;
