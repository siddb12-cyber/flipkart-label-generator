import { useState } from "react";
import { LabelData } from "@/types/label";
import { SingleLabelForm } from "@/components/SingleLabelForm";
import { BulkImport } from "@/components/BulkImport";
import { LabelList } from "@/components/LabelList";

type Tab = "single" | "bulk";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("single");
  const [labels, setLabels] = useState<LabelData[]>([]);

  const handleAddLabel = (label: LabelData) => {
    setLabels((prev) => [...prev, label]);
  };

  const handleBulkImport = (imported: LabelData[]) => {
    setLabels((prev) => [...prev, ...imported]);
  };

  const handleRemoveLabel = (index: number) => {
    setLabels((prev) => prev.filter((_, i) => i !== index));
  };

  const handleClear = () => {
    setLabels([]);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-orange-500 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-tight">Flipkart Label Generator</h1>
              <p className="text-xs text-gray-500">Haus and Kinder · Shipment Labels</p>
            </div>
          </div>
          {labels.length > 0 && (
            <div className="flex items-center gap-1.5 text-sm text-gray-500">
              <svg className="w-4 h-4 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <span><strong className="text-orange-600">{labels.length}</strong> label{labels.length !== 1 ? "s" : ""} ready</span>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab("single")}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-semibold border-b-2 transition-colors ${
                  activeTab === "single"
                    ? "border-orange-500 text-orange-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Single Label
              </button>
              <button
                onClick={() => setActiveTab("bulk")}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-semibold border-b-2 transition-colors ${
                  activeTab === "bulk"
                    ? "border-orange-500 text-orange-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Bulk Import
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === "single" ? (
              <div>
                <div className="mb-5">
                  <h2 className="text-base font-semibold text-gray-800">Add Single Label</h2>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Fill in the details below. Fields marked <span className="text-amber-600 font-medium">Pre-filled</span> have fixed values that can still be changed.
                  </p>
                </div>
                <SingleLabelForm onAdd={handleAddLabel} />
              </div>
            ) : (
              <div>
                <div className="mb-5">
                  <h2 className="text-base font-semibold text-gray-800">Bulk Import</h2>
                </div>
                <BulkImport onImport={handleBulkImport} />
              </div>
            )}
          </div>
        </div>

        {labels.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <LabelList
              labels={labels}
              onRemove={handleRemoveLabel}
              onClear={handleClear}
            />
          </div>
        )}

        {labels.length === 0 && (
          <div className="text-center py-8 text-gray-400">
            <svg className="w-14 h-14 mx-auto mb-3 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <p className="text-sm">No labels yet. Add a label using the form above or import from a file.</p>
          </div>
        )}
      </main>
    </div>
  );
}
