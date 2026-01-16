import uvicorn
from app.config import settings

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app_with_sockets",
        host=settings.HOST,
        port=settings.PORT,
        reload=True,
        log_level="info"
    )
