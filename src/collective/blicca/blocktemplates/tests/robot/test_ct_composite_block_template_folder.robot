# ============================================================================
# DEXTERITY ROBOT TESTS
# ============================================================================
#
# Run this robot test stand-alone:
#
#  $ bin/test -s collective.blicca.blocktemplates -t test_ct_composite_block_template_folder.robot --all
#
# Run this robot test with robot server (which is faster):
#
# 1) Start robot server:
#
# $ bin/robot-server --reload-path src collective.blicca.blocktemplates.testing.COLLECTIVE_BLICCA_BLOCKTEMPLATES_ACCEPTANCE_TESTING
#
# 2) Run robot tests:
#
# $ bin/robot tests/robot/test_ct_composite_block_template_folder.robot
#
# See the http://docs.plone.org for further details (search for robot
# framework).
#
# ============================================================================

*** Settings *****************************************************************

Resource  plone/app/robotframework/selenium.robot
Resource  plone/app/robotframework/keywords.robot

Library  Remote  ${PLONE_URL}/RobotRemote

Test Setup  Open test browser
Test Teardown  Close all browsers


*** Test Cases ***************************************************************

Scenario: As a site administrator I can add a CompositeBlockTemplateFolder
  Given a logged-in site administrator
    and an add CompositeBlockTemplateFolder form
   When I type 'My CompositeBlockTemplateFolder' into the title field
    and I submit the form
   Then a CompositeBlockTemplateFolder with the title 'My CompositeBlockTemplateFolder' has been created


*** Keywords *****************************************************************

# --- GIVEN ------------------------------------------------------------------

a logged-in site administrator
  Enable autologin as  Site Administrator

an add CompositeBlockTemplateFolder form
  Go To  ${PLONE_URL}/++add++CompositeBlockTemplateFolder

a CompositeBlockTemplateFolder '${title}'
  Create content  type=CompositeBlockTemplateFolder  id=my-composite_block_template_folder  title=${title}

# --- WHEN -------------------------------------------------------------------

I type '${title}' into the title field
  Input Text  name=form.widgets.IBasic.title  ${title}

I submit the form
  Click Button  Save

I go to the CompositeBlockTemplateFolder view
  Go To  ${PLONE_URL}/my-composite_block_template_folder
  Wait until page contains  Site Map


# --- THEN -------------------------------------------------------------------

a CompositeBlockTemplateFolder with the title '${title}' has been created
  Wait until page contains  Site Map
  Page should contain  ${title}
  Page should contain  Item created

I can see the CompositeBlockTemplateFolder title '${title}'
  Wait until page contains  Site Map
  Page should contain  ${title}
