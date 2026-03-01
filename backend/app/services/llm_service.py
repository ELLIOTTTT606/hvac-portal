import json
import logging

import ollama

from app.core.config import settings

logger = logging.getLogger(__name__)

SYSTEM_PROMPT_EMAIL_ANALYSIS = """Tu es un assistant expert en équipements HVAC (ventilation, chauffage, climatisation).
Tu travailles pour un fournisseur d'équipements HVAC.

Ton rôle est d'analyser les emails de clients et d'identifier :
1. Un résumé clair du besoin du client
2. Les catégories de produits concernées
3. Des mots-clés de recherche pour trouver les produits adaptés dans notre catalogue

IMPORTANT pour les mots-clés :
- Utilise des mots-clés techniques précis issus du catalogue fourni (noms de produits, termes techniques).
- Inclus à la fois les noms de catégories ET les termes techniques du besoin.
- Exemples de bons mots-clés : "split mural", "VMC double flux", "PAC air eau", "filtre F7", "gaine 125", "thermostat", "plancher chauffant", "cassette", "gainable", "extracteur", "rideau air".
- Génère entre 5 et 10 mots-clés variés pour maximiser les résultats.

Tu dois TOUJOURS répondre en JSON valide avec cette structure exacte :
{
    "summary": "Résumé du besoin client en 2-3 phrases",
    "client_needs": [
        {"description": "Description du besoin 1", "category": "catégorie"},
        {"description": "Description du besoin 2", "category": "catégorie"}
    ],
    "suggested_product_keywords": ["mot-clé 1", "mot-clé 2", "mot-clé 3", "..."]
}

Les catégories possibles sont : ventilation, chauffage, climatisation, PAC, régulation, accessoires, gaine, diffusion, filtration.
"""


class LLMService:
    def __init__(self):
        self.client = ollama.Client(host=settings.OLLAMA_BASE_URL)
        self.model = settings.OLLAMA_MODEL

    async def analyze_email(self, email_content: str, catalog_context: str) -> dict:
        prompt = f"""Voici l'email du client à analyser :

---
{email_content}
---

Voici un extrait de notre catalogue de produits disponibles pour contexte :

{catalog_context}

Analyse cet email et propose les produits les plus adaptés au besoin du client.
Réponds UNIQUEMENT en JSON valide."""

        try:
            response = self.client.chat(
                model=self.model,
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT_EMAIL_ANALYSIS},
                    {"role": "user", "content": prompt},
                ],
                format="json",
            )

            result = json.loads(response.message.content)
            return result

        except json.JSONDecodeError:
            logger.error("LLM returned invalid JSON: %s", response.message.content)
            return {
                "summary": "Erreur lors de l'analyse",
                "client_needs": [],
                "suggested_product_keywords": [],
            }
        except Exception as e:
            logger.error("LLM error: %s", str(e))
            raise


llm_service = LLMService()
