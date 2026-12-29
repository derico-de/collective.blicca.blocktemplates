"""Testing setup for collective.blicca.blocktemplates."""

import os

import plone.app.theming
import plone.blicca.auroraeditor
import plone.restapi
import plone.volto
import plone.weaver
from plone.app.contenttypes.testing import PLONE_APP_CONTENTTYPES_FIXTURE
from plone.app.testing import FunctionalTesting
from plone.app.testing import IntegrationTesting
from plone.app.testing import PloneSandboxLayer
from plone.app.testing import SITE_OWNER_NAME
from plone.app.testing import SITE_OWNER_PASSWORD
from plone.blicca.auroraeditor.testing import PLONE_BLICCA_AURORAEDITOR_BROWSER_FIXTURE
from plone.testing.zope import WSGI_SERVER_FIXTURE

import collective.blicca.blocktemplates


class CollectiveBliccaBlocktemplatesLayer(PloneSandboxLayer):
    """Custom testing layer for collective.blicca.blocktemplates."""

    defaultBases = (PLONE_APP_CONTENTTYPES_FIXTURE,)

    def setUpZope(self, app, configurationContext):
        """Set up Zope."""
        # Compile .po -> .mo so add-on translations load during tests.
        os.environ.setdefault("zope_i18n_compile_mo_files", "true")
        self.loadZCML(package=plone.app.theming)
        self.loadZCML(package=plone.restapi)
        # plone.volto's ZCML (never its profile) registers the volto.blocks
        # behavior the template type enables, as z3c.autoinclude does in a site.
        self.loadZCML(package=plone.volto)
        self.loadZCML(package=plone.blicca.auroraeditor)
        self.loadZCML(package=collective.blicca.blocktemplates)
        self.loadZCML(name="overrides.zcml", package=plone.weaver)

    def setUpPloneSite(self, portal):
        """Set up Plone site."""
        self.applyProfile(portal, "plone.restapi:default")
        self.applyProfile(portal, "plone.blicca.auroraeditor:default")
        self.applyProfile(portal, "collective.blicca.blocktemplates:default")


FIXTURE = CollectiveBliccaBlocktemplatesLayer()

INTEGRATION_TESTING = IntegrationTesting(
    bases=(FIXTURE,),
    name="CollectiveBliccaBlocktemplatesLayer:IntegrationTesting",
)

FUNCTIONAL_TESTING = FunctionalTesting(
    bases=(FIXTURE,),
    name="CollectiveBliccaBlocktemplatesLayer:FunctionalTesting",
)

ACCEPTANCE_TESTING = FunctionalTesting(
    bases=(FIXTURE, WSGI_SERVER_FIXTURE),
    name="CollectiveBliccaBlocktemplatesLayer:AcceptanceTesting",
)


class CollectiveBliccaBlocktemplatesE2ELayer(PloneSandboxLayer):
    """The site the browser tests drive: the editor's browser base with this
    add-on installed."""

    defaultBases = (PLONE_BLICCA_AURORAEDITOR_BROWSER_FIXTURE,)

    def setUpZope(self, app, configurationContext):
        self.loadZCML(package=collective.blicca.blocktemplates)

    def setUpPloneSite(self, portal):
        self.applyProfile(portal, "collective.blicca.blocktemplates:default")


E2E_FIXTURE = CollectiveBliccaBlocktemplatesE2ELayer()

E2E_TESTING = FunctionalTesting(
    bases=(E2E_FIXTURE, WSGI_SERVER_FIXTURE),
    name="CollectiveBliccaBlocktemplatesLayer:E2ETesting",
)


# Test credentials
TEST_USER_ID = "testuser"
TEST_USER_NAME = "testuser"
SITE_OWNER_NAME = SITE_OWNER_NAME
SITE_OWNER_PASSWORD = SITE_OWNER_PASSWORD
