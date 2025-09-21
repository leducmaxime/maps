import React, { useMemo } from "react";
import { SheetRow } from "../types/SheetRow";
import { renderPointInfo } from "../utils/renderPointInfo";

interface PointListProps {
  sheetData: SheetRow[];
  selectedIndex: number | null;
  setSelectedIndex: (index: number | null) => void;
}

const PointList: React.FC<PointListProps> = ({
  sheetData,
  selectedIndex,
  setSelectedIndex,
}) => {
  // Memoize point list items to prevent unnecessary re-renders
  const pointListItems = useMemo(() => {
    return sheetData.map((row, index) => (
      <div
        key={`${row.gps}-${index}`}
        style={{
          backgroundColor: selectedIndex === index ? "#e3f2fd" : "white",
          padding: "15px",
          marginBottom: "10px",
          borderRadius: "8px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          border: selectedIndex === index ? "2px solid #007bff" : "none",
          cursor: "pointer",
        }}
        onClick={() => setSelectedIndex(index)}
      >
        {renderPointInfo(row)}
      </div>
    ));
  }, [sheetData, selectedIndex, setSelectedIndex]);

  return (
    <div style={{
      flex: 1,
      overflowY: "auto",
      padding: "20px",
      backgroundColor: "#f5f5f5",
    }}>
      <h2 style={{ marginBottom: "20px", color: "#333" }}>Points List</h2>
      {pointListItems}
    </div>
  );
};

export default PointList;