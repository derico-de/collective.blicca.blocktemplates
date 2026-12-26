"""The standard listings of the template folder."""

import os

import plone.app.contenttypes.browser
from plone.app.contenttypes.browser.folder import FolderView
from Products.Five.browser.pagetemplatefile import ViewPageTemplateFile

from collective.blicca.blocktemplates.i18n import _
from collective.blicca.blocktemplates.templates import is_synced
from collective.blicca.blocktemplates.templates import TEMPLATE_TYPE


PLONE_TEMPLATES = os.path.join(
    os.path.dirname(plone.app.contenttypes.browser.__file__), "templates"
)
SYNCED_FIELD = "synced"


class TemplateFolderView(FolderView):
    """Plone's folder view, for templates although they are kept out of site search."""

    def results(self, **kwargs):
        # The stock listing shows only searchable types (plone.types_not_searched).
        kwargs.setdefault("portal_type", TEMPLATE_TYPE)
        return super().results(**kwargs)


class TemplateFolderListing(TemplateFolderView):
    """Plone's listing_view, synced templates marked."""

    plone_listing = ViewPageTemplateFile("listing.pt", _prefix=PLONE_TEMPLATES)


class TemplateFolderTable(TemplateFolderView):
    """Plone's tabular_view with a Synced column after the title."""

    index = ViewPageTemplateFile("listing_tabular.pt", _prefix=PLONE_TEMPLATES)

    def __call__(self):
        return self.index()

    @property
    def tabular_fields(self):
        fields = super().tabular_fields
        fields.insert(fields.index("Title") + 1, SYNCED_FIELD)
        return fields

    def tabular_field_label(self, field):
        if field == SYNCED_FIELD:
            return _("Synced")
        return super().tabular_field_label(field)

    def tabular_fielddata(self, item, fieldname):
        if fieldname == SYNCED_FIELD:
            return {"value": _("Yes") if is_synced(item.getObject()) else _("No")}
        return super().tabular_fielddata(item, fieldname)
