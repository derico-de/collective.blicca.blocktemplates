"""Tests for composite-block-templates REST API service."""
import pytest
from plone.app.testing import setRoles
from plone.app.testing import TEST_USER_ID

from collective.blicca.blocktemplates.testing import INTEGRATION_TESTING


class TestServiceCompositeBlockTemplates:
    """Test composite-block-templates REST API service."""

    layer = INTEGRATION_TESTING

    @pytest.fixture(autouse=True)
    def _setup(self, integration):
        self.portal = integration["portal"]
        setRoles(self.portal, TEST_USER_ID, ["Manager"])

    def test_service_importable(self):
        """Test the service class can be imported."""
        from collective.blicca.blocktemplates.api.services.composite_block_templates.get import CompositeBlockTemplatesGet

        assert CompositeBlockTemplatesGet is not None
