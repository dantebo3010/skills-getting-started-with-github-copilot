import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from src.app import activities, app


@pytest.fixture(autouse=True)
def reset_participants():
    for activity in activities.values():
        activity["participants"].clear()
    yield
    for activity in activities.values():
        activity["participants"].clear()


@pytest.fixture
def client():
    return TestClient(app)


def test_get_activities(client):
    # Arrange
    expected_activity = "Chess Club"
    # Act
    response = client.get("/activities")
    # Assert
    assert response.status_code == 200
    assert expected_activity in response.json()


def test_signup_for_activity(client):
    # Arrange
    email = "student@example.com"
    # Act
    response = client.post("/activities/Chess Club/signup", params={"email": email})
    # Assert
    assert response.status_code == 200
    assert email in activities["Chess Club"]["participants"]


def test_duplicate_signup_is_rejected(client):
    # Arrange
    email = "student@example.com"
    client.post("/activities/Chess Club/signup", params={"email": email})
    # Act
    response = client.post("/activities/Chess Club/signup", params={"email": email})
    # Assert
    assert response.status_code == 400
    assert activities["Chess Club"]["participants"].count(email) == 1


def test_signup_for_unknown_activity(client):
    # Arrange
    email = "student@example.com"
    # Act
    response = client.post("/activities/Unknown/signup", params={"email": email})
    # Assert
    assert response.status_code == 404


def test_unregister_from_activity(client):
    # Arrange
    email = "student@example.com"
    client.post("/activities/Chess Club/signup", params={"email": email})
    # Act
    response = client.delete(f"/activities/Chess Club/participants/{email}")
    # Assert
    assert response.status_code == 200
    assert email not in activities["Chess Club"]["participants"]


def test_unregister_missing_participant(client):
    # Arrange
    email = "missing@example.com"
    # Act
    response = client.delete(f"/activities/Chess Club/participants/{email}")
    # Assert
    assert response.status_code == 404
