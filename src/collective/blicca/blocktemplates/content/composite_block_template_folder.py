"""The folder that holds the Composite Block Templates."""

from plone.dexterity.content import Container
from plone.supermodel import model
from zope.interface import implementer


class ICompositeBlockTemplateFolder(model.Schema):
    """The folder the install creates at /block-templates."""


@implementer(ICompositeBlockTemplateFolder)
class CompositeBlockTemplateFolder(Container):
    """Holds the Composite Block Templates."""
