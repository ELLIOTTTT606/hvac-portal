import { useState } from "react";
import { Upload, Search, CheckCircle, AlertCircle } from "lucide-react";
import type { Product } from "../types";
import { importCatalog, searchProducts, getAllProducts } from "../services/api";

export default function CataloguePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [importMessage, setImportMessage] = useState("");
  const [importError, setImportError] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setImportMessage("");
    try {
      const result = await importCatalog(file);
      setImportMessage(result.message);
      setImportError(false);
      const all = await getAllProducts();
      setProducts(all);
    } catch {
      setImportMessage("Erreur lors de l'import du catalogue.");
      setImportError(true);
    } finally {
      setUploading(false);
    }
  };

  const handleSearch = async () => {
    if (searchQuery.length < 2) {
      const all = await getAllProducts();
      setProducts(all);
      return;
    }
    const results = await searchProducts(searchQuery);
    setProducts(results);
  };

  return (
    <div>
      <h1 style={{ marginTop: 0, fontSize: 24 }}>
        <Upload size={24} style={{ marginRight: 8, verticalAlign: "middle" }} />
        Gestion du catalogue
      </h1>

      {/* Import */}
      <div style={{ background: "#fff", borderRadius: 12, padding: 24, marginBottom: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
        <h2 style={{ fontSize: 18, marginTop: 0 }}>Importer le catalogue</h2>
        <p style={{ color: "#666", fontSize: 14 }}>
          Formats acceptés : Excel (.xlsx, .xls) ou CSV. Le fichier doit contenir
          au minimum les colonnes <strong>Code</strong> et <strong>Désignation</strong>.
          La colonne <strong>Prix</strong> est optionnelle.
        </p>
        <label
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: "#0f3460",
            color: "#fff",
            borderRadius: 8,
            padding: "10px 24px",
            cursor: "pointer",
            fontSize: 14,
            fontWeight: 600,
            opacity: uploading ? 0.6 : 1,
          }}
        >
          <Upload size={16} />
          {uploading ? "Import en cours..." : "Choisir un fichier"}
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileUpload}
            style={{ display: "none" }}
            disabled={uploading}
          />
        </label>
        {importMessage && (
          <p style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, color: importError ? "#e94560" : "#16a34a" }}>
            {importError ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
            {importMessage}
          </p>
        )}
      </div>

      {/* Search */}
      <div style={{ background: "#fff", borderRadius: 12, padding: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
        <h2 style={{ fontSize: 18, marginTop: 0 }}>Consulter le catalogue</h2>
        <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Rechercher par code, désignation ou catégorie..."
            style={{ flex: 1, padding: "10px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14 }}
          />
          <button
            onClick={handleSearch}
            style={{ background: "#0f3460", color: "#fff", border: "none", borderRadius: 8, padding: "10px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}
          >
            <Search size={16} /> Chercher
          </button>
        </div>

        {products.length > 0 && (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #eee", textAlign: "left" }}>
                <th style={{ padding: 8 }}>Code</th>
                <th style={{ padding: 8 }}>Désignation</th>
                <th style={{ padding: 8 }}>Catégorie</th>
                <th style={{ padding: 8, textAlign: "right" }}>Prix HT</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
                  <td style={{ padding: 8, fontWeight: 600 }}>{p.code}</td>
                  <td style={{ padding: 8 }}>{p.designation}</td>
                  <td style={{ padding: 8, color: "#888" }}>{p.category ?? "—"}</td>
                  <td style={{ padding: 8, textAlign: "right" }}>
                    {p.price ? `${p.price.toFixed(2)} €` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {products.length === 0 && (
          <p style={{ color: "#888", textAlign: "center", padding: 20 }}>
            Aucun produit. Importez votre catalogue ou lancez une recherche.
          </p>
        )}
      </div>
    </div>
  );
}
