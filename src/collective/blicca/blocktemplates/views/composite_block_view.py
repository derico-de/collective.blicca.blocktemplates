"""The public renderer (``@@aurora-block-plone-collective.compositeblock``)."""
import re

from plone.blicca.auroraeditor import MAIN_REGION
from plone.blicca.auroraeditor import PLATE_TYPE
from plone.blicca.auroraeditor.rendering import BaseBlockView
from plone.blicca.auroraeditor.rendering import render_blocks


NOT_IN_CLASS_NAME = re.compile(r"[^a-z0-9_-]+")


class CompositeBlockView(BaseBlockView):
    """Render the copied template blocks through the host, in one section."""

    def nodes(self):
        region = (self.data.get("blocks") or {}).get(MAIN_REGION) or {}
        value = region.get("value")
        return value if isinstance(value, list) else []

    def children(self):
        return render_blocks(
            self.context,
            self.request,
            {MAIN_REGION: {"@type": PLATE_TYPE, "value": self.nodes()}},
        )

    def css_class(self):
        """``compositeblock compositeblock-gallery-ref-list`` for template ``gallery-ref-list``."""
        template_id = (self.data.get("template") or {}).get("id") or ""
        modifier = NOT_IN_CLASS_NAME.sub("-", template_id.lower()).strip("-")
        return f"compositeblock compositeblock-{modifier}" if modifier else "compositeblock"

    def __call__(self):
        return self.index() if self.nodes() else ""
