"""The composite block's serialization: a synced template's blocks come live from the template."""

from plone.base.interfaces import IPloneSiteRoot
from plone.restapi.behaviors import IBlocks
from plone.restapi.interfaces import IBlockFieldDeserializationTransformer
from plone.restapi.interfaces import IBlockFieldSerializationTransformer
from zope.annotation.interfaces import IAnnotations
from zope.component import adapter
from zope.interface import implementer

from collective.blicca.blocktemplates.interfaces import ICollectiveBliccaBlocktemplatesLayer
from collective.blicca.blocktemplates.templates import find_template
from collective.blicca.blocktemplates.templates import is_synced
from collective.blicca.blocktemplates.templates import template_nodes


COMPOSITE_BLOCK_TYPE = "plone-collective.compositeblock"
SERVING_KEY = "collective.blicca.blocktemplates.serving"
# What a synced block stores in place of the template's blocks.
EMPTY_CHILDREN = [{"type": "p", "children": [{"text": ""}]}]


def template_of(value):
    return find_template((value.get("template") or {}).get("UID"))


def with_template_ref(value, template):
    ref = {
        **(value.get("template") or {}),
        "id": template.getId(),
        "title": template.Title(),
        "synced": is_synced(template),
    }
    value = {**value, "template": ref}
    if ref["synced"]:
        value["locked"] = True
    else:
        value.pop("locked", None)
    return value


def is_empty_paragraph(node):
    leaves = node.get("children") or []
    return node.get("type") == "p" and all(
        set(leaf) == {"text"} and not leaf["text"].strip() for leaf in leaves
    )


def has_own_blocks(value):
    children = [child for child in value.get("children") or [] if isinstance(child, dict)]
    return not all(is_empty_paragraph(child) for child in children)


class CompositeBlockSerializerBase:
    """Serve a synced template's current blocks, and a starting copy to a block that has none."""

    order = 100
    block_type = COMPOSITE_BLOCK_TYPE

    def __init__(self, context, request):
        self.context = context
        self.request = request

    def __call__(self, value):
        template = template_of(value)
        if template is None:
            return value
        value = with_template_ref(value, template)
        value["template"]["@id"] = template.absolute_url()
        if has_own_blocks(value) and not is_synced(template):
            return value
        # A template holding a synced block of itself would serve itself forever.
        serving = IAnnotations(self.request).setdefault(SERVING_KEY, set())
        uid = template.UID()
        if uid in serving:
            return value
        serving.add(uid)
        try:
            nodes = template_nodes(template)
        finally:
            serving.discard(uid)
        if nodes:
            value["children"] = nodes
        return value


@implementer(IBlockFieldSerializationTransformer)
@adapter(IBlocks, ICollectiveBliccaBlocktemplatesLayer)
class CompositeBlockSerializer(CompositeBlockSerializerBase):
    """For content with the IBlocks behavior."""


@implementer(IBlockFieldSerializationTransformer)
@adapter(IPloneSiteRoot, ICollectiveBliccaBlocktemplatesLayer)
class CompositeBlockSerializerRoot(CompositeBlockSerializerBase):
    """For blocks stored on the site root."""


class CompositeBlockDeserializerBase:
    """Store no copy of a synced template's blocks: the template's own are shown."""

    order = 100
    block_type = COMPOSITE_BLOCK_TYPE

    def __init__(self, context, request):
        self.context = context
        self.request = request

    def __call__(self, value):
        template = template_of(value)
        if template is None:
            return value
        value = with_template_ref(value, template)
        if is_synced(template):
            value["children"] = EMPTY_CHILDREN
        return value


@implementer(IBlockFieldDeserializationTransformer)
@adapter(IBlocks, ICollectiveBliccaBlocktemplatesLayer)
class CompositeBlockDeserializer(CompositeBlockDeserializerBase):
    """For content with the IBlocks behavior."""


@implementer(IBlockFieldDeserializationTransformer)
@adapter(IPloneSiteRoot, ICollectiveBliccaBlocktemplatesLayer)
class CompositeBlockDeserializerRoot(CompositeBlockDeserializerBase):
    """For blocks stored on the site root."""
