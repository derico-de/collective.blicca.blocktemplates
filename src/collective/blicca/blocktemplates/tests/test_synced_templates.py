"""A composite block holds blocks of the page; a synced template's come live from the template."""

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


EMPTY = [{"type": "p", "children": [{"text": ""}]}]


def composite(template, children=None, **data):
    ref = {"UID": template.UID(), "id": template.getId(), "title": template.Title()}
    return {
        "type": "ploneContainer",
        "@type": COMPOSITE,
        "id": "c1",
        "template": ref,
        "children": children or EMPTY,
        **data,
    }


def served(page, node):
    (served_node,) = serialize_blocks(page, region(node))["main"]["value"]
    return served_node


def stored(page, node):
    (stored_node,) = deserialize_blocks(page, region(node))["main"]["value"]
    return stored_node


def words(node):
    return [child["children"][0]["text"] for child in node["children"]]


def test_a_page_shows_the_synced_template_blocks(page, template):
    node = served(page, composite(template))
    assert words(node) == ["Our partners"]
    assert node["locked"] is True
    assert node["template"]["synced"] is True
    assert node["template"]["@id"] == template.absolute_url()


def test_a_page_shows_the_template_as_it_is_now(page, template):
    stale = composite(template, [text("h3", "What the page typed", "h1")])
    template.blocks = region(text("h3", "Our friends", "h1"))
    assert words(served(page, stale)) == ["Our friends"]


def test_saving_drops_the_page_copy_of_a_synced_template(page, template):
    node = stored(page, composite(template, [text("h3", "What the page typed", "h1")]))
    assert node["children"] == EMPTY
    assert node["locked"] is True
    assert node["template"]["synced"] is True


def test_a_copied_template_leaves_the_page_its_own_blocks(page, template):
    template.synced = False
    own = composite(template, [text("h3", "What the page typed", "h1")], locked=True)
    assert words(served(page, own)) == ["What the page typed"]
    assert words(stored(page, own)) == ["What the page typed"]
    assert served(page, own)["template"]["synced"] is False
    assert "locked" not in served(page, own)
    assert "locked" not in stored(page, own)


def test_a_block_whose_template_is_no_longer_synced_starts_from_its_blocks(page, template):
    template.synced = False
    assert words(served(page, composite(template))) == ["Our partners"]


def test_a_new_block_starts_from_the_template_whatever_its_empty_paragraph_carries(page, template):
    template.synced = False
    stub = [{"type": "p", "id": "x1", "blockWidth": "narrow", "children": [{"text": ""}]}]
    assert words(served(page, composite(template, stub))) == ["Our partners"]


def test_a_visitor_sees_the_blocks_of_a_private_synced_template(page, template):
    logout()
    assert words(served(page, composite(template))) == ["Our partners"]


def test_a_template_that_contains_itself_shows_itself_once(page, template):
    template.blocks = region(text("h3", "Our partners", "h1"), composite(template))
    node = served(page, composite(template))
    nested = node["children"][1]
    assert nested["children"] == EMPTY


def test_a_block_of_a_deleted_template_keeps_what_it_has(page, template):
    node = composite(template, [text("h3", "Kept", "h1")])
    api.content.delete(template)
    assert words(served(page, node)) == ["Kept"]


def test_the_published_page_renders_the_template_blocks(page, template, integration):
    html = render_blocks(page, integration["request"], region(composite(template)))
    assert '<section class="compositeblock compositeblock-partners">' in html
    assert "Our partners" in html


def test_a_reference_list_in_the_template_is_resolved_for_the_page(page, template):
    teaser = {
        "type": "ploneBlock",
        "@type": "teaser",
        "id": "t1",
        "href": [],
        "children": [{"text": ""}],
    }
    template.blocks = region(text("h3", "Our partners", "h1"), teaser)
    node = served(page, composite(template))
    assert [child.get("@type") for child in node["children"]] == [None, "teaser"]
