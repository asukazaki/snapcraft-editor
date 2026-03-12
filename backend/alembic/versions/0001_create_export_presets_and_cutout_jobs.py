"""create export presets and cutout jobs

Revision ID: 0001
Revises:
Create Date: 2026-03-11
"""

from __future__ import annotations

from alembic import op
import sqlalchemy as sa


revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "export_presets",
        sa.Column("preset_id", sa.String(), nullable=False),
        sa.Column("preset_name", sa.String(), nullable=False),
        sa.Column("category", sa.String(), nullable=False),
        sa.Column("width_px", sa.Integer(), nullable=False),
        sa.Column("height_px", sa.Integer(), nullable=False),
        sa.Column("file_format", sa.String(), nullable=False),
        sa.Column("transparent_required", sa.Boolean(), nullable=True),
        sa.Column("max_file_size_bytes", sa.Integer(), nullable=True),
        sa.Column("even_size_required", sa.Boolean(), nullable=True),
        sa.Column("guide_margin_top", sa.Integer(), nullable=True),
        sa.Column("guide_margin_right", sa.Integer(), nullable=True),
        sa.Column("guide_margin_bottom", sa.Integer(), nullable=True),
        sa.Column("guide_margin_left", sa.Integer(), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.PrimaryKeyConstraint("preset_id"),
    )
    op.create_table(
        "cutout_jobs",
        sa.Column("cutout_job_id", sa.String(), nullable=False),
        sa.Column("session_id", sa.String(), nullable=False),
        sa.Column("source_image_name", sa.String(), nullable=False),
        sa.Column("source_image_mime_type", sa.String(), nullable=False),
        sa.Column("job_status", sa.String(), nullable=False),
        sa.Column("input_file_path", sa.String(), nullable=False),
        sa.Column("result_file_path", sa.String(), nullable=True),
        sa.Column("error_code", sa.String(), nullable=True),
        sa.Column("error_message", sa.String(), nullable=True),
        sa.Column("requested_at", sa.DateTime(), nullable=False),
        sa.Column("started_at", sa.DateTime(), nullable=True),
        sa.Column("completed_at", sa.DateTime(), nullable=True),
        sa.Column("expires_at", sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint("cutout_job_id"),
    )
    op.create_index("idx_cutout_jobs_session_status", "cutout_jobs", ["session_id", "job_status"])
    op.create_index("idx_cutout_jobs_expires_at", "cutout_jobs", ["expires_at"])


def downgrade() -> None:
    op.drop_index("idx_cutout_jobs_expires_at", table_name="cutout_jobs")
    op.drop_index("idx_cutout_jobs_session_status", table_name="cutout_jobs")
    op.drop_table("cutout_jobs")
    op.drop_table("export_presets")
