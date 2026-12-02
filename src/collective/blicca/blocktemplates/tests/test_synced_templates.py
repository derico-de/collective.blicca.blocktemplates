"""A synced template: pages show its current blocks and cannot keep a copy of their own."""
import pytest
from plone import api
from plone.app.testing import logout
from plone.app.testing import setRoles
from plone.app.testing import TEST_USER_ID
from plone.blicca.auroraeditor.editing import deserialize_blocks
from plone.blicca.auroraeditor.editing import serialize_blocks
from plone.blicca.auroraeditor.rendering import render_blocks
from plone.restapi.behaviors import IBlocks
from zope.interface import alsoProvides

from collective.blicca.blocktemplates.interfaces import ICollectiveBliccaBlocktemplatesLayer


COMPOSITE = "plone-collective.compositeblock"


def text(type_, words, id_):
    return {"type": type_, "id": id_, "children": [{"text": words}]}


def region(*nodes):
    return {"main": {"@type": "plate", "value": list(nodes)}}


@pytest.fixture
def portal(integration):
    portal = integration["portal"]
    setRoles(portal, TEST_USER_ID, ["Manager"])
    alsoProvides(integration["request"], ICollectiveBliccaBlocktemplatesLayer)
    return portal


@pytest.fixture
def template(portal):
    return api.content.create(
        container=portal["block-templates"],
        type="CompositeBlockTemplate",
        id="partners",
        title="Partners",
        synced=True,
        blocks=region(text("h3", "Our partners", "h1")),
        blocks_layout={"items": []},
    )


@pytest.fixture
def page(portal):
    page = api.content.create(container=portal, type="Document", id="page", title="Page")
    alsoProvides(page, IBlocks)
    return page


def composite(template, **data):
    ref = {"UID": template.UID(), "id": template.getId(), "title": template.Title()}
    return {"type": "ploneBlock", "@type": COMPOSITE, "id": "c1", "template": ref, "children": [{"text": ""}], **data}


def served(page, node):
    (served_node,) = serialize_blocks(page, region(node))["main"]["value"]
    return served_node


def stored(page, node):
    (stored_node,) = deserialize_blocks(page, region(node))["main"]["value"]
    return stored_node


def words(node):
    return [child["children"][0]["text"] for child in node["blocks"]["main"]["value"]]


def test_a_page_shows_the_synced_template_blocks(page, template):
    node = served(page, composite(template))
    assert words(node) == ["Our partners"]
    assert node["template"]["synced"] is True
    assert node["template"]["@id"] == template.absolute_url()


def test_a_page_shows_the_template_as_it_is_now(page, template):
    stale = composite(template, blocks=region(text("h3", "What the page typed", "h1")))
    template.blocks = region(text("h3", "Our friends", "h1"))
    assert words(served(page, stale)) == ["Our friends"]


def test_saving_drops_the_page_copy_of_a_synced_template(page, template):
    node = stored(page, composite(template, blocks=region(text("h3", "What the page typed", "h1"))))
    assert "blocks" not in node
    assert node["template"]["synced"] is True


def test_a_copied_template_leaves_the_page_its_own_blocks(page, template):
    template.synced = False
    own = composite(template, blocks=region(text("h3", "What the page typed", "h1")))
    assert words(served(page, own)) == ["What the page typed"]
    assert words(stored(page, own)) == ["What the page typed"]
    assert served(page, own)["template"]["synced"] is False


def test_a_block_whose_template_is_no_longer_synced_starts_from_its_blocks(page, template):
    template.synced = False
    assert words(served(page, composite(template))) == ["Our partners"]


def test_a_visitor_sees_the_blocks_of_a_private_synced_template(page, template):
    logout()
    assert words(served(page, composite(template))) == ["Our partners"]


def test_a_template_that_contains_itself_shows_itself_once(page, template):
    template.blocks = region(text("h3", "Our partners", "h1"), composite(template))
    node = served(page, composite(template))
    nested = node["blocks"]["main"]["value"][1]
    assert "blocks" not in nested


def test_a_block_of_a_deleted_template_keeps_what_it_has(page, template):
    node = composite(template)
    api.content.delete(template)
    assert "blocks" not in served(page, node)


def test_the_published_page_renders_the_template_blocks(page, template, integration):
    html = render_blocks(page, integration["request"], region(composite(template)))
    assert '<section class="compositeblock compositeblock-partners">' in html
    assert "Our partners" in html
