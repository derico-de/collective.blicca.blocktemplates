"""Add the Composite Block Template types."""

import logging

from plone import api

from ..setuphandlers import ensure_template_folder


logger = logging.getLogger(__name__)

PROFILE = "profile-collective.blicca.blocktemplates:default"
IMPORT_STEPS = ("typeinfo", "plone.app.registry", "repositorytool", "difftool")


def upgrade(context):
    """Upgrade from profile version 1000 to 1001."""
    logger.info("Running upgrade step: Add the Composite Block Template types")
    for step in IMPORT_STEPS:
        context.runImportStepFromProfile(PROFILE, step)
    ensure_template_folder(api.portal.get())
