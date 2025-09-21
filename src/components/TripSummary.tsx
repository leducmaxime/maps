import React, { useMemo } from "react";
import { SheetRow } from "../types/SheetRow";

interface TripSummaryProps {
  sheetData: SheetRow[];
  positions: Array<{ lat: number; lng: number; originalIndex: number }>;
  directionsResults: Record<string, google.maps.DirectionsResult | null>;
}

const TripSummary: React.FC<TripSummaryProps> = ({
  sheetData,
  positions,
  directionsResults,
}) => {
  const grouped = useMemo(() => {
    return positions.reduce((acc, pos) => {
      const jour = sheetData[pos.originalIndex]?.jour;
      if (jour) {
        acc[jour] ??= [];
        acc[jour].push(pos);
      }
      return acc;
    }, {} as Record<string, typeof positions>);
  }, [sheetData, positions]);

  const daySummaries = useMemo(() => {
    return Object.entries(grouped)
      .map(([jour, chunk]) => {
        const directions = directionsResults[jour];
        let distance = 0;
        if (directions?.routes[0]?.legs) {
          distance = directions.routes[0].legs.reduce(
            (sum, leg) => sum + (leg.distance?.value ?? 0),
            0
          );
        }
        return {
          jour,
          points: chunk.length,
          distance, // in meters
        };
      })
      .sort((a, b) => Number(a.jour) - Number(b.jour));
  }, [grouped, directionsResults]);

  const totalDays = Object.keys(grouped).length;
  const totalPoints = positions.length;
  const totalDistance = daySummaries.reduce((sum, day) => sum + day.distance, 0);
  const avgDistancePerDay = totalDays > 0 ? totalDistance / totalDays : 0;
  const longestDay = daySummaries.length > 0 ? daySummaries.reduce((max, day) =>
    day.distance > max.distance ? day : max
  ) : null;

  return (
    <div style={{ flex: "0 0 auto", marginBottom: "20px", padding: "20px", backgroundColor: "#f9f9f9", borderRadius: "8px" }}>
      <h2 style={{ marginTop: 0, color: "#333" }}>Trip Summary</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px", marginBottom: "20px" }}>
        <div>
          <strong>Total Days:</strong> {totalDays}
        </div>
        <div>
          <strong>Total Points:</strong> {totalPoints}
        </div>
        <div>
          <strong>Total Distance:</strong> {(totalDistance / 1000).toFixed(2)} km
        </div>
        <div>
          <strong>Average Distance per Day:</strong> {(avgDistancePerDay / 1000).toFixed(2)} km
        </div>
        {longestDay && (
          <div>
            <strong>Longest Day:</strong> Day {longestDay.jour} ({(longestDay.distance / 1000).toFixed(2)} km)
          </div>
        )}
      </div>
      <h3 style={{ color: "#333" }}>Per Day Details</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "10px" }}>
        {daySummaries.map((day) => (
          <div key={day.jour} style={{ padding: "10px", backgroundColor: "#fff", borderRadius: "4px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
            <strong>Day {day.jour}</strong>
            <br />
            Points: {day.points}
            <br />
            Distance: {(day.distance / 1000).toFixed(2)} km
          </div>
        ))}
      </div>
    </div>
  );
};

export default TripSummary;