import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import SalesPage from "./pages/SalesPage";
import PacPage from "./pages/PacPage";
import CataloguePage from "./pages/CataloguePage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/ventes" element={<SalesPage />} />
          <Route path="/pac" element={<PacPage />} />
          <Route path="/catalogue" element={<CataloguePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
