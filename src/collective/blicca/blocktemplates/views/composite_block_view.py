"""The public renderer (``@@aurora-block-plone-collective.compositeblock``)."""

import re

from plone.blicca.auroraeditor.rendering import BaseBlockView


NOT_IN_CLASS_NAME = re.compile(r"[^a-z0-9_-]+")


class CompositeBlockView(BaseBlockView):
    """The blocks it holds, rendered by the host, in one section named after the template."""

    def css_class(self):
        """``compositeblock compositeblock-gallery-ref-list`` for template ``gallery-ref-list``."""
        template_id = (self.data.get("template") or {}).get("id") or ""
        modifier = NOT_IN_CLASS_NAME.sub("-", template_id.lower()).strip("-")
        return f"compositeblock compositeblock-{modifier}" if modifier else "compositeblock"

    def __call__(self):
        return self.index() if self.children else ""
