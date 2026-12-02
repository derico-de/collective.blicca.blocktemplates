"""GET @composite-block-templates: the templates the composite block offers."""
from plone.restapi.services import Service

from collective.blicca.blocktemplates.templates import find_templates
from collective.blicca.blocktemplates.templates import template_record


class CompositeBlockTemplatesGet(Service):
    def reply(self):
        return {
            "@id": f"{self.context.absolute_url()}/@composite-block-templates",
            "items": [template_record(template) for template in find_templates(self.request)],
        }
