"""Test collective.blicca.blocktemplates installation."""

import pytest
from plone import api
from plone.app.testing import setRoles
from plone.app.testing import TEST_USER_ID


class TestSetup:
    """Test installation and setup."""

    @pytest.fixture(autouse=True)
    def _setup(self, integration):
        self.portal = integration["portal"]

    def test_addon_installed(self):
        """Test addon is installed."""
        installer = api.addon.get_installer(self.portal)
        assert installer.is_product_installed("collective.blicca.blocktemplates")

    def test_browserlayer(self):
        from plone.browserlayer import utils

        from collective.blicca.blocktemplates.interfaces import ICollectiveBliccaBlocktemplatesLayer

        assert ICollectiveBliccaBlocktemplatesLayer in utils.registered_layers()


class TestUninstall:
    """Test uninstallation."""

    @pytest.fixture(autouse=True)
    def _setup(self, integration):
        self.portal = integration["portal"]
        setRoles(self.portal, TEST_USER_ID, ["Manager"])
        self.installer = api.addon.get_installer(self.portal)
        self.installer.uninstall_product("collective.blicca.blocktemplates")

    def test_addon_uninstalled(self):
        """Test addon is uninstalled."""
        assert not self.installer.is_product_installed("collective.blicca.blocktemplates")

    @pytest.mark.parametrize("record", ["plone.displayed_types", "plone.types_not_searched"])
    def test_types_leave_the_registry_lists(self, record):
        types = api.portal.get_registry_record(record)
        assert "CompositeBlockTemplate" not in types
        assert "CompositeBlockTemplateFolder" not in types

    def test_the_block_leaves_the_editor(self):
        registry = self.portal.portal_registry
        assert f"{ADDON_RECORD}.bundle" not in registry.records

    def test_the_control_panel_is_removed(self):
        actions = self.portal.portal_controlpanel.listActions()
        assert "block-templates-controlpanel" not in [action.id for action in actions]

    def test_template_folder_stays(self):
        assert "block-templates" in self.portal.objectIds()


ADDON_RECORD = (
    "plone.blicca.auroraeditor.blockaddons/collective.blicca.blocktemplates.compositeblock"
)


def test_the_block_is_registered_with_the_editor(integration):
    bundle = api.portal.get_registry_record(f"{ADDON_RECORD}.bundle")
    assert bundle == "++plone++collective.blicca.blocktemplates/compositeblock-block.js"
    assert api.portal.get_registry_record(f"{ADDON_RECORD}.types") == [
        "plone-collective.compositeblock"
    ]
