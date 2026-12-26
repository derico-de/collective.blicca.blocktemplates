"""Setup handlers for collective.blicca.blocktemplates."""

from plone import api
from plone.base.interfaces import INonInstallable
from plone.dexterity.utils import createContentInContainer
from zope.interface import implementer


TEMPLATE_FOLDER_ID = "block-templates"
TEMPLATE_FOLDER_TYPE = "CompositeBlockTemplateFolder"
TEMPLATE_TYPE = "CompositeBlockTemplate"
OWN_TYPES = (TEMPLATE_FOLDER_TYPE, TEMPLATE_TYPE)
TYPE_LIST_RECORDS = ("plone.displayed_types", "plone.types_not_searched")


@implementer(INonInstallable)
class HiddenProfiles:
    def getNonInstallableProfiles(self):
        return [
            "collective.blicca.blocktemplates:uninstall",
        ]


def ensure_template_folder(portal):
    """Create /block-templates unless it exists; return it."""
    folder = portal.get(TEMPLATE_FOLDER_ID)
    if folder is not None:
        return folder
    # The folder type is addable nowhere, so the install alone creates it.
    return createContentInContainer(
        portal,
        TEMPLATE_FOLDER_TYPE,
        checkConstraints=False,
        id=TEMPLATE_FOLDER_ID,
        title="Block Templates",
        exclude_from_nav=True,
    )


def post_install(context):
    ensure_template_folder(api.portal.get())


def uninstall(context):
    """Take the types out of the registry lists the install added them to.

    The folder and its templates are content and stay.
    """
    for name in TYPE_LIST_RECORDS:
        types = api.portal.get_registry_record(name, default=None)
        if types is None:
            continue
        remaining = [portal_type for portal_type in types if portal_type not in OWN_TYPES]
        api.portal.set_registry_record(name, type(types)(remaining))
