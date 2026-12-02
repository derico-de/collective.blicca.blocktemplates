"""Composite Block Template Folder content type."""
from plone.dexterity.content import Container
from plone.supermodel import model
from zope.interface import implementer


class ICompositeBlockTemplateFolder(model.Schema):
    """Schema for Composite Block Template Folder content type.

    Holds the Composite Block Templates authors insert as composite blocks
    """

    # If you want, you can load an XML model created TTW here and
    # customize it in Python (the stub ships next to this module):
    #
    # model.load("composite_block_template_folder.xml")

    # Add your fields here. Examples:
    #
    # from plone.app.textfield import RichText
    # from plone.namedfile.field import NamedBlobFile
    # from plone.namedfile.field import NamedBlobImage
    # from plone.supermodel import directives
    # from z3c.form.browser.radio import RadioFieldWidget
    #
    # directives.fieldset(
    #     "extra",
    #     label="Extra",
    #     fields=["extra_info"],
    # )
    #
    # text = RichText(
    #     title="Body text",
    #     required=False,
    # )
    #
    # image = NamedBlobImage(
    #     title="Lead image",
    #     required=False,
    # )
    #
    # attachment = NamedBlobFile(
    #     title="Attachment",
    #     required=False,
    # )
    #
    # directives.widget(category=RadioFieldWidget)
    # category = schema.Choice(
    #     title="Category",
    #     vocabulary="plone.app.vocabularies.PortalTypes",
    #     required=False,
    # )
    #
    # url = schema.URI(
    #     title="URL",
    #     required=False,
    # )

    pass


@implementer(ICompositeBlockTemplateFolder)
class CompositeBlockTemplateFolder(Container):
    """Composite Block Template Folder content class.

    Holds the Composite Block Templates authors insert as composite blocks
    """
