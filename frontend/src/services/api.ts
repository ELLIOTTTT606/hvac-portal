import axios from "axios";
import type {
  Client,
  Contact,
  EmailAnalysisResponse,
  Product,
  QuoteCreateResponse,
  QuoteLineItem,
} from "../types";

const api = axios.create({
  baseURL: "/api",
});

// --- Products ---

export async function searchProducts(query: string): Promise<Product[]> {
  const { data } = await api.get("/products/search", { params: { q: query } });
  return data;
}

export async function getAllProducts(): Promise<Product[]> {
  const { data } = await api.get("/products/");
  return data;
}

export async function importCatalog(file: File): Promise<{ message: string; count: number }> {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post("/products/import", formData);
  return data;
}

// --- Email Analysis ---

export async function analyzeEmail(emailContent: string): Promise<EmailAnalysisResponse> {
  const { data } = await api.post("/email/analyze", { email_content: emailContent });
  return data;
}

// --- CRM ---

export async function searchClients(query: string): Promise<Client[]> {
  const { data } = await api.get("/crm/clients/search", { params: { q: query } });
  return data;
}

export async function getClientContacts(clientId: string, query?: string): Promise<Contact[]> {
  const params = query ? { q: query } : {};
  const { data } = await api.get(`/crm/clients/${clientId}/contacts`, { params });
  return data;
}

export async function createQuote(
  clientId: string,
  contactId: string,
  lines: QuoteLineItem[],
  notes?: string
): Promise<QuoteCreateResponse> {
  const { data } = await api.post("/crm/quotes", {
    client_id: clientId,
    contact_id: contactId,
    lines,
    notes,
  });
  return data;
}
