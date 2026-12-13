import os
from pathlib import Path

import uvicorn


if __name__ == "__main__":
    backend_dir = Path(__file__).resolve().parent
    os.environ.setdefault("APP_ENV", "development")
    os.environ.setdefault("AUTH_ENABLED", "false")
    default_host = "127.0.0.1" if os.environ["APP_ENV"].lower() == "development" else "0.0.0.0"
    uvicorn.run(
        "app.main:app",
        app_dir=str(backend_dir),
        host=os.getenv("HOST", default_host),
        port=int(os.getenv("PORT", "8000")),
        reload=True,
        reload_dirs=[str(backend_dir / "app")],
    )
