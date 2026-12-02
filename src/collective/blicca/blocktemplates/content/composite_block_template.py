"""The Composite Block Template content type."""
from plone.dexterity.content import Item
from plone.supermodel import model
from zope.interface import implementer


class ICompositeBlockTemplate(model.Schema):
    """A set of blocks with their settings, edited with the Aurora editor.

    Its blocks come from the volto.blocks behavior.
    """


@implementer(ICompositeBlockTemplate)
class CompositeBlockTemplate(Item):
    """A set of blocks authors insert as one composite block."""
