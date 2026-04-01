import { useState } from "react";
import { LabelData, COLUMN_HEADERS } from "@/types/label";
import { LabelPreview } from "./LabelPreview";
import { generatePDF } from "@/lib/pdf";

interface LabelListProps {
  labels: LabelData[];
  onRemove: (index: number) => void;
  onClear: () => void;
}

const FIELD_KEYS = Object.keys(COLUMN_HEADERS) as (keyof LabelData)[];

export function LabelList({ labels, onRemove, onClear }: LabelListProps) {
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const isGenerating = progress !== null;
  const pct = progress ? Math.round((progress.current / progress.total) * 100) : 0;

  const handleDownloadPDF = async () => {
    setProgress({ current: 0, total: labels.length });
    try {
      await generatePDF(labels, "flipkart_labels.pdf", (current, total) =>
        setProgress({ current, total })
      );
    } finally {
      setProgress(null);
    }
  };

  if (labels.length === 0) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-gray-800">Labels Preview</h2>
          <span className="bg-orange-100 text-orange-700 text-xs font-semibold px-2.5 py-1 rounded-full">
            {labels.length} label{labels.length !== 1 ? "s" : ""}
          </span>
          <span className="text-xs text-gray-400 bg-gray-100 border border-gray-200 px-2.5 py-1 rounded-full">
            75 × 125 mm · 1 per page
          </span>
        </div>

        <div className="flex gap-2">
          <button
            onClick={onClear}
            disabled={isGenerating}
            className="text-sm text-gray-500 hover:text-red-600 border border-gray-300 hover:border-red-300 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-40"
          >
            Clear All
          </button>
          <button
            onClick={handleDownloadPDF}
            disabled={isGenerating}
            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Generating… {pct}%
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download PDF
              </>
            )}
          </button>
        </div>
      </div>

      {/* Progress bar */}
      {isGenerating && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl px-5 py-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-orange-700">
              Generating PDF — {progress!.current} of {progress!.total} labels
            </span>
            <span className="text-sm font-semibold text-orange-600">{pct}%</span>
          </div>
          <div className="w-full bg-orange-100 rounded-full h-2">
            <div
              className="bg-orange-500 h-2 rounded-full transition-all duration-150"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}

      {/* Data table */}
      <div className="bg-gray-100 rounded-xl p-4 overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-white">
              <th className="border border-gray-200 px-2 py-2 text-left text-gray-600 font-semibold">#</th>
              {FIELD_KEYS.map((k) => (
                <th key={k} className="border border-gray-200 px-2 py-2 text-left text-gray-600 font-semibold whitespace-nowrap">
                  {COLUMN_HEADERS[k]}
                </th>
              ))}
              <th className="border border-gray-200 px-2 py-2 text-gray-600 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {labels.map((label, i) => (
              <tr key={i} className="hover:bg-orange-50 transition-colors">
                <td className="border border-gray-200 px-2 py-2 text-gray-500 text-center">{i + 1}</td>
                {FIELD_KEYS.map((k) => (
                  <td key={k} className="border border-gray-200 px-2 py-2 text-gray-700 max-w-[120px] truncate" title={label[k]}>
                    {label[k] || <span className="text-gray-300">—</span>}
                  </td>
                ))}
                <td className="border border-gray-200 px-2 py-2 text-center">
                  <button
                    onClick={() => onRemove(i)}
                    className="text-red-400 hover:text-red-600 transition-colors p-1 rounded"
                    title="Remove"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Visual previews */}
      <div>
        <h3 className="text-sm font-semibold text-gray-600 mb-3">
          Label Previews
          <span className="ml-2 text-xs text-gray-400 font-normal">(screen preview — PDF renders at exact 75×125 mm)</span>
        </h3>
        <div className="flex flex-wrap gap-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
          {labels.map((label, i) => (
            <LabelPreview key={i} data={label} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
