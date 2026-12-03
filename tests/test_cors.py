import pytest
from fastapi.testclient import TestClient

import reloop_backend as backend


@pytest.mark.parametrize(
    "origin",
    (
        "http://localhost:5500",
        "http://127.0.0.1:5500",
        "http://localhost:5173",
    ),
)
def test_delete_preflight_allows_local_development_origins(origin):
    with TestClient(backend.app) as client:
        response = client.options(
            "/api/products/test-product",
            headers={
                "Origin": origin,
                "Access-Control-Request-Method": "DELETE",
                "Access-Control-Request-Headers": "authorization,content-type",
            },
        )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == origin
    assert "DELETE" in response.headers["access-control-allow-methods"]


def test_delete_preflight_rejects_untrusted_origins():
    with TestClient(backend.app) as client:
        response = client.options(
            "/api/products/test-product",
            headers={
                "Origin": "https://untrusted.example",
                "Access-Control-Request-Method": "DELETE",
                "Access-Control-Request-Headers": "authorization,content-type",
            },
        )

    assert response.status_code == 400
    assert "access-control-allow-origin" not in response.headers
