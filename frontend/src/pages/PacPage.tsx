import { Snowflake } from "lucide-react";

export default function PacPage() {
  return (
    <div>
      <h1 style={{ marginTop: 0, fontSize: 24 }}>
        <Snowflake size={24} style={{ marginRight: 8, verticalAlign: "middle" }} />
        Pôle PAC — Fiches de sélection
      </h1>

      <div
        style={{
          background: "#fff",
          borderRadius: 12,
          padding: 40,
          textAlign: "center",
          boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
        }}
      >
        <Snowflake size={64} color="#0f3460" style={{ marginBottom: 16 }} />
        <h2 style={{ fontSize: 20, margin: "0 0 12px" }}>Section en cours de développement</h2>
        <p style={{ color: "#888", fontSize: 15, maxWidth: 500, margin: "0 auto" }}>
          Cette section permettra de créer des fiches de sélection PAC à partir
          des documents Word du fournisseur, avec extraction automatique des
          données techniques (COP, puissances, intensité...).
        </p>
      </div>
    </div>
  );
}
