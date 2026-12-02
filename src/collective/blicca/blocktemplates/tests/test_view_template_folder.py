"""The template folder lists its templates like a normal folder, synced ones marked."""
import pytest
from plone import api
from plone.app.testing import setRoles
from plone.app.testing import TEST_USER_ID
from zope.component import getMultiAdapter
from zope.interface import alsoProvides

from collective.blicca.blocktemplates.interfaces import ICollectiveBliccaBlocktemplatesLayer


@pytest.fixture
def listing(integration):
    portal = integration["portal"]
    request = integration["request"]
    setRoles(portal, TEST_USER_ID, ["Manager"])
    alsoProvides(request, ICollectiveBliccaBlocktemplatesLayer)
    folder = portal["block-templates"]
    for id_, synced in (("partners", True), ("team", False)):
        api.content.create(container=folder, type="CompositeBlockTemplate", id=id_, title=id_.title(), synced=synced)

    def listing():
        return getMultiAdapter((folder, request), name="listing_view")()

    return listing


def test_the_folder_lists_its_templates(listing):
    html = listing()
    assert "There are currently no items in this folder." not in html
    assert "/block-templates/partners" in html
    assert "/block-templates/team" in html


def test_a_synced_template_is_marked(listing):
    html = listing()
    assert html.count('class="compositeblock-listing-synced') == 1
    partners, team = html.split("/block-templates/team", 1)
    assert "compositeblock-listing-synced" in partners
