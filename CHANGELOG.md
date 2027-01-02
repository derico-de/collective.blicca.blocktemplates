# Changelog

## 1.0.0a1 (unreleased)

- Add the Composite Block Template type, a blocks-enabled item edited with the
  Aurora editor, and the Composite Block Template Folder the install creates
  at `/block-templates` to hold the templates. Both types stay out of the site
  search.
- Add the composite block, "Block from template" in the Aurora editor: it
  copies a template's blocks into a section named after the template, with
  in-place text, each copied block's settings in the sidebar, and a reset to
  the template.
- Choose the template in a dialog with a card per template, showing the
  template's lead image, and a search. Templates get the lead image behavior
  (upgrade step 1003).
- Add synced templates: with "Keep pages in sync" on, every page that uses
  the template shows its current blocks and cannot change them; the page
  stores only the reference.
- Make the composite block a container block of the Aurora editor: the
  section's blocks are blocks of the page, edited in place with the editor's
  own tools, formatted text included. Synced sections show theirs locked.
  Upgrade step 1004 moves stored composite blocks to the new shape.
- List the templates in the template folder like a normal folder, as a
  table with a "Synced" column; the standard view marks synced ones. The
  stock listings left them out: they are kept out of site search. Upgrade
  step 1005 makes the table the folder's default view.
- Require Plone 6.2 and `plone.weaver`. The template folder's standard view is
  Plone's own listing with the "Synced" mark patched in instead of a copy, so
  changes from Plone, and patches from a theme, reach it too.
- Show screenshots in the README.
- Show an "Add block template" button above the templates in the template
  folder. An empty folder says so and links to the same form.
- Add the "Block Templates" control panel, which shows the template folder's
  table in Site Setup (upgrade step 1006). Adding a template from there leads
  back to it.
- Fix `locales/update.py`, which looked for the catalogs outside the package
  and synced them before it rebuilt the template.
