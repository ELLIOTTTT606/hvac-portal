from pydantic import BaseModel


class EmailAnalysisRequest(BaseModel):
    email_content: str


class ClientNeed(BaseModel):
    description: str
    category: str | None = None


class EmailAnalysisResponse(BaseModel):
    summary: str
    client_needs: list[ClientNeed]
    suggested_product_codes: list[str]
    raw_analysis: str
