import { useRef, useState } from "react";
import { LabelData } from "@/types/label";
import { parseExcelFile, downloadSampleExcel } from "@/lib/excel";

interface BulkImportProps {
  onImport: (labels: LabelData[]) => void;
}

export function BulkImport({ onImport }: BulkImportProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const processFile = async (file: File) => {
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!["xlsx", "xls", "csv"].includes(ext || "")) {
      setError("Please upload an Excel (.xlsx, .xls) or CSV file.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setFileName(file.name);

    try {
      const labels = await parseExcelFile(file);
      if (labels.length === 0) {
        setError("No valid data found in the file.");
        return;
      }
      onImport(labels);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to parse file. Please check the format.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-gray-600">
          Upload an Excel or CSV file with your label data. Fixed fields are pre-filled but can be modified.
        </p>
        <button
          type="button"
          onClick={downloadSampleExcel}
          className="flex items-center gap-1.5 bg-white border border-gray-300 hover:border-orange-400 hover:text-orange-600 text-gray-700 text-sm font-medium px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Download Sample File
        </button>
      </div>

      <div
        className={`border-2 border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer ${
          isDragging
            ? "border-orange-400 bg-orange-50"
            : "border-gray-300 bg-gray-50 hover:border-orange-300 hover:bg-orange-50/40"
        }`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileChange}
        />
        {isLoading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-gray-500">Processing file...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-orange-100 flex items-center justify-center">
              <svg className="w-7 h-7 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            {fileName ? (
              <div>
                <p className="font-medium text-gray-800 text-sm">{fileName}</p>
                <p className="text-xs text-gray-500 mt-0.5">Click to replace file</p>
              </div>
            ) : (
              <div>
                <p className="font-medium text-gray-700 text-sm">Drop your file here, or <span className="text-orange-500">browse</span></p>
                <p className="text-xs text-gray-400 mt-1">Supports .xlsx, .xls, .csv</p>
              </div>
            )}
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
          <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-700">
        <strong>Column headers expected:</strong> Product Title, Vertical, FSN, MRP, Material, Brand Name, Model Number, Mfg. Address, Billing Address, Customer Care No, Country of Origin, Mfg. Month
      </div>
    </div>
  );
}
