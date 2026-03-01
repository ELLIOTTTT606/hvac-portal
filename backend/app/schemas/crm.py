from pydantic import BaseModel


class ClientSearchRequest(BaseModel):
    query: str  # Code client ou nom


class ClientResponse(BaseModel):
    id: str
    code: str
    name: str
    address: str | None = None
    phone: str | None = None
    email: str | None = None


class ContactResponse(BaseModel):
    id: str
    first_name: str
    last_name: str
    email: str | None = None
    phone: str | None = None
    role: str | None = None


class QuoteLineItem(BaseModel):
    product_code: str
    designation: str
    quantity: int = 1
    unit_price: float


class QuoteCreateRequest(BaseModel):
    client_id: str
    contact_id: str
    lines: list[QuoteLineItem]
    notes: str | None = None


class QuoteCreateResponse(BaseModel):
    quote_id: str
    quote_number: str
    status: str
    message: str
