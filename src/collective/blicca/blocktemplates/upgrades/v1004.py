"""Move composite blocks into container blocks."""

import logging

from plone import api
from plone.restapi.behaviors import IBlocks


logger = logging.getLogger(__name__)

COMPOSITE_BLOCK_TYPE = "plone-collective.compositeblock"
EMPTY_CHILDREN = [{"type": "p", "children": [{"text": ""}]}]


def copied_nodes(node):
    value = ((node.get("blocks") or {}).get("main") or {}).get("value")
    return value if isinstance(value, list) else []


def as_container(node):
    """``{"type": "ploneBlock", "blocks": {"main": {"value": [h3]}}}`` becomes
    ``{"type": "ploneContainer", "children": [h3]}``.
    """
    data = {key: value for key, value in node.items() if key not in ("type", "blocks", "children")}
    children = converted(copied_nodes(node))[0] or EMPTY_CHILDREN
    return {**data, "type": "ploneContainer", "children": children}


def converted(nodes):
    """The nodes with every composite block made a container block, and whether any was."""
    changed = False
    result = []
    for node in nodes:
        if not isinstance(node, dict):
            result.append(node)
            continue
        if node.get("type") == "ploneBlock" and node.get("@type") == COMPOSITE_BLOCK_TYPE:
            result.append(as_container(node))
            changed = True
            continue
        children = node.get("children")
        if isinstance(children, list):
            new_children, children_changed = converted(children)
            if children_changed:
                node = {**node, "children": new_children}
                changed = True
        result.append(node)
    return result, changed


def migrate(obj):
    blocks = getattr(obj, "blocks", None)
    if not isinstance(blocks, dict):
        return False
    new_blocks = dict(blocks)
    changed = False
    for block_id, block in blocks.items():
        if isinstance(block, dict) and isinstance(block.get("value"), list):
            value, block_changed = converted(block["value"])
            if block_changed:
                new_blocks[block_id] = {**block, "value": value}
                changed = True
    if changed:
        obj.blocks = new_blocks
    return changed


def upgrade(context):
    """Upgrade from profile version 1003 to 1004."""
    portal = api.portal.get()
    objects = [portal] + [
        brain.getObject() for brain in api.content.find(object_provides=IBlocks.__identifier__)
    ]
    count = sum(migrate(obj) for obj in objects)
    logger.info("Moved the composite blocks of %s objects into container blocks", count)
