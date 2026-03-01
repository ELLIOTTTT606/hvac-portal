import logging

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)


class SamoaService:
    """Client pour l'API REST Samoa CRM.

    NOTE: Les endpoints ci-dessous sont des exemples basés sur une structure
    REST classique. Ils devront être adaptés à la documentation réelle de
    l'API Samoa de votre instance.
    """

    def __init__(self):
        self.base_url = settings.SAMOA_API_BASE_URL.rstrip("/")
        self.headers = {
            "Authorization": f"Bearer {settings.SAMOA_API_KEY}",
            "Content-Type": "application/json",
        }

    async def _request(self, method: str, endpoint: str, **kwargs) -> dict:
        url = f"{self.base_url}{endpoint}"
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.request(
                method, url, headers=self.headers, **kwargs
            )
            response.raise_for_status()
            return response.json()

    # --- Clients ---

    async def search_clients(self, query: str) -> list[dict]:
        """Recherche de clients par code ou nom."""
        try:
            data = await self._request(
                "GET", "/clients", params={"search": query, "limit": 20}
            )
            return data.get("results", data if isinstance(data, list) else [])
        except httpx.HTTPError as e:
            logger.error("Samoa search_clients error: %s", str(e))
            raise

    async def get_client(self, client_id: str) -> dict:
        """Récupérer un client par son ID."""
        return await self._request("GET", f"/clients/{client_id}")

    # --- Contacts ---

    async def search_contacts(self, client_id: str, query: str = "") -> list[dict]:
        """Recherche de contacts d'un client."""
        try:
            params = {"client_id": client_id}
            if query:
                params["search"] = query
            data = await self._request("GET", "/contacts", params=params)
            return data.get("results", data if isinstance(data, list) else [])
        except httpx.HTTPError as e:
            logger.error("Samoa search_contacts error: %s", str(e))
            raise

    # --- Devis ---

    async def create_quote(self, quote_data: dict) -> dict:
        """Créer un devis dans Samoa.

        quote_data devrait contenir :
        - client_id: str
        - contact_id: str
        - lines: list[dict] avec product_code, designation, quantity, unit_price
        - notes: str (optionnel)
        """
        try:
            payload = {
                "client_id": quote_data["client_id"],
                "contact_id": quote_data["contact_id"],
                "lines": [
                    {
                        "article_code": line["product_code"],
                        "designation": line["designation"],
                        "quantity": line.get("quantity", 1),
                        "unit_price": line["unit_price"],
                    }
                    for line in quote_data["lines"]
                ],
            }
            if quote_data.get("notes"):
                payload["notes"] = quote_data["notes"]

            return await self._request("POST", "/quotes", json=payload)
        except httpx.HTTPError as e:
            logger.error("Samoa create_quote error: %s", str(e))
            raise


samoa_service = SamoaService()
