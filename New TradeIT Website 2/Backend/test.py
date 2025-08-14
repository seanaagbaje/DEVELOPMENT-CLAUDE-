# # create_admin_hash.py
# from werkzeug.security import generate_password_hash, check_password_hash

# plain = "@GodisGoodallthetime123"  # pick a brand new one
# h = generate_password_hash(plain, method="pbkdf2:sha256", salt_length=16)

# print("ADMIN_PASSWORD_HASH=", h)
# print("Sanity check:", check_password_hash(h, plain))  # should print True

import pytest
from app import app


@pytest.fixture
def client():
    app.config["TESTING"] = True
    return app.test_client()


def test_rate_limit(client):
    # Make exactly the allowed number of requests
    for _ in range(3):
        res = client.get("/admin/submissions")
        assert res.status_code == 200
        assert b"OK" in res.data

    # This one should exceed the limit
    res = client.get("/admin/submissions")
    assert res.status_code == 429
    assert b"Too Many Requests" in res.data
