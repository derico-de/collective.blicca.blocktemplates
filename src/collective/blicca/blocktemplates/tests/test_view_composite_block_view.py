"""The public rendering of a composite block."""
import pytest
from plone import api
from plone.app.testing import setRoles
from plone.app.testing import TEST_USER_ID
from zope.component import getMultiAdapter
from zope.interface import alsoProvides

from collective.blicca.blocktemplates.interfaces import ICollectiveBliccaBlocktemplatesLayer


VIEW_NAME = "aurora-block-plone-collective.compositeblock"
HEADING = {"type": "h3", "id": "h1", "children": [{"text": "Our partners"}]}


@pytest.fixture
def render(integration):
    portal = integration["portal"]
    request = integration["request"]
    setRoles(portal, TEST_USER_ID, ["Manager"])
    alsoProvides(request, ICollectiveBliccaBlocktemplatesLayer)
    page = api.content.create(container=portal, type="Document", id="page", title="Page")

    def render(data):
        view = getMultiAdapter((page, request), name=VIEW_NAME)
        view.data = {"@type": "plone-collective.compositeblock", **data}
        return view()

    return render


def test_renders_the_copied_blocks_in_a_section_named_after_the_template(render):
    html = render({
        "template": {"id": "gallery-ref-list", "title": "Gallery"},
        "blocks": {"main": {"@type": "plate", "value": [HEADING]}},
    })
    assert '<section class="compositeblock compositeblock-gallery-ref-list">' in html
    assert "Our partners" in html


def test_a_template_id_unfit_for_a_class_is_reduced(render):
    html = render({
        "template": {"id": "Team Section!"},
        "blocks": {"main": {"@type": "plate", "value": [HEADING]}},
    })
    assert 'class="compositeblock compositeblock-team-section"' in html


def test_a_block_without_blocks_renders_nothing(render):
    assert render({"template": {"id": "gallery-ref-list"}}) == ""
