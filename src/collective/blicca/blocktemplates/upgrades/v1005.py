"""Show the template folder as a table."""

import logging


logger = logging.getLogger(__name__)

PROFILE = "profile-collective.blicca.blocktemplates:default"


def upgrade(context):
    """Upgrade from profile version 1004 to 1005."""
    logger.info("Running upgrade step: Show the template folder as a table")
    context.runImportStepFromProfile(PROFILE, "typeinfo")
