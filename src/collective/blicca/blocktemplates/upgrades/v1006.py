"""Add the Block Templates control panel."""

import logging


logger = logging.getLogger(__name__)

PROFILE = "profile-collective.blicca.blocktemplates:default"


def upgrade(context):
    """Upgrade from profile version 1005 to 1006."""
    logger.info("Running upgrade step: Add the Block Templates control panel")
    context.runImportStepFromProfile(PROFILE, "controlpanel")
