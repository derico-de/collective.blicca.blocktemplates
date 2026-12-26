"""The Composite Block Template content type."""

from plone.dexterity.content import Item
from plone.supermodel import model
from zope import schema
from zope.interface import implementer

from collective.blicca.blocktemplates.i18n import _


class ICompositeBlockTemplate(model.Schema):
    """A set of blocks with their settings, edited with the Aurora editor.

    Its blocks come from the volto.blocks behavior.
    """

    synced = schema.Bool(
        title=_("Keep pages in sync"),
        description=_(
            "Pages that use this template show its current blocks and cannot change them. "
            "Otherwise each page gets a copy of the blocks to edit."
        ),
        default=False,
        required=False,
    )


@implementer(ICompositeBlockTemplate)
class CompositeBlockTemplate(Item):
    """A set of blocks authors insert as one composite block."""
