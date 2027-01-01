"""Upgrade step 1005 -> 1006 adds the Block Templates control panel."""

from collective.blicca.blocktemplates.upgrades.v1006 import upgrade


CONFIGLET = "block-templates-controlpanel"


def test_upgrade_adds_the_control_panel(integration):
    portal = integration["portal"]
    controlpanel = portal.portal_controlpanel
    controlpanel.unregisterConfiglet(CONFIGLET)
    upgrade(portal.portal_setup)
    assert CONFIGLET in [action.id for action in controlpanel.listActions()]
