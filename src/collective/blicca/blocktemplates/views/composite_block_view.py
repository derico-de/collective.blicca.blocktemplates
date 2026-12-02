"""CompositeBlockView browser view.

Renders a composite block on the public page
"""
from Products.Five.browser import BrowserView


class CompositeBlockView(BrowserView):
    """Renders a composite block on the public page"""

    # If you need to override the template registered in configure.zcml:
    # index = ViewPageTemplateFile("composite_block_view.pt")

    def __call__(self):
        return self.index()
