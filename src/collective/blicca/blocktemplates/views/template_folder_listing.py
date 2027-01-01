"""The standard listings of the template folder."""

from plone.app.contenttypes.browser.folder import FolderView
from Products.Five.browser.pagetemplatefile import ViewPageTemplateFile
from zope.component import getMultiAdapter

from collective.blicca.blocktemplates.i18n import _
from collective.blicca.blocktemplates.templates import is_synced
from collective.blicca.blocktemplates.templates import TEMPLATE_TYPE


SYNCED_FIELD = "synced"


class TemplateFolderView(FolderView):
    """Plone's folder view, for templates although they are kept out of site search."""

    add_button = ViewPageTemplateFile("add_button.pt")
    no_templates = ViewPageTemplateFile("no_templates.pt")

    @property
    def add_url(self):
        """The template's add form, ``None`` for users who cannot add one."""
        factories = getMultiAdapter((self.context, self.request), name="folder_factories")
        addable = factories.addable_types(include=[TEMPLATE_TYPE])
        return addable[0]["action"] if addable else None

    def results(self, **kwargs):
        # The stock listing shows only searchable types (plone.types_not_searched).
        kwargs.setdefault("portal_type", TEMPLATE_TYPE)
        return super().results(**kwargs)


class TemplateFolderTable(TemplateFolderView):
    """Plone's tabular_view with a Synced column after the title."""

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
