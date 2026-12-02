"""composite-block-templates REST API service.

Lists the Composite Block Templates with their blocks
"""
from plone.restapi.services import Service
from zope.interface import implementer
from zope.publisher.interfaces import IPublishTraverse


@implementer(IPublishTraverse)
class CompositeBlockTemplatesGet(Service):
    """Lists the Composite Block Templates with their blocks

    Endpoint: GET @composite-block-templates
    """

    def __init__(self, context, request):
        super().__init__(context, request)
        self.params = []

    def publishTraverse(self, request, name):
        """Handle URL path segments after the endpoint."""
        self.params.append(name)
        return self

    def reply(self):
        """Return the JSON response."""
        return {
            "service": "@composite-block-templates",
            "status": "ok",
            "params": self.params,
            # Add your response data here
        }
