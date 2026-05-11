import React, { useMemo, useState } from "react";
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-react";

const DOCUMENTS = [
  { key: "companyInvoice", label: "Company Invoice" },
  { key: "supplierInvoice", label: "Supplier Invoice" },
  { key: "voucher", label: "Voucher" },
  { key: "orderDocument", label: "Order Document" },
];

const initialFiles = {
  companyInvoice: null,
  supplierInvoice: null,
  voucher: null,
  orderDocument: null,
};

const demoResults = [
  {
    field: "Supplier Name",
    values: ["ABC Traders", "ABC Traders", "ABC Traders", "ABC Traders"],
    status: "match",
  },
  {
    field: "Invoice Number",
    values: ["INV-1024", "INV-1024", "INV-1024", "INV-1024"],
    status: "match",
  },
  {
    field: "Order Number",
    values: ["PO-8891", "PO-8891", "PO-8891", "PO-8890"],
    status: "mismatch",
  },
  {
    field: "Amount",
    values: ["R 12,500.00", "R 12,500.00", "R 12,500.00", "R 12,500.00"],
    status: "match",
  },
  {
    field: "Date",
    values: ["2026-04-11", "2026-04-11", "2026-04-11", ""],
    status: "missing",
  },
];

function StatusBadge({ status }) {
  const base =
    "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium";

  if (status === "match") {
    return (
      <span className={`${base} bg-green-100 text-green-700`}>
        <CheckCircle2 className="h-4 w-4" /> Match
      </span>
    );
  }

  if (status === "mismatch") {
    return (
      <span className={`${base} bg-red-100 text-red-700`}>
        <XCircle className="h-4 w-4" /> Mismatch
      </span>
    );
  }

  return (
    <span className={`${base} bg-amber-100 text-amber-700`}>
      <AlertTriangle className="h-4 w-4" /> Missing
    </span>
  );
}

function UploadCard({ label, file, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-400 hover:shadow-md">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <FileText className="h-4 w-4" />
          {label}
        </div>
        <div className="mt-2 truncate text-xs text-slate-500">
          {file ? file.name : "No file selected"}
        </div>
      </div>

      <div className="ml-4 inline-flex shrink-0 items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-sm font-medium text-white">
        <Upload className="h-4 w-4" />
        Upload
      </div>

      <input
        type="file"
        accept="application/pdf,image/*"
        className="hidden"
        onChange={(e) => onChange(e.target.files?.[0] || null)}
      />
    </label>
  );
}

export default function DocumentCompare() {
  const [files, setFiles] = useState(initialFiles);

  const uploadedCount = useMemo(() => {
    return Object.values(files).filter(Boolean).length;
  }, [files]);

  const summary = useMemo(() => {
    return {
      match: demoResults.filter((item) => item.status === "match").length,
      mismatch: demoResults.filter((item) => item.status === "mismatch").length,
      missing: demoResults.filter((item) => item.status === "missing").length,
    };
  }, []);

  const updateFile = (key, file) => {
    setFiles((prev) => ({
      ...prev,
      [key]: file,
    }));
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Document Validation UI
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Start with the interface first: upload documents on the left, see
              validation results on the right.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm">
              Uploaded: {uploadedCount}/4
            </div>
            <div className="rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-700">
              Matches: {summary.match}
            </div>
            <div className="rounded-full bg-red-100 px-4 py-2 text-sm font-medium text-red-700">
              Mismatches: {summary.mismatch}
            </div>
            <div className="rounded-full bg-amber-100 px-4 py-2 text-sm font-medium text-amber-700">
              Missing: {summary.missing}
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-slate-900">
                Upload Documents
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Add the four documents you want to compare.
              </p>
            </div>

            <div className="space-y-4">
              {DOCUMENTS.map((doc) => (
                <UploadCard
                  key={doc.key}
                  label={doc.label}
                  file={files[doc.key]}
                  onChange={(file) => updateFile(doc.key, file)}
                />
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Validation Results
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  This side will show the comparison output after validation.
                </p>
              </div>

              <button
                type="button"
                className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                Validate Documents
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50 text-left text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Field</th>
                      <th className="px-4 py-3 font-semibold">
                        Company Invoice
                      </th>
                      <th className="px-4 py-3 font-semibold">
                        Supplier Invoice
                      </th>
                      <th className="px-4 py-3 font-semibold">Voucher</th>
                      <th className="px-4 py-3 font-semibold">
                        Order Document
                      </th>
                      <th className="px-4 py-3 font-semibold">Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {demoResults.map((row) => (
                      <tr key={row.field}>
                        <td className="px-4 py-4 font-medium text-slate-900">
                          {row.field}
                        </td>
                        {row.values.map((value, index) => (
                          <td
                            key={`${row.field}-${index}`}
                            className="px-4 py-4 text-slate-600"
                          >
                            {value || "—"}
                          </td>
                        ))}
                        <td className="px-4 py-4">
                          <StatusBadge status={row.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
              Right now this is a UI-first layout with sample validation data.
              Next, we can connect the Validate button to real parsing and
              document comparison logic.
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
