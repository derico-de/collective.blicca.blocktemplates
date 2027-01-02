"""The Block Templates control panel: the template folder's table in Site Setup."""

from Products.Five.browser import BrowserView
from zope.component import getMultiAdapter

from collective.blicca.blocktemplates.setuphandlers import TEMPLATE_FOLDER_ID


class TemplatesControlPanel(BrowserView):
    def folder_table(self):
        folder = self.context.get(TEMPLATE_FOLDER_ID)
        if folder is None:
            return None
        table = getMultiAdapter((folder, self.request), name="tabular_view")
        table.return_url = f"{self.context.absolute_url()}/@@{self.__name__}"
        return table
