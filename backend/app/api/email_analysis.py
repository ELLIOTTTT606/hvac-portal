import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.email_analysis import EmailAnalysisRequest, EmailAnalysisResponse
from app.services.llm_service import llm_service
from app.services.product_service import product_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/email", tags=["Analyse Email"])


@router.post("/analyze", response_model=EmailAnalysisResponse)
async def analyze_email(request: EmailAnalysisRequest, db: AsyncSession = Depends(get_db)):
    """Analyse un email client et suggère des produits adaptés."""
    if not request.email_content.strip():
        raise HTTPException(status_code=400, detail="Le contenu de l'email est vide")

    # Get catalog context for the LLM
    catalog_summary = await product_service.get_catalog_summary(db)

    # Analyze with LLM
    try:
        analysis = await llm_service.analyze_email(request.email_content, catalog_summary)
    except Exception as e:
        logger.error("Email analysis failed: %s", str(e))
        raise HTTPException(
            status_code=503,
            detail="Le service d'analyse IA est indisponible. Vérifiez qu'Ollama est démarré.",
        )

    # Find matching products from keywords
    keywords = analysis.get("suggested_product_keywords", [])
    matched_products = await product_service.find_by_keywords(db, keywords)
    product_codes = [p.code for p in matched_products]

    return EmailAnalysisResponse(
        summary=analysis.get("summary", ""),
        client_needs=[
            {"description": n["description"], "category": n.get("category")}
            for n in analysis.get("client_needs", [])
        ],
        suggested_product_codes=product_codes,
        raw_analysis=str(analysis),
    )
