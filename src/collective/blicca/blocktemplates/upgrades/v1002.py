"""Register the composite block with the editor."""
import logging

from .base import reload_gs_profile

logger = logging.getLogger(__name__)


def upgrade(context):
    """A custom upgrade step

    Upgrade from profile version 1001 to 1002.
    """
    logger.info("Running upgrade step: Register the composite block with the editor")
    reload_gs_profile(context)
