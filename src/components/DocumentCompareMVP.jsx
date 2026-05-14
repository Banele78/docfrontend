import React, { useState } from "react";
import {
  Upload,
  FileText,
  Calendar,
  User,
  Hash,
  CreditCard,
  DollarSign,
  Receipt,
  FileCode,
} from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import axios from "axios";

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

async function extractPdfText(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let fullText = "";

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item) => item.str).join(" ");
    fullText += pageText + "\n";
  }

  return fullText;
}

export default function DocumentCompareMVP() {
  const [fileName, setFileName] = useState("");
  const [rawText, setRawText] = useState("");
  const [parsedData, setParsedData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = async (file) => {
    if (!file) return;

    setLoading(true);
    setError("");
    setFileName(file.name);

    try {
      const text = await extractPdfText(file);
      setRawText(text);

      if (!text || text.trim().length === 0) {
        setError("No text found in the PDF.");
        return;
      }

      const formData = new FormData();
      formData.append("file", file);

      const response = await axios.post(
        "https://f227-105-214-0-210.ngrok-free.app/api/invoices/parse",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      setParsedData(response.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to process document.");
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get service fees total
  const getServiceFeesTotal = () => {
    if (!parsedData?.serviceFees) return null;
    if (typeof parsedData.serviceFees === "object") {
      return parsedData.serviceFees.total;
    }
    return parsedData.serviceFees;
  };

  // Helper function to get service fees items
  const getServiceFeesItems = () => {
    if (!parsedData?.serviceFees) return [];
    if (
      typeof parsedData.serviceFees === "object" &&
      parsedData.serviceFees.items
    ) {
      return parsedData.serviceFees.items;
    }
    return [];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 p-6">
      <div className="mx-auto max-w-7xl gap-6 space-y-6">
        {/* Header */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            📄 Invoice Parser
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Upload a PDF invoice to automatically extract key information
          </p>

          <label className="mt-6 flex cursor-pointer items-center justify-between rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 transition-all hover:border-slate-400 hover:bg-slate-100">
            <div>
              <div className="flex items-center gap-2 text-lg font-medium text-slate-900">
                <FileText className="h-5 w-5" />
                Company Invoice
              </div>
              <div className="mt-2 text-sm text-slate-500">
                {fileName || "Click to upload or drag and drop PDF file"}
              </div>
            </div>

            <div className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-all hover:bg-slate-800">
              <span className="inline-flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Upload PDF
              </span>
            </div>

            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => handleUpload(e.target.files?.[0])}
            />
          </label>

          {loading && (
            <div className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-700">
              ⏳ Processing invoice...
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              ❌ {error}
            </div>
          )}
        </div>

        {/* Extracted Fields Section */}
        {parsedData && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-xl font-bold text-slate-900">
              📊 Extracted Invoice Data
            </h2>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {/* Traveller Name */}
              <FieldCard
                icon={<User className="h-5 w-5" />}
                label="Traveller Name"
                value={parsedData.travellerName}
                color="blue"
              />

              {/* Date Range */}
              <FieldCard
                icon={<Calendar className="h-5 w-5" />}
                label="Date Range"
                value={
                  parsedData.dateRange
                    ? `${parsedData.dateRange.start} → ${parsedData.dateRange.end}`
                    : null
                }
                color="green"
              />

              {/* Service Type */}
              <FieldCard
                icon={<Receipt className="h-5 w-5" />}
                label="Service Type"
                value={parsedData.serviceType}
                color="purple"
              />

              {/* Order Number */}
              <FieldCard
                icon={<Hash className="h-5 w-5" />}
                label="Order Number"
                value={parsedData.orderNumber}
                color="orange"
              />

              {/* Voucher Number */}
              <FieldCard
                icon={<CreditCard className="h-5 w-5" />}
                label="Voucher Number"
                value={parsedData.voucherNumber}
                color="pink"
              />

              {/* Currency */}
              <FieldCard
                icon={<DollarSign className="h-5 w-5" />}
                label="Currency"
                value={parsedData.currency}
                color="gray"
              />

              {/* Base Amount */}
              <FieldCard
                icon={<DollarSign className="h-5 w-5" />}
                label="Base Amount"
                value={
                  parsedData.baseAmount
                    ? `${parsedData.currency || ""} ${parsedData.baseAmount}`
                    : null
                }
                color="emerald"
              />

              {/* Service Fees - Now showing breakdown directly */}
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 transition-all hover:shadow-md">
                <div className="flex items-center gap-2 mb-3">
                  <div className="text-amber-600">
                    <DollarSign className="h-5 w-5" />
                  </div>
                  <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                    Service Fees
                  </div>
                </div>

                {/* Total Amount */}
                <div className="text-base font-semibold text-slate-900 mb-3">
                  Total:{" "}
                  {getServiceFeesTotal()
                    ? `${parsedData.currency || ""} ${getServiceFeesTotal()}`
                    : "—"}
                </div>

                {/* Breakdown of individual fees */}
                {getServiceFeesItems().length > 0 && (
                  <div className="space-y-2 border-t border-amber-200 pt-3">
                    <div className="text-xs font-medium text-slate-600 mb-2">
                      Breakdown:
                    </div>
                    {getServiceFeesItems().map((fee, index) => (
                      <div key={index} className="text-xs">
                        <div className="flex justify-between items-start gap-2">
                          <span className="text-slate-700 flex-1">
                            {fee.description}
                          </span>
                          <span className="text-amber-700 font-medium whitespace-nowrap">
                            {parsedData.currency} {fee.amount}
                          </span>
                        </div>
                        {fee.traveller &&
                          fee.traveller !== parsedData.travellerName && (
                            <div className="text-slate-500 text-xs mt-0.5">
                              👤 {fee.traveller}
                            </div>
                          )}
                        {fee.date && (
                          <div className="text-slate-400 text-xs mt-0.5">
                            📅 {fee.date}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Total Amount */}
              <FieldCard
                icon={<DollarSign className="h-5 w-5" />}
                label="Total Amount"
                value={
                  parsedData.totalAmount
                    ? `${parsedData.currency || ""} ${parsedData.totalAmount}`
                    : null
                }
                color="red"
                highlight
              />
            </div>

            {/* Summary Section */}
            {(parsedData.baseAmount ||
              getServiceFeesTotal() ||
              parsedData.totalAmount) && (
              <div className="mt-6 rounded-2xl bg-gradient-to-r from-slate-50 to-slate-100 p-4">
                <h3 className="mb-3 text-sm font-semibold text-slate-700">
                  💰 Amount Summary
                </h3>
                <div className="space-y-2 text-sm">
                  {parsedData.baseAmount && (
                    <div className="flex justify-between">
                      <span className="text-slate-600">Base Amount:</span>
                      <span className="font-medium">
                        {parsedData.currency} {parsedData.baseAmount}
                      </span>
                    </div>
                  )}

                  {/* Show individual fee breakdown in summary */}
                  {getServiceFeesItems().length > 0 && (
                    <div className="pl-4 space-y-1">
                      {getServiceFeesItems().map((fee, index) => (
                        <div
                          key={index}
                          className="flex justify-between text-xs"
                        >
                          <span className="text-slate-500">
                            └ {fee.description}
                          </span>
                          <span className="text-slate-600">
                            {parsedData.currency} {fee.amount}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {getServiceFeesTotal() && (
                    <div className="flex justify-between">
                      <span className="text-slate-600">
                        Service Fees Total:
                      </span>
                      <span className="font-medium">
                        {parsedData.currency} {getServiceFeesTotal()}
                      </span>
                    </div>
                  )}

                  {parsedData.baseAmount && getServiceFeesTotal() && (
                    <div className="flex justify-between border-t border-slate-200 pt-2">
                      <span className="font-semibold text-slate-700">
                        Calculated Total:
                      </span>
                      <span className="font-semibold text-slate-700">
                        {parsedData.currency}{" "}
                        {(
                          parseFloat(parsedData.baseAmount) +
                          parseFloat(getServiceFeesTotal())
                        ).toFixed(2)}
                      </span>
                    </div>
                  )}

                  {parsedData.totalAmount && (
                    <div className="flex justify-between border-t border-slate-200 pt-2">
                      <span className="font-bold text-slate-900">
                        Invoice Total:
                      </span>
                      <span className="font-bold text-slate-900">
                        {parsedData.currency} {parsedData.totalAmount}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Raw Text Section */}
        {(rawText || parsedData) && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <FileCode className="h-4 w-4" />
                Raw Text Preview
              </h3>
              {parsedData && (
                <button
                  onClick={() => navigator.clipboard.writeText(rawText)}
                  className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-600 transition-all hover:bg-slate-200"
                >
                  Copy to Clipboard
                </button>
              )}
            </div>
            <div className="max-h-80 overflow-auto rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs font-mono text-slate-600">
              <pre className="whitespace-pre-wrap">
                {parsedData?.rawText || rawText || "No text extracted yet."}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function FieldCard({ icon, label, value, color = "blue", highlight = false }) {
  const colorClasses = {
    blue: "border-blue-200 bg-blue-50",
    green: "border-green-200 bg-green-50",
    purple: "border-purple-200 bg-purple-50",
    orange: "border-orange-200 bg-orange-50",
    pink: "border-pink-200 bg-pink-50",
    gray: "border-gray-200 bg-gray-50",
    emerald: "border-emerald-200 bg-emerald-50",
    amber: "border-amber-200 bg-amber-50",
    red: "border-red-200 bg-red-50",
  };

  const iconColorClasses = {
    blue: "text-blue-600",
    green: "text-green-600",
    purple: "text-purple-600",
    orange: "text-orange-600",
    pink: "text-pink-600",
    gray: "text-gray-600",
    emerald: "text-emerald-600",
    amber: "text-amber-600",
    red: "text-red-600",
  };

  return (
    <div
      className={`rounded-2xl border p-4 transition-all hover:shadow-md ${colorClasses[color]} ${highlight ? "ring-2 ring-red-400 ring-offset-2" : ""}`}
    >
      <div className="flex items-center gap-2">
        <div className={iconColorClasses[color]}>{icon}</div>
        <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">
          {label}
        </div>
      </div>
      <div
        className={`mt-2 text-base font-semibold text-slate-900 ${highlight ? "text-lg" : ""}`}
      >
        {value || "—"}
      </div>
    </div>
  );
}
