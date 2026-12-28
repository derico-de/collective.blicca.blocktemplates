"""Upgrade step 1004 -> 1005 makes the table the template folder's default view."""

from collective.blicca.blocktemplates.upgrades.v1005 import upgrade


def test_upgrade_makes_the_table_the_default_view(integration):
    portal = integration["portal"]
    fti = portal.portal_types["CompositeBlockTemplateFolder"]
    fti.default_view = "listing_view"
    fti.view_methods = ("listing_view",)
    upgrade(portal.portal_setup)
    assert fti.default_view == "tabular_view"
    assert "tabular_view" in fti.view_methods
