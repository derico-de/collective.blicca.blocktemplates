"""The standard listing of the template folder."""
import os

import plone.app.contenttypes.browser
from plone.app.contenttypes.browser.folder import FolderView
from Products.Five.browser.pagetemplatefile import ViewPageTemplateFile

from collective.blicca.blocktemplates.templates import TEMPLATE_TYPE


PLONE_TEMPLATES = os.path.join(os.path.dirname(plone.app.contenttypes.browser.__file__), "templates")


class TemplateFolderListing(FolderView):
    """Plone's folder listing, for templates although they are kept out of site search."""

    plone_listing = ViewPageTemplateFile("listing.pt", _prefix=PLONE_TEMPLATES)

    def results(self, **kwargs):
        # The stock listing shows only searchable types (plone.types_not_searched).
        kwargs.setdefault("portal_type", TEMPLATE_TYPE)
        return super().results(**kwargs)
