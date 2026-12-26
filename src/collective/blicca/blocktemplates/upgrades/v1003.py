"""Add the lead image to the template."""

import logging


logger = logging.getLogger(__name__)

PROFILE = "profile-collective.blicca.blocktemplates:default"


def upgrade(context):
    """Upgrade from profile version 1002 to 1003."""
    logger.info("Running upgrade step: Add the lead image to the template")
    context.runImportStepFromProfile(PROFILE, "typeinfo")
