import Papa from 'papaparse';

export interface SheetRow {
  jour: string; // Column A (0)
  date: string; // Column B (1)
  heure: string; // Column C (2)
  type: string; // Column D (3)
  quoi: string; // Column E (4) - Name
  zone: string; // Column F (5)
  localisation: string; // Column G (6)
  tempsTrajets: string; // Column H (7)
  prixParPersonne: string; // Column I (8)
  prixTotal: string; // Column J (9)
  prixParPersonne2: string; // Column K (10)
  prixTotal2: string; // Column L (11)
  url: string; // Column M (12)
  commentaire: string; // Column N (13)
  gps: string; // Column O (14)
}

export async function fetchSheetData(): Promise<SheetRow[]> {
  try {
    const response = await fetch(
      "https://docs.google.com/spreadsheets/d/1g173__9J35vdICWClJAG4DeqXjnzrFQnP5Wu_euH0C4/export?format=csv&gid=19172174",
    );
    const csv = await response.text();

    const results = Papa.parse(csv, {
      skipEmptyLines: true,
    });

    const data = results.data as string[][];
    const rows: SheetRow[] = [];

    // Skip header row (index 0)
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row && row.length >= 15) {
        // Only include rows that have GPS coordinates
        const gps = row[14]?.trim();
        if (gps && gps !== 'Gps') {
          rows.push({
            jour: row[0]?.trim() ?? '',
            date: row[1]?.trim() ?? '',
            heure: row[2]?.trim() ?? '',
            type: row[3]?.trim() ?? '',
            quoi: row[4]?.trim() ?? '',
            zone: row[5]?.trim() ?? '',
            localisation: row[6]?.trim() ?? '',
            tempsTrajets: row[7]?.trim() ?? '',
            prixParPersonne: row[8]?.trim() ?? '',
            prixTotal: row[9]?.trim() ?? '',
            prixParPersonne2: row[10]?.trim() ?? '',
            prixTotal2: row[11]?.trim() ?? '',
            url: row[12]?.trim() ?? '',
            commentaire: row[13]?.trim() ?? '',
            gps: gps,
          });
        }
      }
    }

    return rows;
  } catch {
    // Error fetching sheet data
    return [];
  }
}
