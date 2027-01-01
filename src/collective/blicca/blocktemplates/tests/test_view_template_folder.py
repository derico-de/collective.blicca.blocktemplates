"""The template folder lists its templates like a normal folder, synced ones marked."""

import re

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
        api.content.create(
            container=folder,
            type="CompositeBlockTemplate",
            id=id_,
            title=id_.title(),
            synced=synced,
        )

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


def test_the_mark_follows_the_title_link(listing):
    html = listing()
    assert re.search(r">\s*Partners\s*</a>\s*<span class=\"compositeblock-listing-synced", html)


def test_an_entry_shows_what_a_normal_listing_shows(integration, listing):
    template = integration["portal"]["block-templates"]["partners"]
    template.description = "Logos of our partners"
    template.reindexObject()
    html = listing()
    assert html.count('<article class="mb-3 row"') == 2
    assert "Logos of our partners" in html
    assert "last modified" in html


@pytest.fixture
def table(integration, listing):
    folder = integration["portal"]["block-templates"]
    return getMultiAdapter((folder, integration["request"]), name="tabular_view")


def test_the_folder_shows_the_table_by_default(integration):
    folder = integration["portal"]["block-templates"]
    assert folder.getLayout() == "tabular_view"


def test_the_table_has_a_synced_column_after_the_title(table):
    assert table.tabular_fields[:2] == ["Title", "synced"]
    assert table.tabular_field_label("synced") == "Synced"


def test_the_table_says_which_templates_are_synced(table):
    html = table()
    assert "/block-templates/partners" in html
    assert "/block-templates/team" in html
    partners, team = html.split("/block-templates/team", 1)
    assert ">Yes<" in partners.replace(" ", "").replace("\n", "")
    assert ">No<" in team.replace(" ", "").replace("\n", "")


ADD_URL = "/block-templates/++add++CompositeBlockTemplate"
ADD_BUTTON = re.compile(rf'<a class="btn btn-primary[^"]*"\s+href="[^"]*{re.escape(ADD_URL)}"')
NO_TEMPLATES = "There are no block templates yet."


@pytest.fixture(params=["tabular_view", "listing_view"])
def view_name(request):
    return request.param


@pytest.fixture
def render(integration, view_name):
    """Render the template folder for a user with the given role."""
    request = integration["request"]
    alsoProvides(request, ICollectiveBliccaBlocktemplatesLayer)

    def render(role="Manager"):
        setRoles(integration["portal"], TEST_USER_ID, [role])
        folder = integration["portal"]["block-templates"]
        return getMultiAdapter((folder, request), name=view_name)()

    return render


def test_an_empty_folder_says_so_and_links_to_the_add_form(render):
    html = render()
    assert "There are currently no items in this folder." not in html
    message = html.split(NO_TEMPLATES, 1)[1].split("</p>", 1)[0]
    assert ADD_URL in message


def test_the_add_button_is_above_the_message_of_an_empty_folder(render):
    html = render()
    assert ADD_BUTTON.search(html).start() < html.index(NO_TEMPLATES)


def test_the_add_button_is_above_the_listed_templates(listing, render):
    html = render()
    assert ADD_BUTTON.search(html).start() < html.index("/block-templates/partners")
    assert NO_TEMPLATES not in html


def test_who_cannot_add_templates_gets_no_add_links(render):
    html = render(role="Reader")
    assert NO_TEMPLATES in html
    assert ADD_URL not in html
