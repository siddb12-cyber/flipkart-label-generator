import { useState } from "react";
import { LabelData, EMPTY_LABEL, FIXED_DEFAULTS } from "@/types/label";

interface SingleLabelFormProps {
  onAdd: (label: LabelData) => void;
}

const FIXED_KEYS: (keyof LabelData)[] = ["brandName", "mfgAddress", "billingAddress", "customerCareNo", "countryOfOrigin"];

const FIELD_LABELS: Record<keyof LabelData, string> = {
  productTitle: "Product Title",
  vertical: "Vertical",
  fsn: "FSN",
  mrp: "MRP (₹)",
  brandName: "Brand Name",
  modelNumber: "Model Number",
  mfgAddress: "Mfg. Address",
  billingAddress: "Billing Address",
  customerCareNo: "Customer Care No",
  countryOfOrigin: "Country of Origin",
  mfgMonth: "Mfg. Month",
};

const FIELD_ORDER: (keyof LabelData)[] = [
  "productTitle",
  "vertical",
  "fsn",
  "mrp",
  "brandName",
  "modelNumber",
  "mfgAddress",
  "billingAddress",
  "customerCareNo",
  "countryOfOrigin",
  "mfgMonth",
];

export function SingleLabelForm({ onAdd }: SingleLabelFormProps) {
  const [form, setForm] = useState<LabelData>({ ...EMPTY_LABEL });
  const [errors, setErrors] = useState<Partial<Record<keyof LabelData, string>>>({});

  const validate = () => {
    const newErrors: Partial<Record<keyof LabelData, string>> = {};
    if (!form.productTitle.trim()) newErrors.productTitle = "Required";
    if (!form.fsn.trim()) newErrors.fsn = "Required";
    if (!form.mrp.trim()) newErrors.mrp = "Required";
    return newErrors;
  };

  const handleChange = (key: keyof LabelData, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    onAdd({ ...form });
    setForm({ ...EMPTY_LABEL });
    setErrors({});
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {FIELD_ORDER.map((key) => {
          const isFixed = FIXED_KEYS.includes(key);
          const isTextArea = key === "mfgAddress" || key === "billingAddress";
          return (
            <div key={key} className={isTextArea ? "md:col-span-2" : ""}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {FIELD_LABELS[key]}
                {isFixed && (
                  <span className="ml-2 text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5">
                    Pre-filled
                  </span>
                )}
                {(key === "productTitle" || key === "fsn" || key === "mrp") && (
                  <span className="ml-1 text-red-500">*</span>
                )}
              </label>
              {isTextArea ? (
                <textarea
                  className={`w-full border rounded-md px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition ${
                    isFixed ? "bg-amber-50 border-amber-200 text-gray-700" : "bg-white border-gray-300"
                  } ${errors[key] ? "border-red-400" : ""}`}
                  value={form[key]}
                  onChange={(e) => handleChange(key, e.target.value)}
                  rows={2}
                  placeholder={isFixed ? FIXED_DEFAULTS[key] as string : ""}
                />
              ) : (
                <input
                  type="text"
                  className={`w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition ${
                    isFixed ? "bg-amber-50 border-amber-200 text-gray-700" : "bg-white border-gray-300"
                  } ${errors[key] ? "border-red-400" : ""}`}
                  value={form[key]}
                  onChange={(e) => handleChange(key, e.target.value)}
                  placeholder={isFixed ? (FIXED_DEFAULTS[key] as string) : ""}
                />
              )}
              {errors[key] && (
                <p className="text-red-500 text-xs mt-1">{errors[key]}</p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-2.5 rounded-lg text-sm transition-colors shadow-sm"
        >
          Add Label
        </button>
      </div>
    </form>
  );
}
