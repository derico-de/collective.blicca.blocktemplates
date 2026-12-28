"""Upgrade step 1001 -> 1002 registers the composite block with the editor."""

from plone import api

from collective.blicca.blocktemplates.upgrades.v1002 import upgrade


RECORD = "plone.blicca.auroraeditor.blockaddons/collective.blicca.blocktemplates.compositeblock"


def test_upgrade_adds_the_block_addon_record(integration):
    portal = integration["portal"]
    registry = portal.portal_registry
    for name in [name for name in registry.records if name.startswith(RECORD)]:
        del registry.records[name]
    upgrade(portal.portal_setup)
    assert api.portal.get_registry_record(f"{RECORD}.enabled") is True
