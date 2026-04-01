import { useEffect, useRef } from "react";
import JsBarcode from "jsbarcode";
import { LabelData } from "@/types/label";

interface LabelPreviewProps {
  data: LabelData;
  index?: number;
}

export function LabelPreview({ data, index = 0 }: LabelPreviewProps) {
  const barcodeRef = useRef<SVGSVGElement>(null);
  const barcodeValue = data.fsn || `FK${String(index + 1).padStart(10, "0")}`;

  useEffect(() => {
    if (barcodeRef.current) {
      try {
        JsBarcode(barcodeRef.current, barcodeValue, {
          format: "CODE128",
          width: 1.5,
          height: 50,
          displayValue: true,
          fontSize: 10,
          margin: 4,
          background: "#ffffff",
          lineColor: "#000000",
        });
      } catch (e) {
        console.error("Barcode error:", e);
      }
    }
  }, [barcodeValue]);

  return (
    <div
      className="label-card bg-white border-2 border-black"
      style={{
        width: "100mm",
        minHeight: "130mm",
        padding: "4mm",
        fontFamily: "Arial, sans-serif",
        fontSize: "8pt",
        lineHeight: "1.3",
        boxSizing: "border-box",
        pageBreakInside: "avoid",
        breakInside: "avoid",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "3mm" }}>
        <svg ref={barcodeRef} style={{ maxWidth: "90mm" }} />
      </div>

      <div style={{ borderTop: "1.5px solid black", paddingTop: "2mm" }}>
        <LabelRow label="PRODUCT" value={data.productTitle} />
        <LabelRow label="VERTICAL" value={data.vertical} />
        <LabelRow label="FSN" value={data.fsn} />
        <LabelRow label="MRP" value={data.mrp ? `₹${data.mrp}/- (Inclusive of all Taxes)` : ""} />
        <LabelRow label="BRAND" value={data.brandName} />
        <LabelRow label="MODEL NO" value={data.modelNumber} />
        <LabelRow label="MFG DATE" value={data.mfgMonth} />
        <LabelRow label="ORIGIN" value={data.countryOfOrigin} />
        <div style={{ marginTop: "2mm", borderTop: "1px solid #888", paddingTop: "1.5mm" }}>
          <div style={{ fontWeight: "bold", fontSize: "7pt", textTransform: "uppercase", marginBottom: "1mm" }}>
            Manufactured & Marketed By:
          </div>
          <div style={{ fontSize: "7pt", lineHeight: "1.4" }}>
            {data.brandName}<br />
            {data.mfgAddress}
          </div>
        </div>
        <div style={{ marginTop: "2mm", borderTop: "1px solid #888", paddingTop: "1.5mm" }}>
          <div style={{ fontWeight: "bold", fontSize: "7pt", textTransform: "uppercase", marginBottom: "1mm" }}>
            Billing Address:
          </div>
          <div style={{ fontSize: "7pt", lineHeight: "1.4" }}>
            {data.billingAddress}
          </div>
        </div>
        <div style={{ marginTop: "2mm", fontSize: "7pt" }}>
          <span style={{ fontWeight: "bold" }}>Customer Care: </span>
          {data.customerCareNo}
        </div>
      </div>
    </div>
  );
}

function LabelRow({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div style={{ display: "flex", gap: "2mm", marginBottom: "1mm" }}>
      <span style={{ fontWeight: "bold", minWidth: "22mm", flexShrink: 0, textTransform: "uppercase", fontSize: "7.5pt" }}>
        {label}:
      </span>
      <span style={{ fontSize: "7.5pt", wordBreak: "break-word" }}>{value}</span>
    </div>
  );
}
