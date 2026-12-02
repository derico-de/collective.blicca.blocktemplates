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


def find_templates(request):
    query = {"portal_type": TEMPLATE_TYPE, "sort_on": "getObjPositionInParent"}
    if is_multilingual(request):
        # plone.app.multilingual narrows every query to the current language.
        query["Language"] = "all"
    return [brain.getObject() for brain in api.content.find(**query)]


def is_multilingual(request):
    try:
        from plone.app.multilingual.interfaces import IPloneAppMultilingualInstalled
    except ImportError:
        return False
    return IPloneAppMultilingualInstalled.providedBy(request)


def template_record(template):
    return {
        "@id": template.absolute_url(),
        "UID": template.UID(),
        "id": template.getId(),
        "title": template.Title(),
        "description": template.Description(),
        "value": template_nodes(template),
    }
