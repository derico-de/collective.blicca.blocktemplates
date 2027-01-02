"""Site Setup has a control panel that shows the template folder's table."""

from urllib.parse import urlencode

import pytest
from AccessControl import Unauthorized
from plone import api
from plone.app.testing import setRoles
from plone.app.testing import TEST_USER_ID
from zope.component import getMultiAdapter
from zope.interface import alsoProvides

from collective.blicca.blocktemplates.interfaces import ICollectiveBliccaBlocktemplatesLayer


CONFIGLET = "block-templates-controlpanel"
ADD_URL = "/block-templates/++add++CompositeBlockTemplate"


@pytest.fixture
def portal(integration):
    portal = integration["portal"]
    setRoles(portal, TEST_USER_ID, ["Manager"])
    alsoProvides(integration["request"], ICollectiveBliccaBlocktemplatesLayer)
    return portal


@pytest.fixture
def render(integration, portal):
    def render():
        return getMultiAdapter((portal, integration["request"]), name=CONFIGLET)()

    return render


def test_site_setup_lists_the_control_panel(portal):
    configlets = portal.portal_controlpanel.enumConfiglets(group="Products")
    urls = {configlet["id"]: configlet["url"] for configlet in configlets}
    assert urls[CONFIGLET] == f"{portal.absolute_url()}/@@{CONFIGLET}"


def test_who_cannot_open_site_setup_cannot_open_the_control_panel(portal):
    permission = "Plone Site Setup: Overview"
    (configlet,) = [
        action for action in portal.portal_controlpanel.listActions() if action.id == CONFIGLET
    ]
    assert configlet.permissions == (permission,)
    setRoles(portal, TEST_USER_ID, ["Editor"])
    with pytest.raises(Unauthorized):
        portal.restrictedTraverse(f"@@{CONFIGLET}")


def test_without_templates_it_links_to_the_add_form_in_the_folder(render):
    html = render()
    assert "There are no block templates yet." in html
    assert html.count(ADD_URL) == 2


def test_its_add_links_lead_back_to_it(portal, render):
    panel_url = f"{portal.absolute_url()}/@@{CONFIGLET}"
    assert render().count(f'{ADD_URL}?{urlencode({"next": panel_url})}"') == 2


def test_it_shows_the_table_of_the_template_folder(portal, render):
    api.content.create(
        container=portal["block-templates"],
        type="CompositeBlockTemplate",
        id="partners",
        title="Partners",
    )
    html = render()
    assert 'class="table table-striped"' in html
    assert "/block-templates/partners" in html
    assert "Synced" in html
    assert html.index(ADD_URL) < html.index("/block-templates/partners")


def test_it_says_when_the_template_folder_is_missing(portal, render):
    api.content.delete(portal["block-templates"])
    assert "The folder for block templates is missing." in render()
