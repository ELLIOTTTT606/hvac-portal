from fastapi import APIRouter, Depends, HTTPException, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.product import ProductResponse
from app.services.product_service import product_service

router = APIRouter(prefix="/products", tags=["Produits"])


@router.get("/", response_model=list[ProductResponse])
async def list_products(db: AsyncSession = Depends(get_db)):
    """Liste tous les produits du catalogue."""
    products = await product_service.get_all(db)
    return products


@router.get("/search", response_model=list[ProductResponse])
async def search_products(q: str, db: AsyncSession = Depends(get_db)):
    """Recherche de produits par code, désignation ou catégorie."""
    if len(q) < 2:
        raise HTTPException(status_code=400, detail="La recherche doit contenir au moins 2 caractères")
    products = await product_service.search(db, q)
    return products


@router.post("/import")
async def import_catalog(file: UploadFile, db: AsyncSession = Depends(get_db)):
    """Import du catalogue produits depuis un fichier Excel ou CSV."""
    if not file.filename:
        raise HTTPException(status_code=400, detail="Aucun fichier fourni")

    allowed_extensions = (".xlsx", ".xls", ".csv")
    if not any(file.filename.lower().endswith(ext) for ext in allowed_extensions):
        raise HTTPException(
            status_code=400,
            detail=f"Format non supporté. Formats acceptés : {', '.join(allowed_extensions)}",
        )

    content = await file.read()
    try:
        count = await product_service.import_from_excel(db, content)
        return {"message": f"{count} produits importés avec succès", "count": count}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
