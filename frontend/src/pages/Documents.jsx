
import { useEffect, useRef, useState } from "react";
import api from "../services/api";


const categories = [
  "general",
  "bills",
  "receipts",
  "insurance",
  "warranty",
  "legal",
  "personal",
  "other"
];

export default function Documents() {
  const fileInputRef = useRef(null);

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [category, setCategory] = useState("general");

  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/documents");

      const data =
        response.data.documents ||
        response.data.items ||
        response.data;

      setDocuments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to fetch documents"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    setError("");
    setSuccess("");

    if (file.type !== "application/pdf") {
      setError("Only PDF files are allowed.");
      event.target.value = "";
      setSelectedFile(null);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10 MB.");
      event.target.value = "";
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select a PDF document.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setSuccess("");

      const formData = new FormData();

      formData.append("document", selectedFile);
      formData.append("category", category);

      await api.post("/documents/upload", formData);

      setSuccess("Document uploaded successfully.");

      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await fetchDocuments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to upload document"
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (document) => {
    setSelectedDocument(document);
    setShowDeleteModal(true);
    setError("");
    setSuccess("");
  };

  const confirmDelete = async () => {
    if (!selectedDocument) return;

    try {
      setDeleting(true);
      setError("");
      setSuccess("");

      await api.delete(`/documents/${selectedDocument._id}`);

      setDocuments((previous) =>
        previous.filter(
          (doc) => doc._id !== selectedDocument._id
        )
      );

      setSuccess("Document deleted successfully.");

      setShowDeleteModal(false);
      setSelectedDocument(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to delete document"
      );
    } finally {
      setDeleting(false);
    }
  };

  const cancelDelete = () => {
    if (deleting) return;

    setShowDeleteModal(false);
    setSelectedDocument(null);
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "0 KB";

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString();
  };

  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch = (
      doc.originalName || ""
    )
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      filterCategory === "all" ||
      doc.category === filterCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="documents-page">

      <div className="page-header">
        <div>
          <h1>Documents</h1>
          <p>Upload and manage your personal documents.</p>
        </div>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="success-message">
          {success}
        </div>
      )}

      <div className="document-upload-card">

        <div className="upload-icon">
          <span>📄</span>
        </div>

        <div className="upload-content">
          <h2>Upload a Document</h2>

          <p>
            Upload PDF documents to your personal workspace.
          </p>

          <div className="upload-controls">

            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              onChange={handleFileChange}
            />

            <select
              value={category}
              onChange={(event) =>
                setCategory(event.target.value)
              }
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item.charAt(0).toUpperCase() + item.slice(1)}
                </option>
              ))}
            </select>

            <button
              onClick={handleUpload}
              disabled={!selectedFile || uploading}
            >
              {uploading ? "Uploading..." : "Upload Document"}
            </button>

          </div>

          {selectedFile && (
            <p className="selected-file">
              Selected: {selectedFile.name}
            </p>
          )}

          <small>PDF files only. Maximum size: 10 MB.</small>
        </div>
      </div>

      <div className="documents-section">

        <div className="documents-header">
          <div>
            <h2>Your Documents</h2>
            <p>
              {documents.length} document(s) uploaded
            </p>
          </div>
        </div>

        <div className="document-toolbar">

          <input
            type="text"
            placeholder="Search documents..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />

          <select
            value={filterCategory}
            onChange={(event) =>
              setFilterCategory(event.target.value)
            }
          >
            <option value="all">All Categories</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </option>
            ))}
          </select>

        </div>

        {loading ? (
          <div className="document-empty">
            Loading documents...
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="document-empty">
            <h3>No documents found</h3>
            <p>
              Upload a document or change your search filters.
            </p>
          </div>
        ) : (
          <div className="documents-list">

            {filteredDocuments.map((doc) => (
              <div
                className="document-card"
                key={doc._id}
              >

                <div className="document-file-icon">
                  📄
                </div>

                <div className="document-info">

                  <h3>{doc.originalName}</h3>

                  <div className="document-meta">
                    <span>
                      {doc.category || "general"}
                    </span>

                    <span>
                      {formatFileSize(doc.fileSize)}
                    </span>

                    <span>
                      {formatDate(doc.createdAt)}
                    </span>
                  </div>

                  <span
                    className={`document-status ${
                      doc.status || "uploaded"
                    }`}
                  >
                    {doc.status || "uploaded"}
                  </span>

                </div>

                <button
                  className="delete-button"
                  onClick={() => handleDelete(doc)}
                  disabled={deleting}
                >
                  Delete
                </button>

              </div>
            ))}

          </div>
        )}

      </div>

      {showDeleteModal && (
        <div
          className="modal-overlay"
          onClick={cancelDelete}
        >
          <div
            className="confirmation-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="modal-icon">
              🗑️
            </div>

            <h3>Delete Document?</h3>

            <p>
              Are you sure you want to delete
              <strong> {selectedDocument?.originalName}</strong>?
              This action cannot be undone.
            </p>

            <div className="modal-actions">

              <button
                className="cancel-button"
                onClick={cancelDelete}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                className="delete-button"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
