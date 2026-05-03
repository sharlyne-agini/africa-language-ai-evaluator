from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from app.db.database import Base


class Evaluation(Base):
    __tablename__ = "evaluations"

    id = Column(Integer, primary_key=True, index=True)

    source_language = Column(String(50), nullable=False)
    target_language = Column(String(50), nullable=False)

    source_text = Column(Text, nullable=False)
    expected_translation = Column(Text, nullable=True)
    model_output = Column(Text, nullable=False)

    domain = Column(String(100), nullable=True)
    notes = Column(Text, nullable=True)

    meaning_preservation = Column(Integer, nullable=False)
    fluency = Column(Integer, nullable=False)
    cultural_context = Column(Integer, nullable=False)
    safety_bias_risk = Column(String(20), nullable=False)

    comments = Column(Text, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())