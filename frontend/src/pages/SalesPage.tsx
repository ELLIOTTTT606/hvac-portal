import { useState } from "react";
import {
  Mail,
  Search,
  FileText,
  Loader2,
  CheckCircle,
  AlertCircle,
  Trash2,
  Plus,
  Minus,
} from "lucide-react";
import type {
  Client,
  Contact,
  EmailAnalysisResponse,
  Product,
  QuoteLineItem,
} from "../types";
import {
  analyzeEmail,
  searchClients,
  searchProducts,
  getClientContacts,
  createQuote,
} from "../services/api";

type Step = "email" | "products" | "client" | "quote";

export default function SalesPage() {
  const [currentStep, setCurrentStep] = useState<Step>("email");

  // Email
  const [emailContent, setEmailContent] = useState("");
  const [analysis, setAnalysis] = useState<EmailAnalysisResponse | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState("");

  // Products
  const [suggestedProducts, setSuggestedProducts] = useState<Product[]>([]);
  const [productSearch, setProductSearch] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<QuoteLineItem[]>([]);

  // Client
  const [clientQuery, setClientQuery] = useState("");
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  // Quote
  const [quoteNotes, setQuoteNotes] = useState("");
  const [creating, setCreating] = useState(false);
  const [quoteResult, setQuoteResult] = useState<string | null>(null);

  // --- Email Analysis ---
  const handleAnalyze = async () => {
    if (!emailContent.trim()) return;
    setAnalyzing(true);
    setAnalysisError("");
    try {
      const result = await analyzeEmail(emailContent);
      setAnalysis(result);

      // Auto-fetch suggested products
      if (result.suggested_product_codes.length > 0) {
        const products: Product[] = [];
        for (const code of result.suggested_product_codes) {
          const found = await searchProducts(code);
          products.push(...found);
        }
        // Deduplicate
        const unique = products.filter(
          (p, i, arr) => arr.findIndex((x) => x.id === p.id) === i
        );
        setSuggestedProducts(unique);
      }

      setCurrentStep("products");
    } catch {
      setAnalysisError(
        "Erreur lors de l'analyse. Vérifiez qu'Ollama est démarré."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  // --- Product Search ---
  const handleProductSearch = async () => {
    if (productSearch.length < 2) return;
    const results = await searchProducts(productSearch);
    setSearchResults(results);
  };

  const addProduct = (product: Product) => {
    if (selectedProducts.find((p) => p.product_code === product.code)) return;
    setSelectedProducts([
      ...selectedProducts,
      {
        product_code: product.code,
        designation: product.designation,
        quantity: 1,
        unit_price: product.price ?? 0,
      },
    ]);
  };

  const removeProduct = (code: string) => {
    setSelectedProducts(selectedProducts.filter((p) => p.product_code !== code));
  };

  const updateQuantity = (code: string, delta: number) => {
    setSelectedProducts(
      selectedProducts.map((p) =>
        p.product_code === code
          ? { ...p, quantity: Math.max(1, p.quantity + delta) }
          : p
      )
    );
  };

  // --- Client Search ---
  const handleClientSearch = async () => {
    if (clientQuery.length < 2) return;
    const results = await searchClients(clientQuery);
    setClients(results);
  };

  const selectClient = async (client: Client) => {
    setSelectedClient(client);
    const contactList = await getClientContacts(client.id);
    setContacts(contactList);
    setSelectedContact(null);
  };

  // --- Quote Creation ---
  const handleCreateQuote = async () => {
    if (!selectedClient || !selectedContact || selectedProducts.length === 0) return;
    setCreating(true);
    try {
      const result = await createQuote(
        selectedClient.id,
        selectedContact.id,
        selectedProducts,
        quoteNotes || undefined
      );
      setQuoteResult(result.message);
    } catch {
      setQuoteResult("Erreur lors de la création du devis.");
    } finally {
      setCreating(false);
    }
  };

  const totalHT = selectedProducts.reduce(
    (sum, p) => sum + p.unit_price * p.quantity,
    0
  );

  // --- Styles ---
  const card: React.CSSProperties = {
    background: "#fff",
    borderRadius: 12,
    padding: 24,
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
    marginBottom: 24,
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "10px 14px",
    border: "1px solid #ddd",
    borderRadius: 8,
    fontSize: 14,
    boxSizing: "border-box",
  };

  const btnPrimary: React.CSSProperties = {
    background: "#e94560",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "10px 24px",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
  };

  const btnSecondary: React.CSSProperties = {
    ...btnPrimary,
    background: "#0f3460",
  };

  const stepIndicator = (step: Step, label: string, stepNum: number) => {
    const steps: Step[] = ["email", "products", "client", "quote"];
    const currentIdx = steps.indexOf(currentStep);
    const thisIdx = steps.indexOf(step);
    const isActive = currentIdx >= thisIdx;

    return (
      <div
        onClick={() => thisIdx <= currentIdx && setCurrentStep(step)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          cursor: thisIdx <= currentIdx ? "pointer" : "default",
          opacity: isActive ? 1 : 0.4,
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: isActive ? "#e94560" : "#ddd",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
            fontSize: 14,
          }}
        >
          {stepNum}
        </div>
        <span style={{ fontWeight: isActive ? 600 : 400, fontSize: 14 }}>{label}</span>
      </div>
    );
  };

  return (
    <div>
      <h1 style={{ marginTop: 0, fontSize: 24 }}>
        <Mail size={24} style={{ marginRight: 8, verticalAlign: "middle" }} />
        Force de vente — Assistant devis
      </h1>

      {/* Step Indicator */}
      <div
        style={{
          display: "flex",
          gap: 32,
          marginBottom: 30,
          padding: "16px 20px",
          background: "#fff",
          borderRadius: 12,
          boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
        }}
      >
        {stepIndicator("email", "Email client", 1)}
        <div style={{ borderLeft: "2px solid #eee", height: 32 }} />
        {stepIndicator("products", "Produits", 2)}
        <div style={{ borderLeft: "2px solid #eee", height: 32 }} />
        {stepIndicator("client", "Client & Contact", 3)}
        <div style={{ borderLeft: "2px solid #eee", height: 32 }} />
        {stepIndicator("quote", "Devis", 4)}
      </div>

      {/* Step 1: Email */}
      {currentStep === "email" && (
        <div style={card}>
          <h2 style={{ fontSize: 18, marginTop: 0 }}>
            1. Collez ou glissez l'email du client
          </h2>
          <textarea
            value={emailContent}
            onChange={(e) => setEmailContent(e.target.value)}
            placeholder="Collez ici le contenu de l'email du client..."
            style={{
              ...inputStyle,
              minHeight: 200,
              resize: "vertical",
              fontFamily: "inherit",
            }}
          />
          {analysisError && (
            <p style={{ color: "#e94560", display: "flex", alignItems: "center", gap: 8 }}>
              <AlertCircle size={16} /> {analysisError}
            </p>
          )}
          <div style={{ marginTop: 16 }}>
            <button
              onClick={handleAnalyze}
              disabled={!emailContent.trim() || analyzing}
              style={{
                ...btnPrimary,
                opacity: !emailContent.trim() || analyzing ? 0.6 : 1,
              }}
            >
              {analyzing ? <Loader2 size={16} className="spin" /> : <Search size={16} />}
              {analyzing ? "Analyse en cours..." : "Analyser l'email"}
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Products */}
      {currentStep === "products" && (
        <div>
          {/* Analysis results */}
          {analysis && (
            <div style={card}>
              <h2 style={{ fontSize: 18, marginTop: 0 }}>Résultat de l'analyse</h2>
              <div
                style={{
                  background: "#f0f7ff",
                  borderRadius: 8,
                  padding: 16,
                  marginBottom: 16,
                }}
              >
                <strong>Résumé :</strong>
                <p style={{ margin: "8px 0 0" }}>{analysis.summary}</p>
              </div>
              {analysis.client_needs.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <strong>Besoins identifiés :</strong>
                  <ul style={{ margin: "8px 0", paddingLeft: 20 }}>
                    {analysis.client_needs.map((need, i) => (
                      <li key={i}>
                        {need.description}
                        {need.category && (
                          <span
                            style={{
                              background: "#e0e7ff",
                              borderRadius: 4,
                              padding: "2px 8px",
                              fontSize: 12,
                              marginLeft: 8,
                            }}
                          >
                            {need.category}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Suggested products */}
          {suggestedProducts.length > 0 && (
            <div style={card}>
              <h2 style={{ fontSize: 18, marginTop: 0 }}>Produits suggérés par l'IA</h2>
              <div style={{ display: "grid", gap: 8 }}>
                {suggestedProducts.map((product) => (
                  <div
                    key={product.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "12px 16px",
                      background: "#f8f9fa",
                      borderRadius: 8,
                      border: "1px solid #eee",
                    }}
                  >
                    <div>
                      <strong>{product.code}</strong> — {product.designation}
                      {product.price && (
                        <span style={{ color: "#666", marginLeft: 12 }}>
                          {product.price.toFixed(2)} €
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => addProduct(product)}
                      style={{
                        ...btnSecondary,
                        padding: "6px 16px",
                        fontSize: 13,
                      }}
                    >
                      <Plus size={14} /> Ajouter
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Manual search */}
          <div style={card}>
            <h2 style={{ fontSize: 18, marginTop: 0 }}>
              Rechercher un produit manuellement
            </h2>
            <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleProductSearch()}
                placeholder="Code, désignation ou catégorie..."
                style={{ ...inputStyle, flex: 1 }}
              />
              <button onClick={handleProductSearch} style={btnSecondary}>
                <Search size={16} /> Chercher
              </button>
            </div>
            {searchResults.length > 0 && (
              <div style={{ display: "grid", gap: 8 }}>
                {searchResults.map((product) => (
                  <div
                    key={product.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "10px 14px",
                      background: "#fafafa",
                      borderRadius: 8,
                      border: "1px solid #eee",
                    }}
                  >
                    <div>
                      <strong>{product.code}</strong> — {product.designation}
                      {product.price && (
                        <span style={{ color: "#888", marginLeft: 8 }}>
                          {product.price.toFixed(2)} €
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => addProduct(product)}
                      style={{
                        ...btnSecondary,
                        padding: "6px 14px",
                        fontSize: 13,
                      }}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Selected products */}
          {selectedProducts.length > 0 && (
            <div style={card}>
              <h2 style={{ fontSize: 18, marginTop: 0 }}>
                Produits sélectionnés ({selectedProducts.length})
              </h2>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #eee", textAlign: "left" }}>
                    <th style={{ padding: 8 }}>Code</th>
                    <th style={{ padding: 8 }}>Désignation</th>
                    <th style={{ padding: 8, textAlign: "center" }}>Qté</th>
                    <th style={{ padding: 8, textAlign: "right" }}>P.U. HT</th>
                    <th style={{ padding: 8, textAlign: "right" }}>Total HT</th>
                    <th style={{ padding: 8 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {selectedProducts.map((line) => (
                    <tr
                      key={line.product_code}
                      style={{ borderBottom: "1px solid #f0f0f0" }}
                    >
                      <td style={{ padding: 8, fontWeight: 600 }}>{line.product_code}</td>
                      <td style={{ padding: 8 }}>{line.designation}</td>
                      <td
                        style={{
                          padding: 8,
                          textAlign: "center",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 8,
                        }}
                      >
                        <button
                          onClick={() => updateQuantity(line.product_code, -1)}
                          style={{
                            background: "none",
                            border: "1px solid #ddd",
                            borderRadius: 4,
                            cursor: "pointer",
                            padding: "2px 6px",
                          }}
                        >
                          <Minus size={12} />
                        </button>
                        {line.quantity}
                        <button
                          onClick={() => updateQuantity(line.product_code, 1)}
                          style={{
                            background: "none",
                            border: "1px solid #ddd",
                            borderRadius: 4,
                            cursor: "pointer",
                            padding: "2px 6px",
                          }}
                        >
                          <Plus size={12} />
                        </button>
                      </td>
                      <td style={{ padding: 8, textAlign: "right" }}>
                        {line.unit_price.toFixed(2)} €
                      </td>
                      <td style={{ padding: 8, textAlign: "right", fontWeight: 600 }}>
                        {(line.unit_price * line.quantity).toFixed(2)} €
                      </td>
                      <td style={{ padding: 8 }}>
                        <button
                          onClick={() => removeProduct(line.product_code)}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#e94560",
                            cursor: "pointer",
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr style={{ borderTop: "2px solid #333" }}>
                    <td colSpan={4} style={{ padding: 8, fontWeight: 700, textAlign: "right" }}>
                      Total HT :
                    </td>
                    <td style={{ padding: 8, fontWeight: 700, textAlign: "right" }}>
                      {totalHT.toFixed(2)} €
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
              <div style={{ marginTop: 16, textAlign: "right" }}>
                <button
                  onClick={() => setCurrentStep("client")}
                  style={btnPrimary}
                >
                  Sélectionner le client →
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 3: Client & Contact */}
      {currentStep === "client" && (
        <div>
          <div style={card}>
            <h2 style={{ fontSize: 18, marginTop: 0 }}>
              3. Sélectionner le client
            </h2>
            <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
              <input
                type="text"
                value={clientQuery}
                onChange={(e) => setClientQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleClientSearch()}
                placeholder="Code client ou nom..."
                style={{ ...inputStyle, flex: 1 }}
              />
              <button onClick={handleClientSearch} style={btnSecondary}>
                <Search size={16} /> Chercher
              </button>
            </div>

            {clients.length > 0 && (
              <div style={{ display: "grid", gap: 8 }}>
                {clients.map((client) => (
                  <div
                    key={client.id}
                    onClick={() => selectClient(client)}
                    style={{
                      padding: "12px 16px",
                      background:
                        selectedClient?.id === client.id ? "#e0e7ff" : "#fafafa",
                      borderRadius: 8,
                      border:
                        selectedClient?.id === client.id
                          ? "2px solid #0f3460"
                          : "1px solid #eee",
                      cursor: "pointer",
                    }}
                  >
                    <strong>{client.code}</strong> — {client.name}
                    {client.address && (
                      <span style={{ color: "#888", marginLeft: 12, fontSize: 13 }}>
                        {client.address}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Contacts */}
          {selectedClient && (
            <div style={card}>
              <h2 style={{ fontSize: 18, marginTop: 0 }}>
                Contacts de {selectedClient.name}
              </h2>
              {contacts.length === 0 ? (
                <p style={{ color: "#888" }}>Aucun contact trouvé pour ce client.</p>
              ) : (
                <div style={{ display: "grid", gap: 8 }}>
                  {contacts.map((contact) => (
                    <div
                      key={contact.id}
                      onClick={() => setSelectedContact(contact)}
                      style={{
                        padding: "12px 16px",
                        background:
                          selectedContact?.id === contact.id
                            ? "#e0e7ff"
                            : "#fafafa",
                        borderRadius: 8,
                        border:
                          selectedContact?.id === contact.id
                            ? "2px solid #0f3460"
                            : "1px solid #eee",
                        cursor: "pointer",
                      }}
                    >
                      <strong>
                        {contact.first_name} {contact.last_name}
                      </strong>
                      {contact.role && (
                        <span style={{ color: "#888", marginLeft: 12, fontSize: 13 }}>
                          {contact.role}
                        </span>
                      )}
                      {contact.email && (
                        <span style={{ color: "#888", marginLeft: 12, fontSize: 13 }}>
                          {contact.email}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {selectedContact && (
                <div style={{ marginTop: 16, textAlign: "right" }}>
                  <button
                    onClick={() => setCurrentStep("quote")}
                    style={btnPrimary}
                  >
                    Générer le devis →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Step 4: Quote */}
      {currentStep === "quote" && (
        <div style={card}>
          <h2 style={{ fontSize: 18, marginTop: 0 }}>
            <FileText
              size={20}
              style={{ marginRight: 8, verticalAlign: "middle" }}
            />
            4. Récapitulatif du devis
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 24,
              marginBottom: 24,
            }}
          >
            <div>
              <h3 style={{ fontSize: 14, color: "#888", margin: "0 0 8px" }}>Client</h3>
              <p style={{ margin: 0, fontWeight: 600 }}>
                {selectedClient?.code} — {selectedClient?.name}
              </p>
            </div>
            <div>
              <h3 style={{ fontSize: 14, color: "#888", margin: "0 0 8px" }}>Contact</h3>
              <p style={{ margin: 0, fontWeight: 600 }}>
                {selectedContact?.first_name} {selectedContact?.last_name}
              </p>
            </div>
          </div>

          <h3 style={{ fontSize: 16, margin: "0 0 12px" }}>
            Lignes du devis ({selectedProducts.length})
          </h3>
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 20 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #eee", textAlign: "left" }}>
                <th style={{ padding: 8 }}>Code</th>
                <th style={{ padding: 8 }}>Désignation</th>
                <th style={{ padding: 8, textAlign: "center" }}>Qté</th>
                <th style={{ padding: 8, textAlign: "right" }}>P.U. HT</th>
                <th style={{ padding: 8, textAlign: "right" }}>Total HT</th>
              </tr>
            </thead>
            <tbody>
              {selectedProducts.map((line) => (
                <tr key={line.product_code} style={{ borderBottom: "1px solid #f0f0f0" }}>
                  <td style={{ padding: 8 }}>{line.product_code}</td>
                  <td style={{ padding: 8 }}>{line.designation}</td>
                  <td style={{ padding: 8, textAlign: "center" }}>{line.quantity}</td>
                  <td style={{ padding: 8, textAlign: "right" }}>
                    {line.unit_price.toFixed(2)} €
                  </td>
                  <td style={{ padding: 8, textAlign: "right", fontWeight: 600 }}>
                    {(line.unit_price * line.quantity).toFixed(2)} €
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ borderTop: "2px solid #333" }}>
                <td colSpan={4} style={{ padding: 8, fontWeight: 700, textAlign: "right" }}>
                  Total HT :
                </td>
                <td style={{ padding: 8, fontWeight: 700, textAlign: "right", fontSize: 18 }}>
                  {totalHT.toFixed(2)} €
                </td>
              </tr>
            </tfoot>
          </table>

          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 14, fontWeight: 600 }}>
              Notes (optionnel) :
            </label>
            <textarea
              value={quoteNotes}
              onChange={(e) => setQuoteNotes(e.target.value)}
              placeholder="Notes internes pour le devis..."
              style={{ ...inputStyle, minHeight: 80, resize: "vertical", marginTop: 8 }}
            />
          </div>

          {quoteResult && (
            <div
              style={{
                padding: 16,
                borderRadius: 8,
                background: quoteResult.includes("Erreur") ? "#fef2f2" : "#f0fdf4",
                marginBottom: 16,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              {quoteResult.includes("Erreur") ? (
                <AlertCircle size={20} color="#e94560" />
              ) : (
                <CheckCircle size={20} color="#16a34a" />
              )}
              {quoteResult}
            </div>
          )}

          <button
            onClick={handleCreateQuote}
            disabled={creating}
            style={{
              ...btnPrimary,
              fontSize: 16,
              padding: "12px 32px",
              opacity: creating ? 0.6 : 1,
            }}
          >
            {creating ? (
              <Loader2 size={18} className="spin" />
            ) : (
              <FileText size={18} />
            )}
            {creating ? "Création en cours..." : "Créer le devis sur Samoa"}
          </button>
        </div>
      )}
    </div>
  );
}
