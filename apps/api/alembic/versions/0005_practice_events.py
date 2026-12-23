"""practice_events: spoken turns and word reviews, for streaks and charts

Revision ID: 0005
Revises: 0004
Create Date: 2026-12-22

"""
from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0005"
down_revision: str | None = "0004"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "practice_events",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("kind", sa.String(length=20), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_practice_events_user_created", "practice_events", ["user_id", "created_at"]
    )
    # The progress chart reads readings by date too.
    op.create_index(
        "ix_pronunciation_attempts_user_created",
        "pronunciation_attempts",
        ["user_id", "created_at"],
    )


def downgrade() -> None:
    op.drop_index("ix_pronunciation_attempts_user_created", table_name="pronunciation_attempts")
    op.drop_index("ix_practice_events_user_created", table_name="practice_events")
    op.drop_table("practice_events")
