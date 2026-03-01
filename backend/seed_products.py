"""Script pour injecter les produits de test dans la base de données."""

import asyncio

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import async_session, engine
from app.models.product import Base, Product

SEED_PRODUCTS = [
    {
        "code": "010203",
        "designation": "Aérys Ø125mm",
        "category": "Diffusion",
        "description": "Bouche de soufflage et/ou reprise design",
    },
    {
        "code": "010204",
        "designation": "Boréa Ø125mm",
        "category": "Diffusion",
        "description": "Bouche de soufflage et/ou reprise",
    },
    {
        "code": "010205",
        "designation": "Alizé Ø125mm - 30m³/h",
        "category": "Diffusion",
        "description": "Bouche reprise autoréglable 30m³/h",
    },
    {
        "code": "010206",
        "designation": "Alizé Ø125mm - 45m³/h",
        "category": "Diffusion",
        "description": "Bouche reprise autoréglable 45m³/h",
    },
    {
        "code": "010207",
        "designation": "Alizé Ø125mm - 60m³/h",
        "category": "Diffusion",
        "description": "Bouche reprise autoréglable 60m³/h",
    },
]


async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with async_session() as session:
        session: AsyncSession
        for product_data in SEED_PRODUCTS:
            existing = await session.execute(
                select(Product).where(Product.code == product_data["code"])
            )
            if existing.scalar_one_or_none():
                print(f"  [skip] {product_data['code']} existe déjà")
                continue

            product = Product(**product_data)
            session.add(product)
            print(f"  [+] {product_data['code']} — {product_data['designation']}")

        await session.commit()

    print(f"\nSeed terminé : {len(SEED_PRODUCTS)} références traitées.")


if __name__ == "__main__":
    asyncio.run(seed())
