import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const CONTRACT_TYPES = [
  "Offer Letter",
  "Job Contract",
  "Rental Contract",
  "Freelance Contract",
];

const FIELD_LABELS = {
  ownerName: "Owner Name",
  ownerAddress: "Owner Address",
  recipientName: "Recipient Name",
  propertyAddress: "Property Address",
  rentAmount: "Monthly Rent",
  duration: "Lease Duration",
  state: "Jurisdiction State",
  companyName: "Company Name",
  projectScope: "Project Scope",
  deliverables: "Deliverables",
  paymentTerms: "Payment Terms",
  position: "Position",
  startDate: "Start Date",
  compensation: "Compensation",
  workingHours: "Working Hours",
};

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/jpg"]);

const ContractForm = ({ defaultType = "Offer Letter" }) => {
  const [searchParams] = useSearchParams();
  const urlType = searchParams.get("type");
  const normalizedInitialType = CONTRACT_TYPES.includes(urlType) ? urlType : defaultType;

  const [type, setType] = useState(normalizedInitialType);
  const [fields, setFields] = useState({
    // Company fields
    companyName: "",
    companyAddress: "",
    logoImage: "",
    signatureImage: "",
    // Owner fields
    ownerName: "",
    ownerAddress: "",
    ownerSignature: "",
    // Tenant/Recipient fields
    recipientName: "",
    tenantSignature: "",
    // Employment fields
    position: "",
    location: "",
    startDate: "",
    workingDays: "",
    workingHours: "",
    compensation: "",
    benefits: "",
    // Rental fields
    propertyAddress: "",
    rentAmount: "",
    duration: "",
    securityDeposit: "",
    utilities: "",
    state: "",
    // Freelance fields
    projectScope: "",
    deliverables: "",
    paymentTerms: "",
    revisions: "",
    // Common fields
    additionalTerms: "",
  });
  const [contract, setContract] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [documentUrl, setDocumentUrl] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [activeTab, setActiveTab] = useState("preview");
  const [serverStatus, setServerStatus] = useState({ checked: false, online: true, apiKeyConfigured: true });

  // Sync contract type when URL query parameter changes
  useEffect(() => {
    if (urlType && CONTRACT_TYPES.includes(urlType)) {
      setType(urlType);
      setContract("");
      setDocumentUrl("");
      setDownloadUrl("");
      setActiveTab("preview");
      setError("");
    }
  }, [urlType]);

  // Check backend health & API key configuration status
  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE_URL}/health`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("Unhealthy"))))
      .then((data) => {
        if (!cancelled) {
          setServerStatus({
            checked: true,
            online: true,
            apiKeyConfigured: data.apiKeyConfigured !== false,
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setServerStatus({
            checked: true,
            online: false,
            apiKeyConfigured: false,
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleTypeChange = (e) => {
    setType(e.target.value);
    setContract("");
    setDocumentUrl("");
    setDownloadUrl("");
    setActiveTab("preview");
    setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFields((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleImageUpload = (e, fieldName) => {
    const file = e.target.files?.[0];
    if (!file) {
      setFields((prev) => ({ ...prev, [fieldName]: "" }));
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setError("Please upload PNG or JPEG images only for logos and signatures.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setError("Image file size must be 5 MB or less.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFields((prev) => ({ ...prev, [fieldName]: reader.result }));
      setError("");
    };
    reader.readAsDataURL(file);
  };

  const getRequiredFields = () => {
    switch (type) {
      case "Rental Contract":
        return [
          "ownerName",
          "ownerAddress",
          "recipientName",
          "propertyAddress",
          "rentAmount",
          "duration",
        ];
      case "Freelance Contract":
        return [
          "companyName",
          "recipientName",
          "projectScope",
          "deliverables",
          "paymentTerms",
        ];
      default: // Offer Letter & Job Contract
        return [
          "companyName",
          "recipientName",
          "position",
          "startDate",
          "compensation",
          "workingHours",
        ];
    }
  };

  const validateForm = () => {
    const requiredFields = getRequiredFields();
    const missingFields = requiredFields.filter(
      (field) => !fields[field] || !String(fields[field]).trim()
    );

    if (missingFields.length > 0) {
      const readable = missingFields.map((field) => FIELD_LABELS[field] || field);
      setError(`Please fill in all required fields: ${readable.join(", ")}`);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/generate-contract`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ type, fields }),
      });

      let data = {};
      try {
        data = await response.json();
      } catch {
        // Response body wasn't JSON
      }

      if (!response.ok) {
        const message = data.error || data.details || `Server error: ${response.status}`;
        throw new Error(message);
      }

      if (data.error) {
        throw new Error(data.error);
      }

      setContract(data.contract || "");
      setActiveTab("generated");

      if (data.fileUrl) {
        setDocumentUrl(`${API_BASE_URL}${data.fileUrl}`);
      }
      if (data.downloadUrl) {
        setDownloadUrl(`${API_BASE_URL}${data.downloadUrl}`);
      } else if (data.fileUrl) {
        setDownloadUrl(`${API_BASE_URL}${data.fileUrl}`);
      }
    } catch (err) {
      if (err.name === "TypeError" && /fetch/i.test(err.message)) {
        setError(
          `Cannot reach the backend server at ${API_BASE_URL}. Please make sure the server is running.`
        );
      } else {
        setError(err.message || "Failed to generate contract");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    const targetUrl = downloadUrl || documentUrl;
    if (!targetUrl) return;

    const fileName = targetUrl.split("/").pop() || "contract.pdf";
    try {
      const response = await fetch(targetUrl);
      if (!response.ok) {
        throw new Error("Failed to download document");
      }
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch {
      // Fallback: open directly in a new tab
      window.open(documentUrl || targetUrl, "_blank", "noopener,noreferrer");
    }
  };

  const generatePreview = () => {
    if (!fields.recipientName) {
      return "Enter recipient details to see preview";
    }

    let previewContent = "";

    switch (type) {
      case "Offer Letter":
        previewContent = `Dear ${fields.recipientName},

We are pleased to offer you the position of ${fields.position || "[Position]"} at ${fields.companyName || "[Company Name]"}.

Start Date: ${fields.startDate || "[Start Date]"}
Working Hours: ${fields.workingHours || "[Working Hours]"}
Compensation: ${fields.compensation || "[Compensation]"}
${fields.benefits ? `\nBenefits: ${fields.benefits}` : ""}
${fields.additionalTerms ? `\nAdditional Terms: ${fields.additionalTerms}` : ""}

We look forward to welcoming you to our team.

Sincerely,
${fields.companyName || "[Company Name]"}`;
        break;

      case "Rental Contract":
        previewContent = `RENTAL AGREEMENT

BETWEEN:
${fields.ownerName || "[Owner Name]"} (Landlord)
${fields.ownerAddress || "[Owner Address]"}

AND:
${fields.recipientName || "[Tenant Name]"} (Tenant)

PROPERTY:
${fields.propertyAddress || "[Property Address]"}

TERMS:
${fields.startDate ? `Start Date: ${fields.startDate}\n` : ""}Rent Amount: ${fields.rentAmount || "[Rent Amount]"}
Duration: ${fields.duration || "[Duration]"}
${fields.securityDeposit ? `Security Deposit: ${fields.securityDeposit}\n` : ""}${fields.utilities ? `Utilities Included: ${fields.utilities}\n` : ""}${fields.state ? `Jurisdiction State: ${fields.state}\n` : ""}${fields.additionalTerms ? `Additional Terms: ${fields.additionalTerms}` : ""}`;
        break;

      case "Freelance Contract":
        previewContent = `FREELANCE AGREEMENT

BETWEEN:
${fields.companyName || "[Company Name]"} (Client)
${fields.companyAddress || "[Company Address]"}

AND:
${fields.recipientName || "[Freelancer Name]"} (Freelancer)

PROJECT DETAILS:
${fields.projectScope || "[Project Scope]"}

DELIVERABLES:
${fields.deliverables || "[Deliverables]"}

PAYMENT TERMS:
${fields.paymentTerms || "[Payment Terms]"}
${fields.revisions ? `\nRevision Policy: ${fields.revisions}` : ""}
${fields.additionalTerms ? `\nAdditional Terms: ${fields.additionalTerms}` : ""}`;
        break;

      case "Job Contract":
        previewContent = `JOB CONTRACT

BETWEEN:
${fields.companyName || "[Company Name]"} (Employer)
${fields.companyAddress || "[Company Address]"}

AND:
${fields.recipientName || "[Employee Name]"} (Employee)

POSITION: ${fields.position || "[Position]"}
${fields.location ? `Location: ${fields.location}\n` : ""}Start Date: ${fields.startDate || "[Start Date]"}
${fields.duration ? `Duration: ${fields.duration}\n` : ""}Working Hours: ${fields.workingHours || "[Working Hours]"}
${fields.workingDays ? `Working Days: ${fields.workingDays}\n` : ""}
COMPENSATION:
${fields.compensation || "[Compensation]"}
${fields.benefits ? `Benefits: ${fields.benefits}\n` : ""}${fields.additionalTerms ? `\nAdditional Terms: ${fields.additionalTerms}` : ""}`;
        break;

      default:
        previewContent = "Select a valid contract type to see preview";
    }

    return previewContent;
  };

  const inputClass =
    "w-full mt-1 px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent";
  const fileInputClass =
    "w-full mt-1 px-3 py-2 border border-gray-200 rounded-md bg-gray-50 cursor-pointer hover:bg-blue-50 hover:border-blue-600 transition-colors";
  const textareaClass =
    "w-full mt-1 px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent h-24 resize-y";
  const sectionCardClass =
    "mb-6 p-6 bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow transition-shadow";
  const sectionHeadingClass =
    "mt-0 mb-4 text-blue-600 text-xl font-semibold border-b-2 border-gray-200 pb-2";

  const renderFields = () => {
    switch (type) {
      case "Rental Contract":
        return (
          <>
            <div className={sectionCardClass}>
              <h3 className={sectionHeadingClass}>Owner Information</h3>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Owner Name*
                  <input
                    className={inputClass}
                    name="ownerName"
                    value={fields.ownerName}
                    onChange={handleChange}
                    placeholder="Full legal name"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Owner Address*
                  <input
                    className={inputClass}
                    name="ownerAddress"
                    value={fields.ownerAddress}
                    onChange={handleChange}
                    placeholder="Complete address"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Owner Signature (PNG/JPEG)
                  <input
                    className={fileInputClass}
                    type="file"
                    name="ownerSignature"
                    onChange={(e) => handleImageUpload(e, "ownerSignature")}
                    accept="image/png,image/jpeg"
                  />
                </label>
              </div>
            </div>
            <div className={sectionCardClass}>
              <h3 className={sectionHeadingClass}>Property Information</h3>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Property Address*
                  <input
                    className={inputClass}
                    name="propertyAddress"
                    value={fields.propertyAddress}
                    onChange={handleChange}
                    placeholder="Complete property address"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Lease Start Date
                  <input
                    className={inputClass}
                    name="startDate"
                    type="date"
                    value={fields.startDate}
                    onChange={handleChange}
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Monthly Rent*
                  <input
                    className={inputClass}
                    name="rentAmount"
                    value={fields.rentAmount}
                    onChange={handleChange}
                    placeholder="e.g., ₹25,000"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Lease Duration*
                  <input
                    className={inputClass}
                    name="duration"
                    value={fields.duration}
                    onChange={handleChange}
                    placeholder="e.g., 11 months"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Security Deposit
                  <input
                    className={inputClass}
                    name="securityDeposit"
                    value={fields.securityDeposit}
                    onChange={handleChange}
                    placeholder="e.g., ₹50,000"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Utilities Included
                  <input
                    className={inputClass}
                    name="utilities"
                    value={fields.utilities}
                    onChange={handleChange}
                    placeholder="e.g., Water, Electricity"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Jurisdiction State
                  <input
                    className={inputClass}
                    name="state"
                    value={fields.state}
                    onChange={handleChange}
                    placeholder="e.g., Maharashtra, California"
                  />
                </label>
              </div>
            </div>
            <div className={sectionCardClass}>
              <h3 className={sectionHeadingClass}>Tenant Signature</h3>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Tenant Signature (PNG/JPEG)
                  <input
                    className={fileInputClass}
                    type="file"
                    name="tenantSignature"
                    onChange={(e) => handleImageUpload(e, "tenantSignature")}
                    accept="image/png,image/jpeg"
                  />
                </label>
              </div>
            </div>
          </>
        );

      case "Freelance Contract":
        return (
          <>
            <div className={sectionCardClass}>
              <h3 className={sectionHeadingClass}>Company Information</h3>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Company Name*
                  <input
                    className={inputClass}
                    name="companyName"
                    value={fields.companyName}
                    onChange={handleChange}
                    placeholder="Legal company name"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Company Address
                  <input
                    className={inputClass}
                    name="companyAddress"
                    value={fields.companyAddress}
                    onChange={handleChange}
                    placeholder="Complete company address"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Company Logo (PNG/JPEG)
                  <input
                    className={fileInputClass}
                    type="file"
                    name="logoImage"
                    onChange={(e) => handleImageUpload(e, "logoImage")}
                    accept="image/png,image/jpeg"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Authorized Signature (PNG/JPEG)
                  <input
                    className={fileInputClass}
                    type="file"
                    name="signatureImage"
                    onChange={(e) => handleImageUpload(e, "signatureImage")}
                    accept="image/png,image/jpeg"
                  />
                </label>
              </div>
            </div>
            <div className={sectionCardClass}>
              <h3 className={sectionHeadingClass}>Project Details</h3>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Project Scope*
                  <textarea
                    className={textareaClass}
                    name="projectScope"
                    value={fields.projectScope}
                    onChange={handleChange}
                    placeholder="Detailed description of the project scope"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Deliverables*
                  <textarea
                    className={textareaClass}
                    name="deliverables"
                    value={fields.deliverables}
                    onChange={handleChange}
                    placeholder="List all deliverables"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Payment Terms*
                  <textarea
                    className={textareaClass}
                    name="paymentTerms"
                    value={fields.paymentTerms}
                    onChange={handleChange}
                    placeholder="Payment schedule and terms"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Revision Policy
                  <textarea
                    className={textareaClass}
                    name="revisions"
                    value={fields.revisions}
                    onChange={handleChange}
                    placeholder="Number of revisions included"
                  />
                </label>
              </div>
            </div>
          </>
        );

      default: // Offer Letter & Job Contract
        return (
          <>
            <div className={sectionCardClass}>
              <h3 className={sectionHeadingClass}>Company Information</h3>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Company Name*
                  <input
                    className={inputClass}
                    name="companyName"
                    value={fields.companyName}
                    onChange={handleChange}
                    placeholder="Legal company name"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Company Address
                  <input
                    className={inputClass}
                    name="companyAddress"
                    value={fields.companyAddress}
                    onChange={handleChange}
                    placeholder="Complete company address"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Company Logo (PNG/JPEG)
                  <input
                    className={fileInputClass}
                    type="file"
                    name="logoImage"
                    onChange={(e) => handleImageUpload(e, "logoImage")}
                    accept="image/png,image/jpeg"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Authorized Signature (PNG/JPEG)
                  <input
                    className={fileInputClass}
                    type="file"
                    name="signatureImage"
                    onChange={(e) => handleImageUpload(e, "signatureImage")}
                    accept="image/png,image/jpeg"
                  />
                </label>
              </div>
            </div>
            <div className={sectionCardClass}>
              <h3 className={sectionHeadingClass}>Employment Details</h3>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Position*
                  <input
                    className={inputClass}
                    name="position"
                    value={fields.position}
                    onChange={handleChange}
                    placeholder="Job title or role"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Office Location
                  <input
                    className={inputClass}
                    name="location"
                    value={fields.location}
                    onChange={handleChange}
                    placeholder="Work location"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Start Date*
                  <input
                    className={inputClass}
                    name="startDate"
                    value={fields.startDate}
                    onChange={handleChange}
                    type="date"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Duration
                  <input
                    className={inputClass}
                    name="duration"
                    value={fields.duration}
                    onChange={handleChange}
                    placeholder="e.g., 6 months, 1 year"
                  />
                </label>
              </div>
            </div>
            <div className={sectionCardClass}>
              <h3 className={sectionHeadingClass}>Work Schedule</h3>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Working Days
                  <input
                    className={inputClass}
                    name="workingDays"
                    value={fields.workingDays}
                    onChange={handleChange}
                    placeholder="e.g., Monday to Friday"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Working Hours*
                  <input
                    className={inputClass}
                    name="workingHours"
                    value={fields.workingHours}
                    onChange={handleChange}
                    placeholder="e.g., 9:00 AM to 6:00 PM"
                  />
                </label>
              </div>
            </div>
            <div className={sectionCardClass}>
              <h3 className={sectionHeadingClass}>Compensation</h3>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Compensation*
                  <input
                    className={inputClass}
                    name="compensation"
                    value={fields.compensation}
                    onChange={handleChange}
                    placeholder="e.g., ₹75,000 per month"
                  />
                </label>
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Benefits
                  <textarea
                    className={textareaClass}
                    name="benefits"
                    value={fields.benefits}
                    onChange={handleChange}
                    placeholder="List all benefits, one per line"
                  />
                </label>
              </div>
            </div>
          </>
        );
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 bg-gray-100 min-h-screen text-left rounded-lg">
      {serverStatus.checked && !serverStatus.online && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md text-red-700">
          Backend server is not reachable at <code>{API_BASE_URL}</code>. Start the server using{" "}
          <code>Start-Pactify.bat</code> or <code>npm start</code> inside <code>app/server</code>.
        </div>
      )}
      {serverStatus.checked && serverStatus.online && !serverStatus.apiKeyConfigured && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-300 rounded-md text-amber-800">
          <strong>Setup needed:</strong> Add a valid <code>GEMINI_API_KEY</code> to{" "}
          <code>app/server/.env</code> and restart the server to generate contracts with AI.
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Form Section - Left Side */}
        <div className="lg:w-1/2 w-full">
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
            <div className="mb-6">
              <label className="block mb-2 font-medium">
                Document Type
                <select
                  className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent bg-white"
                  value={type}
                  onChange={handleTypeChange}
                >
                  {CONTRACT_TYPES.map((contractType) => (
                    <option key={contractType} value={contractType}>
                      {contractType}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className={sectionCardClass}>
              <h3 className={sectionHeadingClass}>Recipient Information</h3>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Recipient Name*
                  <input
                    className={inputClass}
                    name="recipientName"
                    value={fields.recipientName}
                    onChange={handleChange}
                    placeholder="Full name of recipient"
                  />
                </label>
              </div>
            </div>

            {renderFields()}

            <div className={sectionCardClass}>
              <h3 className={sectionHeadingClass}>Additional Terms</h3>
              <div className="mb-4">
                <label className="block mb-1 font-medium">
                  Additional Terms &amp; Conditions
                  <textarea
                    className={textareaClass}
                    name="additionalTerms"
                    value={fields.additionalTerms}
                    onChange={handleChange}
                    rows="4"
                  />
                </label>
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md text-red-600">
                {error}
              </div>
            )}

            <div className="flex flex-wrap gap-4">
              <button
                type="submit"
                className="px-6 py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                disabled={loading}
              >
                {loading ? "Generating..." : "Generate Contract"}
              </button>

              {(downloadUrl || documentUrl) && (
                <button
                  type="button"
                  onClick={handleDownload}
                  className="px-6 py-3 bg-green-600 text-white font-medium rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2 transition-colors cursor-pointer"
                >
                  Download PDF
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Preview Section - Right Side */}
        <div className="lg:w-1/2 w-full">
          <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200 lg:sticky lg:top-6 flex flex-col max-h-[85vh]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4 border-b-2 border-gray-200 pb-2">
              <h2 className="text-2xl font-bold text-blue-600">
                {activeTab === "generated" && contract ? "Generated Contract" : "Document Preview"}
              </h2>
              {contract && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab("preview")}
                    className={`px-3 py-1 rounded text-sm font-medium cursor-pointer transition-colors ${
                      activeTab === "preview"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}
                  >
                    Live Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("generated")}
                    className={`px-3 py-1 rounded text-sm font-medium cursor-pointer transition-colors ${
                      activeTab === "generated"
                        ? "bg-blue-600 text-white"
                        : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}
                  >
                    Generated Contract
                  </button>
                </div>
              )}
            </div>
            <div className="bg-gray-50 p-4 rounded-md border border-gray-200 flex-1 overflow-y-auto whitespace-pre-wrap font-mono text-sm">
              {activeTab === "generated" && contract ? contract : generatePreview()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContractForm;
