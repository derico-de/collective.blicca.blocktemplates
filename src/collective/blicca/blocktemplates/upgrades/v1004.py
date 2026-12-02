"""Move composite blocks into container blocks."""
import logging

from .base import reload_gs_profile

logger = logging.getLogger(__name__)


def upgrade(context):
    """A custom upgrade step

    Upgrade from profile version 1003 to 1004.
    """
    logger.info("Running upgrade step: Move composite blocks into container blocks")
    reload_gs_profile(context)
