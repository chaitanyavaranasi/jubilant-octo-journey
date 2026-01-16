"""Simple migration script to create/update database tables"""
from app.database import engine, Base
from app.models import Campaign, Player, Character, Monster, InitiativeEntry, Note, ChatMessage, CampaignEvent

def run_migrations():
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("✅ Database tables created successfully!")
    print("\nTables created:")
    print("  - campaigns")
    print("  - players")
    print("  - characters")
    print("  - monsters")
    print("  - initiative_entries")
    print("  - notes")
    print("  - chat_messages")
    print("  - campaign_events (NEW - for AI adaptation)")

if __name__ == "__main__":
    run_migrations()
