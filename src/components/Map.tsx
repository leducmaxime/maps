import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { GoogleMap, LoadScript, Marker, DirectionsService, DirectionsRenderer } from '@react-google-maps/api';
import { fetchSheetData, SheetRow } from '../utils/fetchSheetData';

const mapContainerStyle = {
  width: '70%',
  height: '100vh'
};

const listContainerStyle: React.CSSProperties = {
  width: '30%',
  height: '100vh',
  overflowY: 'auto',
  padding: '20px',
  backgroundColor: '#f5f5f5'
};

const defaultCenter = {
  lat: -22.5594,
  lng: 17.0832
};

const routeColors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080'];

const DEFAULT_SHEET_DATA: SheetRow[] = [
  {
    jour: 'Default',
    date: 'Default',
    heure: '',
    type: '',
    quoi: 'Default Point 1',
    zone: '',
    localisation: '',
    tempsTrajets: '',
    prixParPersonne: '',
    prixTotal: '',
    prixParPersonne2: '',
    prixTotal2: '',
    url: '',
    commentaire: '',
    gps: '-22.5594,17.0832'
  },
  {
    jour: 'Default',
    date: 'Default',
    heure: '',
    type: '',
    quoi: 'Default Point 2',
    zone: '',
    localisation: '',
    tempsTrajets: '',
    prixParPersonne: '',
    prixTotal: '',
    prixParPersonne2: '',
    prixTotal2: '',
    url: '',
    commentaire: '',
    gps: '-22.6784,14.5283'
  },
  {
    jour: 'Default',
    date: 'Default',
    heure: '',
    type: '',
    quoi: 'Default Point 3',
    zone: '',
    localisation: '',
    tempsTrajets: '',
    prixParPersonne: '',
    prixTotal: '',
    prixParPersonne2: '',
    prixTotal2: '',
    url: '',
    commentaire: '',
    gps: '-19.0000,15.5000'
  }
];

// Function to chunk array into overlapping segments for connected routes
function chunkArrayWithOverlap<T>(array: T[], chunkSize: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < array.length; i += chunkSize - 1) {
    // Overlap by 1 point to connect segments
    const endIndex = Math.min(i + chunkSize, array.length);
    chunks.push(array.slice(i, endIndex));
  }
  return chunks;
}

function Map() {
  const [sheetData, setSheetData] = useState<SheetRow[]>([]);
  const [directionsResults, setDirectionsResults] = useState<(google.maps.DirectionsResult | null)[]>([]);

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
      .map(row => {
        const [latStr, lngStr] = row.gps.split(',');
        const lat = Number(latStr);
        const lng = Number(lngStr);
        return { lat, lng };
      })
      .filter(pos => !isNaN(pos.lat) && !isNaN(pos.lng));
  }, [sheetData]);

  // Memoize center calculation
  const center = useMemo(() => {
    return positions.length > 0 ? positions[0] : defaultCenter;
  }, [positions]);

  // Memoize waypoint chunks
  const waypointChunks = useMemo(() => {
    return chunkArrayWithOverlap(positions, 25);
  }, [positions]);

  // Initialize directions results array when waypoint chunks change
  useEffect(() => {
    if (waypointChunks.length > 0) {
      setDirectionsResults(new Array(waypointChunks.length).fill(null));
    }
  }, [waypointChunks.length]);

  // Memoize directions callback to prevent recreation on every render
  const handleDirectionsCallback = useCallback((index: number) => {
    return (result: google.maps.DirectionsResult | null, status: google.maps.DirectionsStatus) => {
      if (status === google.maps.DirectionsStatus.OK && result) {
        setDirectionsResults(prev => {
          const newResults = [...prev];
          newResults[index] = result;
          return newResults;
        });
      }
    };
  }, []);

  // Using regular Marker component - AdvancedMarkerElement requires specific Google Maps API configuration

  // Memoize point list items to prevent unnecessary re-renders
  const pointListItems = useMemo(() => {
    return sheetData.map((row, index) => (
      <div key={`${row.gps}-${index}`} style={{
        backgroundColor: 'white',
        padding: '15px',
        marginBottom: '10px',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ margin: '0 0 8px 0', color: '#2c3e50' }}>{row.quoi}</h3>
        <p style={{ margin: '4px 0', color: '#7f8c8d' }}>
          <strong>Day:</strong> {row.jour}
        </p>
        <p style={{ margin: '4px 0', color: '#7f8c8d' }}>
          <strong>Date:</strong> {row.date}
        </p>
        {row.heure && (
          <p style={{ margin: '4px 0', color: '#7f8c8d' }}>
            <strong>Time:</strong> {row.heure}
          </p>
        )}
        {row.zone && (
          <p style={{ margin: '4px 0', color: '#7f8c8d' }}>
            <strong>Zone:</strong> {row.zone}
          </p>
        )}
        {row.type && (
          <p style={{ margin: '4px 0', color: '#7f8c8d' }}>
            <strong>Type:</strong> {row.type}
          </p>
        )}
      </div>
    ));
  }, [sheetData]);

  return (
    <div style={{ display: 'flex' }}>
      <LoadScript googleMapsApiKey={import.meta.env['VITE_GOOGLE_MAPS_API_KEY']}>
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          center={center}
          zoom={10}
          mapContainerClassName="google-map"
        >
          {positions.map((pos, index) => (
            <Marker
              key={`${pos.lat}-${pos.lng}-${index}`}
              position={pos}
              title={sheetData[index]?.quoi ?? `Point ${index + 1}`}
            />
          ))}

          {/* Render multiple route segments with overlapping connections */}
          {waypointChunks.map((chunk: google.maps.LatLngLiteral[], chunkIndex: number) => {
            if (chunk.length < 2) return null;

            const origin = chunk[0];
            const destination = chunk[chunk.length - 1];
            const waypoints = chunk.slice(1, -1).map((pos: google.maps.LatLngLiteral) => ({
              location: pos,
              stopover: true
            }));

            if (!origin || !destination) return null;

            return (
              <DirectionsService
                key={`directions-${chunkIndex}`}
                options={{
                  destination,
                  origin,
                  waypoints,
                  travelMode: google.maps.TravelMode.DRIVING,
                }}
                callback={handleDirectionsCallback(chunkIndex)}
              />
            );
          })}

          {/* Render multiple route segments with different colors */}
          {directionsResults.map((directions, index) => {
            if (!directions) return null;

            const colorIndex = index % routeColors.length;
            const strokeColor = routeColors[colorIndex] ?? '#FF0000';

            return (
              <DirectionsRenderer
                key={`renderer-${index}`}
                directions={directions}
                options={{
                  polylineOptions: {
                    strokeColor,
                    strokeWeight: 4,
                    strokeOpacity: 0.8,
                  },
                  suppressMarkers: true,
                }}
              />
            );
          })}
        </GoogleMap>
      </LoadScript>

      <div style={listContainerStyle}>
        <h2 style={{ marginBottom: '20px', color: '#333' }}>Points List</h2>
        {pointListItems}
      </div>
    </div>
  );
}

export default Map;