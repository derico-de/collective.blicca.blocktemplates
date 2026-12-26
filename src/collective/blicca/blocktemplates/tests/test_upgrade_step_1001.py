"""Upgrade step 1000 -> 1001 adds the types to a site installed without them."""

import pytest
from plone import api
from plone.app.testing import setRoles
from plone.app.testing import TEST_USER_ID

from collective.blicca.blocktemplates.upgrades.v1001 import upgrade


OWN_TYPES = ("CompositeBlockTemplate", "CompositeBlockTemplateFolder")


@pytest.fixture
def site_at_1000(integration):
    portal = integration["portal"]
    setRoles(portal, TEST_USER_ID, ["Manager"])
    api.content.delete(obj=portal["block-templates"])
    for portal_type in OWN_TYPES:
        portal.portal_types.manage_delObjects([portal_type])
    for record in ("plone.displayed_types", "plone.types_not_searched"):
        types = api.portal.get_registry_record(record)
        kept = [name for name in types if name not in OWN_TYPES]
        api.portal.set_registry_record(record, type(types)(kept))
    return portal


def test_upgrade_registers_the_types(site_at_1000):
    upgrade(site_at_1000.portal_setup)
    for portal_type in OWN_TYPES:
        assert portal_type in site_at_1000.portal_types.objectIds()
        assert portal_type in api.portal.get_registry_record("plone.types_not_searched")


def test_upgrade_creates_the_template_folder(site_at_1000):
    upgrade(site_at_1000.portal_setup)
    assert site_at_1000["block-templates"].portal_type == "CompositeBlockTemplateFolder"
