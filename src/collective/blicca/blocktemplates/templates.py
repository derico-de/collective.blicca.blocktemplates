"""The Composite Block Templates as the editor inserts them."""
from plone import api
from plone.blicca.auroraeditor import MAIN_REGION
from plone.blicca.auroraeditor import PLATE_TYPE
from plone.blicca.auroraeditor.editing import serialize_blocks

from collective.blicca.blocktemplates.setuphandlers import TEMPLATE_TYPE


# The page's own title and description nodes; a template's are not part of the section.
DOCUMENT_NODE_TYPES = ("title", "description")


def template_nodes(template):
    """The top-level Plate nodes of a template's region, serialized for the editor."""
    region = (template.blocks or {}).get(MAIN_REGION) or {}
    if region.get("@type") != PLATE_TYPE:
        return []
    serialized = serialize_blocks(template, {MAIN_REGION: region})[MAIN_REGION]
    return [
        node
        for node in serialized.get("value") or []
        if isinstance(node, dict) and node.get("type") not in DOCUMENT_NODE_TYPES
    ]


def find_templates():
    # Templates have no language field, so a multilingual site's language filter keeps them.
    query = {"portal_type": TEMPLATE_TYPE, "sort_on": "getObjPositionInParent"}
    return [brain.getObject() for brain in api.content.find(**query)]


# A scale wide enough for a card in the template chooser.
PREVIEW_SCALE = "preview"


def preview_url(template):
    if not getattr(template, "image", None):
        return None
    return f"{template.absolute_url()}/@@images/image/{PREVIEW_SCALE}"


def template_record(template):
    return {
        "@id": template.absolute_url(),
        "UID": template.UID(),
        "id": template.getId(),
        "title": template.Title(),
        "description": template.Description(),
        "image": preview_url(template),
        "value": template_nodes(template),
    }
