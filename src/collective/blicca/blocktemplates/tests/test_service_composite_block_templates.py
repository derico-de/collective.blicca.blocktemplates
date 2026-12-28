"""GET @composite-block-templates lists the templates with their blocks."""

import base64

import pytest
from plone import api
from plone.app.testing import logout
from plone.app.testing import setRoles
from plone.app.testing import TEST_USER_ID
from plone.namedfile.file import NamedBlobImage
from zope.component import getMultiAdapter


# plone.rest registers a service as a view named after its method and media type.
SERVICE_VIEW = "GET_application_json_@composite-block-templates"


def region(*nodes):
    return {"main": {"@type": "plate", "value": list(nodes)}}


TITLE = {"type": "title", "id": "t1", "children": [{"text": "Gallery reference list"}]}
HEADING = {"type": "h3", "id": "h1", "children": [{"text": "Our partners"}]}
TEXT = {"type": "p", "id": "p1", "children": [{"text": "A few words."}]}
PNG = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP8//8/AwAI/AL+p5qgoAAAAABJRU5ErkJggg=="
)


@pytest.fixture
def portal(integration):
    portal = integration["portal"]
    setRoles(portal, TEST_USER_ID, ["Manager"])
    return portal


def add_template(portal, template_id, blocks):
    return api.content.create(
        container=portal["block-templates"],
        type="CompositeBlockTemplate",
        id=template_id,
        title=template_id.replace("-", " ").capitalize(),
        blocks=blocks,
        blocks_layout={"items": []},
    )


def reply(portal, integration):
    return getMultiAdapter((portal, integration["request"]), name=SERVICE_VIEW).reply()


def test_lists_templates_in_folder_order(portal, integration):
    add_template(portal, "team", region(TEXT))
    add_template(portal, "gallery-ref-list", region(HEADING))
    portal["block-templates"].moveObjectsToTop(["gallery-ref-list"])
    items = reply(portal, integration)["items"]
    assert [item["id"] for item in items] == ["gallery-ref-list", "team"]


def test_a_template_brings_its_blocks_without_the_page_title(portal, integration):
    template = add_template(portal, "gallery-ref-list", region(TITLE, HEADING, TEXT))
    (item,) = reply(portal, integration)["items"]
    assert item["UID"] == template.UID()
    assert item["title"] == "Gallery ref list"
    assert [node["id"] for node in item["value"]] == ["h1", "p1"]


def test_a_template_never_edited_has_no_blocks(portal, integration):
    add_template(portal, "empty", {})
    (item,) = reply(portal, integration)["items"]
    assert item["value"] == []


def test_anonymous_sees_no_private_template(portal, integration):
    add_template(portal, "gallery-ref-list", region(HEADING))
    logout()
    assert reply(portal, integration)["items"] == []


def test_a_template_with_a_lead_image_shows_its_preview(portal, integration):
    template = add_template(portal, "gallery-ref-list", region(HEADING))
    template.image = NamedBlobImage(data=PNG, filename="gallery.png")
    (item,) = reply(portal, integration)["items"]
    assert item["image"] == f"{template.absolute_url()}/@@images/image/preview"


def test_a_template_without_a_lead_image_has_none(portal, integration):
    add_template(portal, "gallery-ref-list", region(HEADING))
    (item,) = reply(portal, integration)["items"]
    assert item["image"] is None


def test_a_template_says_whether_pages_stay_in_sync(portal, integration):
    template = add_template(portal, "partners", region(HEADING))
    template.synced = True
    add_template(portal, "team", region(TEXT))
    assert [item["synced"] for item in reply(portal, integration)["items"]] == [True, False]
