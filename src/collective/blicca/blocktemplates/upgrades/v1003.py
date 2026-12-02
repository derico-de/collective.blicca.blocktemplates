"""Add the lead image to the template."""
import logging

from .base import reload_gs_profile

logger = logging.getLogger(__name__)


def upgrade(context):
    """A custom upgrade step

    Upgrade from profile version 1002 to 1003.
    """
    logger.info("Running upgrade step: Add the lead image to the template")
    reload_gs_profile(context)
