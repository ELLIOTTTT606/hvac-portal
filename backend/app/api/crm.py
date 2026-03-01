import logging

from fastapi import APIRouter, HTTPException

from app.schemas.crm import (
    ClientResponse,
    ContactResponse,
    QuoteCreateRequest,
    QuoteCreateResponse,
)
from app.services.samoa_service import samoa_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/crm", tags=["CRM Samoa"])


@router.get("/clients/search", response_model=list[ClientResponse])
async def search_clients(q: str):
    """Recherche de clients dans Samoa par code ou nom."""
    if len(q) < 2:
        raise HTTPException(status_code=400, detail="La recherche doit contenir au moins 2 caractères")

    try:
        results = await samoa_service.search_clients(q)
        return [
            ClientResponse(
                id=str(c.get("id", "")),
                code=c.get("code", c.get("client_code", "")),
                name=c.get("name", c.get("raison_sociale", "")),
                address=c.get("address", c.get("adresse")),
                phone=c.get("phone", c.get("telephone")),
                email=c.get("email"),
            )
            for c in results
        ]
    except Exception as e:
        logger.error("CRM client search failed: %s", str(e))
        raise HTTPException(status_code=503, detail="Erreur de connexion au CRM Samoa")


@router.get("/clients/{client_id}/contacts", response_model=list[ContactResponse])
async def get_client_contacts(client_id: str, q: str = ""):
    """Liste les contacts d'un client."""
    try:
        results = await samoa_service.search_contacts(client_id, q)
        return [
            ContactResponse(
                id=str(c.get("id", "")),
                first_name=c.get("first_name", c.get("prenom", "")),
                last_name=c.get("last_name", c.get("nom", "")),
                email=c.get("email"),
                phone=c.get("phone", c.get("telephone")),
                role=c.get("role", c.get("fonction")),
            )
            for c in results
        ]
    except Exception as e:
        logger.error("CRM contacts search failed: %s", str(e))
        raise HTTPException(status_code=503, detail="Erreur de connexion au CRM Samoa")


@router.post("/quotes", response_model=QuoteCreateResponse)
async def create_quote(request: QuoteCreateRequest):
    """Créer un devis dans Samoa."""
    if not request.lines:
        raise HTTPException(status_code=400, detail="Le devis doit contenir au moins une ligne")

    try:
        result = await samoa_service.create_quote(request.model_dump())
        return QuoteCreateResponse(
            quote_id=str(result.get("id", "")),
            quote_number=result.get("number", result.get("numero", "")),
            status="created",
            message=f"Devis {result.get('number', result.get('numero', ''))} créé avec succès",
        )
    except Exception as e:
        logger.error("CRM quote creation failed: %s", str(e))
        raise HTTPException(status_code=503, detail="Erreur lors de la création du devis dans Samoa")
