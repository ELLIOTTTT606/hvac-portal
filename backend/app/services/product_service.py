import io
import logging

import pandas as pd
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.product import Product

logger = logging.getLogger(__name__)


class ProductService:
    async def import_from_excel(self, db: AsyncSession, file_content: bytes) -> int:
        """Import products from an Excel or CSV file."""
        try:
            df = pd.read_excel(io.BytesIO(file_content))
        except Exception:
            df = pd.read_csv(io.BytesIO(file_content))

        # Normalize column names
        col_map = {}
        for col in df.columns:
            col_lower = col.lower().strip()
            if col_lower in ("code", "code article", "ref", "référence", "reference"):
                col_map[col] = "code"
            elif col_lower in ("désignation", "designation", "nom", "libellé", "libelle", "description"):
                col_map[col] = "designation"
            elif col_lower in ("prix", "price", "prix ht", "tarif", "prix unitaire"):
                col_map[col] = "price"
            elif col_lower in ("catégorie", "categorie", "category", "famille"):
                col_map[col] = "category"

        df = df.rename(columns=col_map)

        if "code" not in df.columns or "designation" not in df.columns:
            raise ValueError(
                "Le fichier doit contenir au minimum les colonnes 'Code' et 'Désignation'. "
                f"Colonnes trouvées : {list(df.columns)}"
            )

        count = 0
        for _, row in df.iterrows():
            code = str(row["code"]).strip()
            if not code or code == "nan":
                continue

            existing = await db.execute(select(Product).where(Product.code == code))
            product = existing.scalar_one_or_none()

            if product:
                product.designation = str(row["designation"])
                product.price = float(row["price"]) if "price" in row and pd.notna(row.get("price")) else product.price
                product.category = str(row["category"]) if "category" in row and pd.notna(row.get("category")) else product.category
            else:
                product = Product(
                    code=code,
                    designation=str(row["designation"]),
                    price=float(row["price"]) if "price" in row and pd.notna(row.get("price")) else None,
                    category=str(row["category"]) if "category" in row and pd.notna(row.get("category")) else None,
                )
                db.add(product)

            count += 1

        await db.commit()
        logger.info("Imported %d products", count)
        return count

    async def search(self, db: AsyncSession, query: str, limit: int = 20) -> list[Product]:
        """Search products by code, designation, or category."""
        pattern = f"%{query}%"
        stmt = (
            select(Product)
            .where(
                or_(
                    Product.code.ilike(pattern),
                    Product.designation.ilike(pattern),
                    Product.category.ilike(pattern),
                )
            )
            .limit(limit)
        )
        result = await db.execute(stmt)
        return list(result.scalars().all())

    async def get_all(self, db: AsyncSession) -> list[Product]:
        """Get all products."""
        result = await db.execute(select(Product))
        return list(result.scalars().all())

    async def get_catalog_summary(self, db: AsyncSession) -> str:
        """Get a text summary of the catalog for LLM context."""
        products = await self.get_all(db)
        if not products:
            return "Le catalogue est vide."

        lines = []
        for p in products:
            line = f"- {p.code} | {p.designation}"
            if p.category:
                line += f" | Catégorie: {p.category}"
            if p.price:
                line += f" | Prix: {p.price}€"
            if p.description:
                line += f" | {p.description}"
            lines.append(line)

        return "\n".join(lines)

    async def find_by_codes(self, db: AsyncSession, codes: list[str]) -> list[Product]:
        """Find products by a list of codes."""
        stmt = select(Product).where(Product.code.in_(codes))
        result = await db.execute(stmt)
        return list(result.scalars().all())

    async def find_by_keywords(self, db: AsyncSession, keywords: list[str]) -> list[Product]:
        """Find products matching any of the given keywords."""
        conditions = []
        for kw in keywords:
            pattern = f"%{kw}%"
            conditions.append(Product.designation.ilike(pattern))
            conditions.append(Product.category.ilike(pattern))
            conditions.append(Product.code.ilike(pattern))
            conditions.append(Product.description.ilike(pattern))

        if not conditions:
            return []

        stmt = select(Product).where(or_(*conditions)).limit(50)
        result = await db.execute(stmt)
        return list(result.scalars().all())


product_service = ProductService()
