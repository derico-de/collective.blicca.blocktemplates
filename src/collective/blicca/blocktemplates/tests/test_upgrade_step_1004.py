"""Upgrade step 1003 -> 1004 moves stored composite blocks into container blocks."""

from plone import api
from plone.app.testing import setRoles
from plone.app.testing import TEST_USER_ID
from plone.restapi.behaviors import IBlocks
from zope.interface import alsoProvides

from collective.blicca.blocktemplates.upgrades.v1004 import upgrade


HEADING = {"type": "h3", "id": "h1", "children": [{"text": "Our partners"}]}


def old_composite(*nodes, **data):
    return {
        "type": "ploneBlock",
        "@type": "plone-collective.compositeblock",
        "id": "c1",
        "template": {"UID": "u1", "id": "partners", "title": "Partners"},
        "blocks": {"main": {"@type": "plate", "value": list(nodes)}},
        "children": [{"text": ""}],
        **data,
    }


def page_with(portal, *nodes):
    page = api.content.create(container=portal, type="Document", id="page", title="Page")
    alsoProvides(page, IBlocks)
    page.blocks = {"main": {"@type": "plate", "value": list(nodes)}}
    page.reindexObject()
    return page


def test_a_composite_block_holds_its_copied_blocks_as_children(integration):
    portal = integration["portal"]
    setRoles(portal, TEST_USER_ID, ["Manager"])
    page = page_with(portal, old_composite(HEADING, blockWidth="layout"))
    upgrade(portal.portal_setup)
    (node,) = page.blocks["main"]["value"]
    assert node == {
        "type": "ploneContainer",
        "@type": "plone-collective.compositeblock",
        "id": "c1",
        "template": {"UID": "u1", "id": "partners", "title": "Partners"},
        "blockWidth": "layout",
        "children": [HEADING],
    }


def test_a_composite_block_inside_columns_and_inside_another_is_moved_too(integration):
    portal = integration["portal"]
    setRoles(portal, TEST_USER_ID, ["Manager"])
    inner = old_composite(HEADING, id="c2")
    page = page_with(
        portal,
        {
            "type": "column_group",
            "children": [{"type": "column", "children": [old_composite(inner)]}],
        },
    )
    upgrade(portal.portal_setup)
    outer = page.blocks["main"]["value"][0]["children"][0]["children"][0]
    assert outer["type"] == "ploneContainer"
    assert outer["children"][0]["type"] == "ploneContainer"
    assert outer["children"][0]["children"] == [HEADING]


def test_an_empty_composite_block_gets_a_paragraph(integration):
    portal = integration["portal"]
    setRoles(portal, TEST_USER_ID, ["Manager"])
    page = page_with(portal, old_composite())
    upgrade(portal.portal_setup)
    assert page.blocks["main"]["value"][0]["children"] == [
        {"type": "p", "children": [{"text": ""}]}
    ]


def test_the_site_root_is_moved_too(integration):
    portal = integration["portal"]
    setRoles(portal, TEST_USER_ID, ["Manager"])
    portal.blocks = {"main": {"@type": "plate", "value": [old_composite(HEADING)]}}
    upgrade(portal.portal_setup)
    assert portal.blocks["main"]["value"][0]["type"] == "ploneContainer"
