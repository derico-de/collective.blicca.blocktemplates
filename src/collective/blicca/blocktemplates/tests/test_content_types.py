"""The Composite Block Template type and the folder that holds it."""

import pytest
from Acquisition import aq_base
from plone import api
from plone.app.contenttypes.behaviors.leadimage import ILeadImage
from plone.app.testing import setRoles
from plone.app.testing import TEST_USER_ID
from plone.restapi.behaviors import IBlocks
from zope.i18n import translate

from collective.blicca.blocktemplates.setuphandlers import ensure_template_folder


PARAGRAPH = {"type": "p", "id": "p1", "children": [{"text": "Hello from the template"}]}


@pytest.fixture
def portal(integration):
    portal = integration["portal"]
    setRoles(portal, TEST_USER_ID, ["Manager"])
    return portal


@pytest.fixture
def folder(portal):
    return portal["block-templates"]


@pytest.fixture
def template(folder):
    return api.content.create(
        container=folder,
        type="CompositeBlockTemplate",
        id="gallery-ref-list",
        title="Gallery reference list",
        blocks={"main": {"@type": "plate", "value": [PARAGRAPH]}},
        blocks_layout={"items": []},
    )


def addable_ids(container):
    return [fti.getId() for fti in container.allowedContentTypes()]


def test_install_creates_the_template_folder(folder):
    assert folder.portal_type == "CompositeBlockTemplateFolder"
    assert folder.exclude_from_nav is True


def test_creating_the_folder_again_keeps_the_existing_one(portal, folder):
    assert aq_base(ensure_template_folder(portal)) is aq_base(folder)


def test_only_templates_are_addable_in_the_folder(folder):
    assert addable_ids(folder) == ["CompositeBlockTemplate"]


def test_neither_type_is_addable_elsewhere(portal):
    assert "CompositeBlockTemplate" not in addable_ids(portal)
    assert "CompositeBlockTemplateFolder" not in addable_ids(portal)


def test_template_is_blocks_enabled(template):
    assert IBlocks.providedBy(template)


def test_a_new_template_gives_each_page_a_copy(template):
    assert template.synced is False


def test_template_has_a_lead_image_for_the_template_chooser(template):
    assert ILeadImage.providedBy(template)


def test_template_view_renders_its_blocks(template):
    assert template.getLayout() == "aurora-blocks-view"
    html = template.restrictedTraverse("@@aurora-blocks-view")()
    assert "Hello from the template" in html


@pytest.mark.parametrize("record", ["plone.displayed_types", "plone.types_not_searched"])
def test_install_lists_both_types(portal, record):
    types = api.portal.get_registry_record(record)
    assert "CompositeBlockTemplate" in types
    assert "CompositeBlockTemplateFolder" in types


@pytest.mark.parametrize(
    "msgid, german",
    [
        ("Composite Block Template", "Kompositblock-Vorlage"),
        ("Composite Block Template Folder", "Ordner für Kompositblock-Vorlagen"),
        ("Keep pages in sync", "Seiten synchron halten"),
        ("Synced", "Synchron"),
        ("Yes", "Ja"),
        ("No", "Nein"),
    ],
)
def test_type_titles_are_translated(portal, msgid, german):
    translated = translate(msgid, domain="collective.blicca.blocktemplates", target_language="de")
    assert translated == german
