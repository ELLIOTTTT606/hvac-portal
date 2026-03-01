import { Link, Outlet, useLocation } from "react-router-dom";
import { Mail, Snowflake, Upload, Home } from "lucide-react";

export default function Layout() {
  const location = useLocation();

  const navItems = [
    { to: "/", label: "Accueil", icon: Home },
    { to: "/ventes", label: "Force de vente", icon: Mail },
    { to: "/pac", label: "Pôle PAC", icon: Snowflake },
    { to: "/catalogue", label: "Catalogue", icon: Upload },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <nav
        style={{
          width: 250,
          background: "#1a1a2e",
          color: "#fff",
          padding: "20px 0",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ padding: "0 20px 30px", borderBottom: "1px solid #333" }}>
          <h1 style={{ fontSize: 20, margin: 0, fontWeight: 700 }}>HVAC Portal</h1>
          <p style={{ fontSize: 12, color: "#aaa", margin: "5px 0 0" }}>
            Portail interne
          </p>
        </div>

        <div style={{ marginTop: 20 }}>
          {navItems.map(({ to, label, icon: Icon }) => {
            const isActive = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "12px 20px",
                  color: isActive ? "#fff" : "#aaa",
                  textDecoration: "none",
                  background: isActive ? "#16213e" : "transparent",
                  borderLeft: isActive ? "3px solid #e94560" : "3px solid transparent",
                  fontSize: 14,
                  transition: "all 0.2s",
                }}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Main content */}
      <main style={{ flex: 1, background: "#f5f5f5", padding: 30, overflowY: "auto" }}>
        <Outlet />
      </main>
    </div>
  );
}
