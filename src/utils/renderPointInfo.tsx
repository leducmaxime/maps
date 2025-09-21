import { SheetRow } from "../types/SheetRow";

export const renderPointInfo = (row: SheetRow) => (
  <>
    <h3 style={{ margin: "0 0 8px 0", color: "#2c3e50" }}>{row.quoi}</h3>
    <p style={{ margin: "4px 0", color: "#7f8c8d" }}>
      <strong>Day:</strong> {row.jour}
    </p>
    <p style={{ margin: "4px 0", color: "#7f8c8d" }}>
      <strong>Date:</strong> {row.date}
    </p>
    {row.heure && (
      <p style={{ margin: "4px 0", color: "#7f8c8d" }}>
        <strong>Time:</strong> {row.heure}
      </p>
    )}
    {row.zone && (
      <p style={{ margin: "4px 0", color: "#7f8c8d" }}>
        <strong>Zone:</strong> {row.zone}
      </p>
    )}
    {row.type && (
      <p style={{ margin: "4px 0", color: "#7f8c8d" }}>
        <strong>Type:</strong> {row.type}
      </p>
    )}
  </>
);