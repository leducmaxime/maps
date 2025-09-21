import { useEffect, useState, useMemo } from "react";
import { GoogleMap, LoadScript } from "@react-google-maps/api";
import { fetchSheetData } from "../utils/fetchSheetData";
import { SheetRow } from "../types/SheetRow";
import { DEFAULT_SHEET_DATA } from "../data/defaultSheetData";
import { mapContainerStyle, defaultCenter } from "../utils/constants";
import MapContent from "./MapContent";
import PointList from "./PointList";
import TripSummary from "./TripSummary";

function Map() {
  const [sheetData, setSheetData] = useState<SheetRow[]>([]);
  const [directionsResults, setDirectionsResults] = useState<
    Record<string, google.maps.DirectionsResult | null>
  >({});
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(10);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchSheetData();
        setSheetData(data.length === 0 ? DEFAULT_SHEET_DATA : data);
      } catch {
        setSheetData(DEFAULT_SHEET_DATA);
      }
    };
    void loadData();
  }, []);

  // Memoize expensive position calculations
  const positions = useMemo(() => {
    return sheetData
      .map((row, originalIndex) => {
        const [latStr, lngStr] = row.gps.split(",").map((s) => s.trim());
        const lat = Number(latStr);
        const lng = Number(lngStr);
        return { lat, lng, originalIndex };
      })
      .filter((pos) => !isNaN(pos.lat) && !isNaN(pos.lng));
  }, [sheetData]);

  // Memoize center calculation
  const center = useMemo(() => {
    return positions.length > 0 ? { lat: positions[0]!.lat, lng: positions[0]!.lng } : defaultCenter;
  }, [positions]);

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <LoadScript
        googleMapsApiKey={import.meta.env["VITE_GOOGLE_MAPS_API_KEY"]}
      >
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          center={center}
          mapContainerClassName="google-map"
          options={{
            gestureHandling: "greedy",
          }}
        >
          <MapContent
            positions={positions}
            directionsResults={directionsResults}
            selectedIndex={selectedIndex}
            zoom={zoom}
            sheetData={sheetData}
            setSelectedIndex={setSelectedIndex}
            setDirectionsResults={setDirectionsResults}
            setZoom={setZoom}
          />
        </GoogleMap>
      </LoadScript>

      <div style={{ display: "flex", flexDirection: "column", height: "100vh", width: "30%" }}>
        <TripSummary
          sheetData={sheetData}
          positions={positions}
          directionsResults={directionsResults}
        />

        <PointList
          sheetData={sheetData}
          selectedIndex={selectedIndex}
          setSelectedIndex={setSelectedIndex}
        />
      </div>
    </div>
  );
}

export default Map;