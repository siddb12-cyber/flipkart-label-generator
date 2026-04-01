import * as XLSX from "xlsx";
import { LabelData, FIXED_DEFAULTS, COLUMN_HEADERS } from "@/types/label";

const COLUMN_KEYS = Object.keys(COLUMN_HEADERS) as (keyof LabelData)[];

const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

/**
 * Excel stores dates as serial integers (days since 1900-01-01).
 * This converts those serials — or any numeric string — to "MMM-YYYY".
 * Non-numeric strings (e.g. "Mar-2025") are returned unchanged.
 */
function normaliseMfgMonth(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return trimmed;

  const num = Number(trimmed);
  if (!isNaN(num) && num > 1000) {
    // Excel serial → JS Date (adjusting for Excel's 1900 leap-year bug)
    const date = new Date(Math.round((num - 25569) * 86400 * 1000));
    return `${MONTH_NAMES[date.getUTCMonth()]}-${date.getUTCFullYear()}`;
  }

  return trimmed;
}

export function downloadSampleExcel() {
  const wb = XLSX.utils.book_new();

  const headers = COLUMN_KEYS.map((k) => COLUMN_HEADERS[k]);

  const sampleRow = COLUMN_KEYS.map((k) => {
    const fixed = FIXED_DEFAULTS[k];
    if (fixed !== undefined) return fixed;
    switch (k) {
      case "productTitle": return "Sample Product Name";
      case "vertical": return "Home & Kitchen";
      case "fsn": return "FSNABC123456";
      case "mrp": return "999";
      case "modelNumber": return "MODEL-001";
      case "mfgMonth": return "Mar-2025";
      default: return "";
    }
  });

  const ws = XLSX.utils.aoa_to_sheet([headers, sampleRow]);

  const colWidths = headers.map((h) => ({ wch: Math.max(h.length, 20) }));
  ws["!cols"] = colWidths;

  XLSX.utils.book_append_sheet(wb, ws, "Labels");
  XLSX.writeFile(wb, "flipkart_labels_sample.xlsx");
}

export function parseExcelFile(file: File): Promise<LabelData[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: "array" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows: string[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });

        if (rows.length < 2) {
          reject(new Error("File must have a header row and at least one data row."));
          return;
        }

        const headerRow = rows[0].map((h) => String(h).trim());

        const headerToKey: Record<string, keyof LabelData> = {};
        COLUMN_KEYS.forEach((k) => {
          const headerName = COLUMN_HEADERS[k].toLowerCase();
          const idx = headerRow.findIndex((h) => h.toLowerCase() === headerName);
          if (idx !== -1) {
            headerToKey[String(idx)] = k;
          }
        });

        const labels: LabelData[] = [];
        for (let i = 1; i < rows.length; i++) {
          const row = rows[i];
          if (row.every((cell) => !String(cell).trim())) continue;

          const label: LabelData = {
            productTitle: "",
            vertical: "",
            fsn: "",
            mrp: "",
            brandName: FIXED_DEFAULTS.brandName!,
            modelNumber: "",
            mfgAddress: FIXED_DEFAULTS.mfgAddress!,
            billingAddress: FIXED_DEFAULTS.billingAddress!,
            customerCareNo: FIXED_DEFAULTS.customerCareNo!,
            countryOfOrigin: FIXED_DEFAULTS.countryOfOrigin!,
            mfgMonth: "",
          };

          Object.entries(headerToKey).forEach(([idxStr, key]) => {
            const idx = Number(idxStr);
            let val = String(row[idx] ?? "").trim();
            if (!val) return;
            if (key === "mfgMonth") val = normaliseMfgMonth(val);
            (label as Record<string, string>)[key] = val;
          });

          labels.push(label);
        }

        resolve(labels);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}
