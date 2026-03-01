"""Script pour injecter les produits de test dans la base de données."""

import asyncio

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import async_session, engine
from app.models.product import Base, Product

SEED_PRODUCTS = [
    # ── Diffusion ──────────────────────────────────────────────
    {
        "code": "010203",
        "designation": "Aérys Ø125mm",
        "category": "Diffusion",
        "price": 25.50,
        "description": "Bouche de soufflage et/ou reprise design pour ventilation",
    },
    {
        "code": "010204",
        "designation": "Boréa Ø125mm",
        "category": "Diffusion",
        "price": 22.00,
        "description": "Bouche de soufflage et/ou reprise",
    },
    {
        "code": "010205",
        "designation": "Alizé Ø125mm - 30m³/h",
        "category": "Diffusion",
        "price": 18.90,
        "description": "Bouche reprise autoréglable 30m³/h",
    },
    {
        "code": "010206",
        "designation": "Alizé Ø125mm - 45m³/h",
        "category": "Diffusion",
        "price": 19.90,
        "description": "Bouche reprise autoréglable 45m³/h",
    },
    {
        "code": "010207",
        "designation": "Alizé Ø125mm - 60m³/h",
        "category": "Diffusion",
        "price": 21.50,
        "description": "Bouche reprise autoréglable 60m³/h",
    },
    {
        "code": "010210",
        "designation": "Diffuseur plafonnier 600x600",
        "category": "Diffusion",
        "price": 89.00,
        "description": "Diffuseur à jet hélicoïdal pour faux plafond modulaire",
    },
    {
        "code": "010211",
        "designation": "Grille de reprise alu 400x200",
        "category": "Diffusion",
        "price": 35.00,
        "description": "Grille de reprise en aluminium avec ailettes fixes",
    },
    # ── Ventilation ────────────────────────────────────────────
    {
        "code": "020101",
        "designation": "VMC Simple Flux T3/T7",
        "category": "Ventilation",
        "price": 320.00,
        "description": "Caisson VMC simple flux autoréglable pour logement T3 à T7",
    },
    {
        "code": "020102",
        "designation": "VMC Double Flux Haut Rendement",
        "category": "Ventilation",
        "price": 1850.00,
        "description": "Centrale VMC double flux avec échangeur enthalpique haut rendement 92%",
    },
    {
        "code": "020103",
        "designation": "VMC Hygroréglable Type B",
        "category": "Ventilation",
        "price": 450.00,
        "description": "Caisson VMC hygroréglable basse consommation type B pour habitat",
    },
    {
        "code": "020104",
        "designation": "Extracteur centrifuge EC 250",
        "category": "Ventilation",
        "price": 280.00,
        "description": "Ventilateur extracteur centrifuge à moteur EC basse consommation Ø250mm",
    },
    {
        "code": "020105",
        "designation": "Extracteur hélicoïde mural Ø150",
        "category": "Ventilation",
        "price": 65.00,
        "description": "Ventilateur hélicoïde mural pour extraction salle de bain WC cuisine",
    },
    {
        "code": "020106",
        "designation": "Caisson de ventilation C4 2000m³/h",
        "category": "Ventilation",
        "price": 1200.00,
        "description": "Caisson de ventilation tertiaire débit 2000 m³/h pour immeuble bureaux",
    },
    {
        "code": "020107",
        "designation": "Récupérateur de chaleur air/air",
        "category": "Ventilation",
        "price": 2400.00,
        "description": "Récupérateur de chaleur sur air extrait rendement 85% pour bâtiment tertiaire",
    },
    # ── Climatisation ─────────────────────────────────────────
    {
        "code": "030101",
        "designation": "Split mural réversible 2.5 kW",
        "category": "Climatisation",
        "price": 890.00,
        "description": "Climatiseur split mural réversible chaud froid 2.5 kW R32 classe A++",
    },
    {
        "code": "030102",
        "designation": "Split mural réversible 3.5 kW",
        "category": "Climatisation",
        "price": 1100.00,
        "description": "Climatiseur split mural réversible chaud froid 3.5 kW R32 classe A++",
    },
    {
        "code": "030103",
        "designation": "Split mural réversible 5.0 kW",
        "category": "Climatisation",
        "price": 1450.00,
        "description": "Climatiseur split mural réversible chaud froid 5 kW R32 classe A+",
    },
    {
        "code": "030104",
        "designation": "Cassette 4 voies 7.1 kW",
        "category": "Climatisation",
        "price": 2200.00,
        "description": "Climatiseur cassette encastrable 4 voies plafond 7.1 kW pour bureau commerce",
    },
    {
        "code": "030105",
        "designation": "Gainable compact 5 kW",
        "category": "Climatisation",
        "price": 1800.00,
        "description": "Climatiseur gainable compact faux plafond 5 kW réversible silencieux",
    },
    {
        "code": "030106",
        "designation": "Multi-split bi-split 2x2.5 kW",
        "category": "Climatisation",
        "price": 1950.00,
        "description": "Système multi-split bi-split 2 unités intérieures 2.5 kW R32",
    },
    {
        "code": "030107",
        "designation": "Multi-split tri-split 3x2.5 kW",
        "category": "Climatisation",
        "price": 2800.00,
        "description": "Système multi-split tri-split 3 unités intérieures murales 2.5 kW R32",
    },
    {
        "code": "030108",
        "designation": "Unité extérieure VRV/VRF 28 kW",
        "category": "Climatisation",
        "price": 8500.00,
        "description": "Unité extérieure système VRV VRF à débit réfrigérant variable 28 kW tertiaire",
    },
    {
        "code": "030109",
        "designation": "Console UFE 3.5 kW",
        "category": "Climatisation",
        "price": 1350.00,
        "description": "Unité intérieure console sol réversible 3.5 kW pour remplacement radiateur",
    },
    # ── Chauffage ──────────────────────────────────────────────
    {
        "code": "040101",
        "designation": "Radiateur électrique 1500W",
        "category": "Chauffage",
        "price": 180.00,
        "description": "Radiateur panneau rayonnant électrique 1500W avec thermostat digital",
    },
    {
        "code": "040102",
        "designation": "Convecteur mural 1000W",
        "category": "Chauffage",
        "price": 95.00,
        "description": "Convecteur électrique mural 1000W silencieux pour chambre bureau",
    },
    {
        "code": "040103",
        "designation": "Plancher chauffant eau 10m²",
        "category": "Chauffage",
        "price": 350.00,
        "description": "Kit plancher chauffant hydraulique eau chaude 10m² avec collecteur",
    },
    {
        "code": "040104",
        "designation": "Aérotherme eau chaude 12 kW",
        "category": "Chauffage",
        "price": 680.00,
        "description": "Aérotherme à eau chaude soufflant 12 kW pour atelier entrepôt garage",
    },
    {
        "code": "040105",
        "designation": "Rideau d'air chaud 1m",
        "category": "Chauffage",
        "price": 520.00,
        "description": "Rideau d'air chaud électrique 1 mètre pour porte entrée commerce magasin",
    },
    {
        "code": "040106",
        "designation": "Chaudière gaz murale 24 kW",
        "category": "Chauffage",
        "price": 1200.00,
        "description": "Chaudière gaz condensation murale 24 kW chauffage et eau chaude sanitaire",
    },
    {
        "code": "040107",
        "designation": "Radiateur à inertie 2000W",
        "category": "Chauffage",
        "price": 350.00,
        "description": "Radiateur électrique à inertie fonte 2000W programmable connecté",
    },
    # ── PAC (Pompe à chaleur) ─────────────────────────────────
    {
        "code": "050101",
        "designation": "PAC Air/Eau 8 kW Monobloc",
        "category": "PAC",
        "price": 5200.00,
        "description": "Pompe à chaleur air eau monobloc 8 kW chauffage plancher radiateur R32",
    },
    {
        "code": "050102",
        "designation": "PAC Air/Eau 12 kW Split",
        "category": "PAC",
        "price": 7800.00,
        "description": "Pompe à chaleur air eau split 12 kW chauffage ECS plancher chauffant R32",
    },
    {
        "code": "050103",
        "designation": "PAC Air/Air Monosplit 3.5 kW",
        "category": "PAC",
        "price": 1200.00,
        "description": "Pompe à chaleur air air réversible monosplit 3.5 kW mural R32",
    },
    {
        "code": "050104",
        "designation": "PAC Eau/Eau Géothermique 10 kW",
        "category": "PAC",
        "price": 12000.00,
        "description": "Pompe à chaleur géothermique eau eau 10 kW pour plancher chauffant",
    },
    {
        "code": "050105",
        "designation": "Ballon thermodynamique 270L",
        "category": "PAC",
        "price": 1800.00,
        "description": "Chauffe-eau thermodynamique pompe à chaleur 270 litres eau chaude sanitaire ECS",
    },
    # ── Régulation ─────────────────────────────────────────────
    {
        "code": "060101",
        "designation": "Thermostat d'ambiance programmable",
        "category": "Régulation",
        "price": 85.00,
        "description": "Thermostat ambiance programmable filaire hebdomadaire chauffage climatisation",
    },
    {
        "code": "060102",
        "designation": "Thermostat connecté WiFi",
        "category": "Régulation",
        "price": 180.00,
        "description": "Thermostat intelligent connecté WiFi pilotage smartphone chauffage clim",
    },
    {
        "code": "060103",
        "designation": "Régulateur CTA modulant",
        "category": "Régulation",
        "price": 650.00,
        "description": "Régulateur pour centrale de traitement d'air CTA modulant PID",
    },
    {
        "code": "060104",
        "designation": "Sonde de température gaine",
        "category": "Régulation",
        "price": 42.00,
        "description": "Sonde de température à plonger dans gaine d'air ventilation CTA",
    },
    {
        "code": "060105",
        "designation": "Sonde CO2 d'ambiance",
        "category": "Régulation",
        "price": 195.00,
        "description": "Sonde de qualité d'air CO2 ambiance pour pilotage ventilation DCV",
    },
    {
        "code": "060106",
        "designation": "Vanne 3 voies motorisée DN25",
        "category": "Régulation",
        "price": 220.00,
        "description": "Vanne 3 voies motorisée DN25 pour régulation eau chaude batterie CTA",
    },
    # ── Gaines et conduits ─────────────────────────────────────
    {
        "code": "070101",
        "designation": "Gaine alu flexible Ø125 - 6m",
        "category": "Gaine",
        "price": 15.00,
        "description": "Gaine aluminium souple flexible diamètre 125mm longueur 6m ventilation",
    },
    {
        "code": "070102",
        "designation": "Gaine alu flexible Ø160 - 6m",
        "category": "Gaine",
        "price": 18.50,
        "description": "Gaine aluminium souple flexible diamètre 160mm longueur 6m ventilation",
    },
    {
        "code": "070103",
        "designation": "Conduit rigide galva Ø200 - 1m",
        "category": "Gaine",
        "price": 12.00,
        "description": "Conduit rigide acier galvanisé spiralé diamètre 200mm longueur 1m",
    },
    {
        "code": "070104",
        "designation": "Gaine isolée phonique Ø125 - 6m",
        "category": "Gaine",
        "price": 38.00,
        "description": "Gaine isolée acoustique phonique diamètre 125mm longueur 6m insonorisée",
    },
    {
        "code": "070105",
        "designation": "Plénum de raccordement 3 piquages",
        "category": "Gaine",
        "price": 55.00,
        "description": "Plénum collecteur de raccordement 3 piquages Ø125 pour VMC double flux",
    },
    {
        "code": "070106",
        "designation": "Manchette souple anti-vibratile Ø200",
        "category": "Gaine",
        "price": 28.00,
        "description": "Manchette souple anti-vibratile raccordement ventilateur diamètre 200mm",
    },
    # ── Filtration ─────────────────────────────────────────────
    {
        "code": "080101",
        "designation": "Filtre à poches G4 287x592x600",
        "category": "Filtration",
        "price": 32.00,
        "description": "Filtre à poches classe G4 pré-filtre grossier pour CTA centrale traitement air",
    },
    {
        "code": "080102",
        "designation": "Filtre à poches F7 287x592x600",
        "category": "Filtration",
        "price": 48.00,
        "description": "Filtre à poches classe F7 filtre fin pour CTA centrale traitement air",
    },
    {
        "code": "080103",
        "designation": "Filtre HEPA H13 610x610x292",
        "category": "Filtration",
        "price": 180.00,
        "description": "Filtre absolu HEPA H13 haute efficacité pour salle blanche laboratoire hôpital",
    },
    {
        "code": "080104",
        "designation": "Caisson filtre à charbon actif",
        "category": "Filtration",
        "price": 320.00,
        "description": "Caisson de filtration charbon actif désodorisation traitement odeurs ventilation",
    },
    # ── Accessoires ────────────────────────────────────────────
    {
        "code": "090101",
        "designation": "Clapet coupe-feu Ø125",
        "category": "Accessoires",
        "price": 75.00,
        "description": "Clapet coupe-feu circulaire Ø125mm sécurité incendie résistance 2h gaine",
    },
    {
        "code": "090102",
        "designation": "Registre de réglage Ø160",
        "category": "Accessoires",
        "price": 28.00,
        "description": "Registre clapet de réglage débit air diamètre 160mm pour gaine ventilation",
    },
    {
        "code": "090103",
        "designation": "Silencieux acoustique Ø200 - 900mm",
        "category": "Accessoires",
        "price": 95.00,
        "description": "Silencieux acoustique circulaire Ø200 longueur 900mm atténuateur bruit gaine",
    },
    {
        "code": "090104",
        "designation": "Chapeau de toiture Ø160",
        "category": "Accessoires",
        "price": 48.00,
        "description": "Chapeau pare-pluie de toiture sortie ventilation diamètre 160mm inox",
    },
    {
        "code": "090105",
        "designation": "Flexible isolé Ø80 - calorifugé",
        "category": "Accessoires",
        "price": 8.50,
        "description": "Flexible isolé calorifugé Ø80mm raccordement bouche VMC",
    },
    {
        "code": "090106",
        "designation": "Support anti-vibratile caisson",
        "category": "Accessoires",
        "price": 12.00,
        "description": "Plot support anti-vibratile en caoutchouc pour caisson ventilation",
    },
    {
        "code": "090107",
        "designation": "Kit fixation murale unité extérieure",
        "category": "Accessoires",
        "price": 65.00,
        "description": "Support console fixation murale unité extérieure climatisation PAC",
    },
    {
        "code": "090108",
        "designation": "Liaison frigorifique 1/4-3/8 - 5m",
        "category": "Accessoires",
        "price": 85.00,
        "description": "Kit liaison frigorifique cuivre 1/4 3/8 pouces 5 mètres pour split climatisation",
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
