export interface LabelData {
  productTitle: string;
  vertical: string;
  fsn: string;
  mrp: string;
  brandName: string;
  modelNumber: string;
  mfgAddress: string;
  billingAddress: string;
  customerCareNo: string;
  countryOfOrigin: string;
  mfgMonth: string;
}

export const FIXED_DEFAULTS: Partial<LabelData> = {
  brandName: "Haus and Kinder",
  mfgAddress: "801, Jay Antariksh, Thakur House, Andheri East, Mumbai– 400059",
  billingAddress: "801, Jay Antariksh, Thakur House, Andheri East, Mumbai– 400059",
  customerCareNo: "+91-8291957666",
  countryOfOrigin: "India",
};

export const EMPTY_LABEL: LabelData = {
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

export const COLUMN_HEADERS: Record<keyof LabelData, string> = {
  productTitle: "Product Title",
  vertical: "Vertical",
  fsn: "FSN",
  mrp: "MRP",
  brandName: "Brand Name",
  modelNumber: "Model Number",
  mfgAddress: "Mfg. Address",
  billingAddress: "Billing Address",
  customerCareNo: "Customer Care No",
  countryOfOrigin: "Country of Origin",
  mfgMonth: "Mfg. Month",
};
