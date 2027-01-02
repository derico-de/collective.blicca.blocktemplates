# collective.blicca.blocktemplates

A **Composite** block for the Aurora editor in [Plone](https://plone.org) Blicca.
Blicca is the former Plone Classic UI. Editors build a section once, as a
Composite Block Template, from the editor's ordinary blocks and their settings.
Authors then insert that section into any page in one step and fill it in.

Typical uses:

- a gallery section with a heading, an introduction and a Reference List;
- a call-to-action band, a team section, a FAQ layout the site repeats;
- the same section in several pre-set looks, one template each.

## Screenshots

The dialog to pick a template, opened with **Block from template**:

![A dialog with a search field and three templates, one marked as synced](https://raw.githubusercontent.com/derico-de/collective.blicca.blocktemplates/main/docs/screenshots/template-dialog.png)

The section it adds to the page:

![A section on the editor canvas with the template's name, a Reset to template button and the copied blocks](https://raw.githubusercontent.com/derico-de/collective.blicca.blocktemplates/main/docs/screenshots/section.png)

## Features

- **Templates are content.** A Composite Block Template is edited in the
  Aurora editor like any page, in `/block-templates`. Changing a template
  needs no deployment.
- **One step to insert.** "Block from template" in the editor's block chooser
  and slash menu opens a dialog with a card per template, its picture and a
  search; the one picked is copied into the page.
- **A copy with a memory.** The copied blocks sit in a section that knows its
  template: **Reset to template** replaces them with the template's current
  blocks, keeping the section's own look.
- **Edited like the rest of the page.** The copied blocks are blocks of the
  page: authors type and format their text, add, move and remove blocks in
  the section, and a Plone block in it opens its own settings.
- **Synced or copied, the template decides.** A template set to keep pages
  in sync appears on every page as it is now: change the template, and all
  pages show the change. Otherwise each page gets a copy its authors edit.
- **Managed from Site Setup.** The **Block Templates** control panel lists the
  templates and adds new ones.
- **Kept out of the way.** `/block-templates` is hidden from the navigation,
  and neither type shows up in the site search.

## Requirements

- Plone 6.2 or later
- `plone.blicca.auroraeditor` 2.0.0a1 or later

## Installation

Add the package to your project's dependencies:

```toml
# pyproject.toml
dependencies = [
    "collective.blicca.blocktemplates",
]
```

Then install **Collective Blicca Blocktemplates** from Plone's Add-ons control
panel, or apply the `collective.blicca.blocktemplates:default` profile.

Installing creates the folder `/block-templates` (a Composite Block Template
Folder, titled "Block Templates"). It is the only place a Composite Block
Template can be added, and no other folder of that type can be added. It
lists its templates in a table, like Plone's tabular view, with a **Synced**
column and an **Add block template** button above it.

The **Block Templates** control panel in Site Setup shows the same table to
everyone who can open Site Setup. Adding a template from there leads back to the
control panel after the editor's Save or Cancel. Editors without that access
work in `/block-templates`.

Uninstalling takes both types out of the `plone.displayed_types` and
`plone.types_not_searched` lists and removes the control panel. The folder and
its templates are content and stay.

## Writing a template

1. In Site Setup, open **Block Templates** and press **Add block template**.
   Name the template, for example "Gallery reference list", which ends up at
   `/block-templates/gallery-reference-list`.
2. The Aurora editor opens. Add the blocks the section consists of and set
   them up the way a new section should start.
3. Save.
4. Optionally give the template a picture on the **Content** tab, as its lead
   image. The template dialog shows it on the template's card; without one,
   the card shows the block's icon.

Templates follow the site's workflow. In a private state they are visible to
editors only, and that is enough for authors with editing rights to insert them.

## Using a template

1. In a page, open the block chooser or type `/templ` and pick
   **Block from template**. The template dialog opens.
2. Pick a template, or search for one by its title and description.
   Templates without blocks are listed, but cannot be picked. A block closed
   without a template keeps a **Choose template** button that opens the
   dialog again.
3. Edit the section's blocks like any blocks of the page. With the caret in
   the section's text, the sidebar shows the section's width and theme, and
   the editor's Style control applies to the whole section; a Plone block in
   the section shows its own settings.

The copy does not follow later changes to the template. Select the section
and use **Reset to template** to take them over; that discards what was
typed into the copy.

Limits:

- The chooser entry is named "Block from template" in English, so the slash
  menu finds it by English words only.

## Synced templates

Check **Keep pages in sync** on a template's **Content** tab to make it a
synced template. Its dialog card carries a "Synced" mark, and the
`/block-templates` table says "Yes" in its **Synced** column.

- A page shows the template's current blocks, on the published page and in
  the editor. Authors cannot change them there: the editor shows them
  read-only, a press on them selects the section, and the bar of the
  selected section links to the template instead of offering a reset. The section's width, theme and style stay the
  page's own.
- The page stores only the reference to the template. A save that sends
  blocks of its own for the section does not store them.
- Visitors see the blocks even when the template itself is private: making
  a template synced publishes its blocks wherever it is used.
- The setting applies to every page that uses the template, whenever it
  changes. Turn it on, and pages that hold a copy show the template instead;
  their copy is dropped the next time the page is saved. Turn it off, and
  every synced section becomes a copy of the template as it is then, which
  its page's authors can edit.
- A synced section's words are not part of its page's search text.

## Markup and styling

The section renders as

```html
<section class="compositeblock compositeblock-gallery-reference-list">
  <!-- the section's blocks, rendered as on any page -->
</section>
```

where the second class is the template's id. Style one kind of section
through that class, and every section through `.compositeblock`.

## Author

Maik Derstappen, [derico.de](https://derico.de), <md@derico.de>

## License

GPL-2.0-or-later
