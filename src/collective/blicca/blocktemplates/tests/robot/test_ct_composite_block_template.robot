# ============================================================================
# DEXTERITY ROBOT TESTS
# ============================================================================
#
# Run this robot test stand-alone:
#
#  $ bin/test -s collective.blicca.blocktemplates -t test_ct_composite_block_template.robot --all
#
# Run this robot test with robot server (which is faster):
#
# 1) Start robot server:
#
# $ bin/robot-server --reload-path src collective.blicca.blocktemplates.testing.COLLECTIVE_BLICCA_BLOCKTEMPLATES_ACCEPTANCE_TESTING
#
# 2) Run robot tests:
#
# $ bin/robot tests/robot/test_ct_composite_block_template.robot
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

Scenario: As a site administrator I can add a CompositeBlockTemplate
  Given a logged-in site administrator
    and an add CompositeBlockTemplate form
   When I type 'My CompositeBlockTemplate' into the title field
    and I submit the form
   Then a CompositeBlockTemplate with the title 'My CompositeBlockTemplate' has been created


*** Keywords *****************************************************************

# --- GIVEN ------------------------------------------------------------------

a logged-in site administrator
  Enable autologin as  Site Administrator

an add CompositeBlockTemplate form
  Go To  ${PLONE_URL}/++add++CompositeBlockTemplate

a CompositeBlockTemplate '${title}'
  Create content  type=CompositeBlockTemplate  id=my-composite_block_template  title=${title}

# --- WHEN -------------------------------------------------------------------

I type '${title}' into the title field
  Input Text  name=form.widgets.IBasic.title  ${title}

I submit the form
  Click Button  Save

I go to the CompositeBlockTemplate view
  Go To  ${PLONE_URL}/my-composite_block_template
  Wait until page contains  Site Map


# --- THEN -------------------------------------------------------------------

a CompositeBlockTemplate with the title '${title}' has been created
  Wait until page contains  Site Map
  Page should contain  ${title}
  Page should contain  Item created

I can see the CompositeBlockTemplate title '${title}'
  Wait until page contains  Site Map
  Page should contain  ${title}
