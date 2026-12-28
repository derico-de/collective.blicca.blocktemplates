"""Register the composite block with the editor."""

import logging


logger = logging.getLogger(__name__)

PROFILE = "profile-collective.blicca.blocktemplates:default"


def upgrade(context):
    """Upgrade from profile version 1001 to 1002."""
    logger.info("Running upgrade step: Register the composite block with the editor")
    context.runImportStepFromProfile(PROFILE, "plone.app.registry")
