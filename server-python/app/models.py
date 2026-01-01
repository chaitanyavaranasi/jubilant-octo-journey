from sqlalchemy import Column, String, Integer, Boolean, Text, ForeignKey, TIMESTAMP, func
from sqlalchemy.orm import relationship
from app.database import Base

class Campaign(Base):
    __tablename__ = "campaigns"

    id = Column(String(255), primary_key=True)
    name = Column(String(255), nullable=False)
    dm_id = Column(String(255), nullable=False)
    combat_active = Column(Boolean, default=False)
    current_turn = Column(Integer, default=0)
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    # Relationships
    players = relationship("Player", back_populates="campaign", cascade="all, delete-orphan")
    characters = relationship("Character", back_populates="campaign", cascade="all, delete-orphan")
    monsters = relationship("Monster", back_populates="campaign", cascade="all, delete-orphan")
    initiative_entries = relationship("InitiativeEntry", back_populates="campaign", cascade="all, delete-orphan")
    notes = relationship("Note", back_populates="campaign", cascade="all, delete-orphan")
    chat_messages = relationship("ChatMessage", back_populates="campaign", cascade="all, delete-orphan")
    events = relationship("CampaignEvent", back_populates="campaign", cascade="all, delete-orphan")

class Player(Base):
    __tablename__ = "players"

    id = Column(Integer, primary_key=True, autoincrement=True)
    campaign_id = Column(String(255), ForeignKey("campaigns.id", ondelete="CASCADE"))
    user_id = Column(String(255), nullable=False)
    username = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False)
    socket_id = Column(String(255))
    joined_at = Column(TIMESTAMP, server_default=func.now())

    campaign = relationship("Campaign", back_populates="players")

class Character(Base):
    __tablename__ = "characters"

    id = Column(String(255), primary_key=True)
    campaign_id = Column(String(255), ForeignKey("campaigns.id", ondelete="CASCADE"))
    player_id = Column(String(255), nullable=False)
    name = Column(String(255), nullable=False)
    race = Column(String(100))
    class_ = Column("class", String(100))
    level = Column(Integer, default=1)
    hp = Column(Integer, default=0)
    max_hp = Column(Integer, default=0)
    ac = Column(Integer, default=10)
    initiative = Column(Integer, default=0)
    str = Column(Integer, default=10)
    dex = Column(Integer, default=10)
    con = Column(Integer, default=10)
    int = Column(Integer, default=10)
    wis = Column(Integer, default=10)
    cha = Column(Integer, default=10)
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    campaign = relationship("Campaign", back_populates="characters")

class Monster(Base):
    __tablename__ = "monsters"

    id = Column(String(255), primary_key=True)
    campaign_id = Column(String(255), ForeignKey("campaigns.id", ondelete="CASCADE"))
    name = Column(String(255), nullable=False)
    hp = Column(Integer, default=0)
    max_hp = Column(Integer, default=0)
    ac = Column(Integer, default=10)
    initiative = Column(Integer, default=0)
    cr = Column(String(50))
    type = Column(String(100))
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    campaign = relationship("Campaign", back_populates="monsters")

class InitiativeEntry(Base):
    __tablename__ = "initiative_entries"

    id = Column(String(255), primary_key=True)
    campaign_id = Column(String(255), ForeignKey("campaigns.id", ondelete="CASCADE"))
    name = Column(String(255), nullable=False)
    initiative = Column(Integer, nullable=False)
    hp = Column(Integer, default=0)
    max_hp = Column(Integer, default=0)
    type = Column(String(50), nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

    campaign = relationship("Campaign", back_populates="initiative_entries")

class Note(Base):
    __tablename__ = "notes"

    id = Column(String(255), primary_key=True)
    campaign_id = Column(String(255), ForeignKey("campaigns.id", ondelete="CASCADE"))
    title = Column(String(255), nullable=False)
    content = Column(Text)
    category = Column(String(100))
    created_at = Column(TIMESTAMP, server_default=func.now())
    updated_at = Column(TIMESTAMP, server_default=func.now(), onupdate=func.now())

    campaign = relationship("Campaign", back_populates="notes")

class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(String(255), primary_key=True)
    campaign_id = Column(String(255), ForeignKey("campaigns.id", ondelete="CASCADE"))
    user_id = Column(String(255), nullable=False)
    username = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    created_at = Column(TIMESTAMP, server_default=func.now())

    campaign = relationship("Campaign", back_populates="chat_messages")

class CampaignEvent(Base):
    """Track significant campaign events for AI-driven adaptation"""
    __tablename__ = "campaign_events"

    id = Column(String(255), primary_key=True)
    campaign_id = Column(String(255), ForeignKey("campaigns.id", ondelete="CASCADE"))
    event_type = Column(String(100), nullable=False)  # player_action, dm_action, combat, story
    actor = Column(String(255))  # Who performed the action
    description = Column(Text, nullable=False)  # What happened
    ai_response = Column(Text)  # AI-generated consequence/adaptation
    context = Column(Text)  # Additional context as JSON
    created_at = Column(TIMESTAMP, server_default=func.now())

    campaign = relationship("Campaign", back_populates="events")
