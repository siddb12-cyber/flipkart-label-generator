import jsPDF from "jspdf";
import JsBarcode from "jsbarcode";
import { LabelData } from "@/types/label";

// Fixed label size: 75 x 125 mm (portrait)
const LABEL_W = 75;
const LABEL_H = 125;

function generateBarcodeDataURL(value: string): string {
  const canvas = document.createElement("canvas");
  try {
    JsBarcode(canvas, value, {
      format: "CODE128",
      width: 2,
      height: 80,
      displayValue: true,
      fontSize: 12,
      margin: 6,
      background: "#ffffff",
      lineColor: "#000000",
    });
    return canvas.toDataURL("image/png");
  } catch {
    return "";
  }
}

function yieldToMain(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function drawLabelOnPage(pdf: jsPDF, label: LabelData, index: number) {
  const w = LABEL_W;
  const h = LABEL_H;
  const pad = 3;       // mm padding from edge
  const innerW = w - pad * 2;
  const fontSize = 8;
  const lineH = 4.2;   // mm between lines

  const barcodeValue = label.fsn || `FK${String(index + 1).padStart(10, "0")}`;

  let cy = pad;

  // Barcode
  const barcodeImg = generateBarcodeDataURL(barcodeValue);
  if (barcodeImg) {
    const barcodeH = 22;
    const barcodeW = innerW * 0.95;
    const barcodeX = pad + (innerW - barcodeW) / 2;
    pdf.addImage(barcodeImg, "PNG", barcodeX, cy, barcodeW, barcodeH);
    cy += barcodeH;
  }

  // Divider — draw then leave clear space before first text row
  pdf.setDrawColor(0);
  pdf.setLineWidth(0.3);
  pdf.line(pad, cy, w - pad, cy);
  cy += 3.5; // enough gap so text baseline is fully below the line

  // Helper: draw a "LABEL: value" row
  function row(fieldLabel: string, value: string) {
    if (!value) return;
    pdf.setFontSize(fontSize);
    pdf.setFont("helvetica", "bold");
    const lbl = fieldLabel.toUpperCase() + ": ";
    const lblW = pdf.getTextWidth(lbl);
    pdf.text(lbl, pad, cy);
    pdf.setFont("helvetica", "normal");
    const valLines = pdf.splitTextToSize(value, innerW - lblW);
    pdf.text(valLines[0], pad + lblW, cy);
    // Additional wrapped lines
    for (let i = 1; i < valLines.length; i++) {
      cy += lineH;
      pdf.text(valLines[i], pad + lblW, cy);
    }
    cy += lineH;
  }

  // Helper: thin section divider
  function divider() {
    cy += 0.5;
    pdf.setLineWidth(0.15);
    pdf.line(pad, cy, w - pad, cy);
    cy += 2.5; // clear gap after thin line before next text
  }

  // Helper: bold section heading then body text
  function section(heading: string, body: string) {
    pdf.setFontSize(7.5);
    pdf.setFont("helvetica", "bold");
    pdf.text(heading, pad, cy);
    cy += 3.8;
    pdf.setFont("helvetica", "normal");
    const lines = pdf.splitTextToSize(body, innerW);
    for (const line of lines) {
      pdf.text(line, pad, cy);
      cy += 3.8;
    }
  }

  // Main fields
  row("Product", label.productTitle);
  row("Vertical", label.vertical);
  row("FSN", label.fsn);
  row("MRP", label.mrp ? `Rs.${label.mrp}/- (Incl. all Taxes)` : "");
  row("Brand", label.brandName);
  row("Model No", label.modelNumber);
  row("Mfg Date", label.mfgMonth);
  row("Origin", label.countryOfOrigin);

  // Sections
  divider();
  section("MFG & MARKETED BY:", `${label.brandName}, ${label.mfgAddress}`);

  divider();
  section("BILLING ADDRESS:", label.billingAddress);

  divider();
  pdf.setFontSize(7.5);
  pdf.setFont("helvetica", "bold");
  pdf.text("Customer Care: ", pad, cy);
  const ccW = pdf.getTextWidth("Customer Care: ");
  pdf.setFont("helvetica", "normal");
  pdf.text(label.customerCareNo, pad + ccW, cy);

  // Outer border
  pdf.setDrawColor(0);
  pdf.setLineWidth(0.5);
  pdf.rect(0, 0, w, h);
}

export async function generatePDF(
  labels: LabelData[],
  filename = "flipkart_labels.pdf",
  onProgress?: (current: number, total: number) => void
) {
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [LABEL_W, LABEL_H],
  });

  for (let i = 0; i < labels.length; i++) {
    if (i % 20 === 0) {
      await yieldToMain();
      onProgress?.(i, labels.length);
    }
    if (i > 0) pdf.addPage([LABEL_W, LABEL_H], "portrait");
    drawLabelOnPage(pdf, labels[i], i);
  }

  onProgress?.(labels.length, labels.length);
  pdf.save(filename);
}
