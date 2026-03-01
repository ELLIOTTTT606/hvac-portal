export interface Product {
  id: number;
  code: string;
  designation: string;
  price: number | null;
  category: string | null;
  description: string | null;
  technical_specs: string | null;
}

export interface ClientNeed {
  description: string;
  category: string | null;
}

export interface EmailAnalysisResponse {
  summary: string;
  client_needs: ClientNeed[];
  suggested_product_codes: string[];
  raw_analysis: string;
}

export interface Client {
  id: string;
  code: string;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
}

export interface Contact {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  role: string | null;
}

export interface QuoteLineItem {
  product_code: string;
  designation: string;
  quantity: number;
  unit_price: number;
}

export interface QuoteCreateResponse {
  quote_id: string;
  quote_number: string;
  status: string;
  message: string;
}
