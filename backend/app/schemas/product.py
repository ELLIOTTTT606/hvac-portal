from pydantic import BaseModel


class ProductBase(BaseModel):
    code: str
    designation: str
    price: float | None = None
    category: str | None = None
    description: str | None = None
    technical_specs: str | None = None


class ProductCreate(ProductBase):
    pass


class ProductResponse(ProductBase):
    id: int

    model_config = {"from_attributes": True}


class ProductSuggestion(BaseModel):
    product: ProductResponse
    relevance_reason: str
