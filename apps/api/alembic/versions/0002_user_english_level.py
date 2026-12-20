"""users.english_level: the learner's CEFR level

Revision ID: 0002
Revises: 0001
Create Date: 2026-12-19

"""
from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0002"
down_revision: str | None = "0001"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("users", sa.Column("english_level", sa.String(length=2), nullable=True))


def downgrade() -> None:
    op.drop_column("users", "english_level")
