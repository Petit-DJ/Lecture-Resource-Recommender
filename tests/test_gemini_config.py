from app.integrations.gemini import GeminiClient


def test_gemini_client_loads_local_env_file(tmp_path, monkeypatch):
    env_file = tmp_path / ".env"
    env_file.write_text(
        "GEMINI_API_KEY=test-key\n"
        "GEMINI_MODEL=gemini-3.5-flash\n"
        "GEMINI_TIMEOUT_SECONDS=20\n",
        encoding="utf-8",
    )
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("GEMINI_MODEL", raising=False)
    monkeypatch.delenv("GEMINI_TIMEOUT_SECONDS", raising=False)
    monkeypatch.setenv("ENV_FILE", str(env_file))

    client = GeminiClient()

    assert client.api_key == "test-key"
    assert client.model == "gemini-3.5-flash"
    assert client.timeout_seconds == 20.0
