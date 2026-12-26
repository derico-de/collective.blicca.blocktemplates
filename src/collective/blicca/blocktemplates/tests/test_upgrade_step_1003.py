"""Upgrade step 1002 -> 1003 gives the template its lead image."""

from collective.blicca.blocktemplates.upgrades.v1003 import upgrade


LEAD_IMAGE = "plone.leadimage"


def test_upgrade_adds_the_lead_image_behavior(integration):
    portal = integration["portal"]
    fti = portal.portal_types["CompositeBlockTemplate"]
    fti.behaviors = tuple(name for name in fti.behaviors if name != LEAD_IMAGE)
    upgrade(portal.portal_setup)
    assert LEAD_IMAGE in fti.behaviors
