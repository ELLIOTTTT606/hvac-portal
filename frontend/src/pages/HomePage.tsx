import { Link } from "react-router-dom";
import { Mail, Snowflake, Upload } from "lucide-react";

export default function HomePage() {
  const sections = [
    {
      to: "/ventes",
      icon: Mail,
      title: "Force de vente",
      description:
        "Analysez les emails clients, identifiez les produits adaptés et générez des devis automatiquement sur Samoa.",
      color: "#e94560",
    },
    {
      to: "/pac",
      icon: Snowflake,
      title: "Pôle PAC",
      description:
        "Créez des fiches de sélection à partir des documents fournisseur. (Bientôt disponible)",
      color: "#0f3460",
    },
    {
      to: "/catalogue",
      icon: Upload,
      title: "Catalogue",
      description:
        "Importez et gérez le catalogue des 1000 références produits.",
      color: "#533483",
    },
  ];

  return (
    <div>
      <h1 style={{ marginTop: 0, fontSize: 28 }}>Bienvenue sur le portail HVAC</h1>
      <p style={{ color: "#666", fontSize: 16, marginBottom: 40 }}>
        Sélectionnez une section pour commencer.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
        {sections.map(({ to, icon: Icon, title, description, color }) => (
          <Link
            key={to}
            to={to}
            style={{
              background: "#fff",
              borderRadius: 12,
              padding: 30,
              textDecoration: "none",
              color: "inherit",
              boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
              borderTop: `4px solid ${color}`,
              transition: "transform 0.2s, box-shadow 0.2s",
            }}
          >
            <Icon size={36} color={color} />
            <h2 style={{ fontSize: 20, margin: "16px 0 8px" }}>{title}</h2>
            <p style={{ color: "#666", fontSize: 14, lineHeight: 1.6, margin: 0 }}>
              {description}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
