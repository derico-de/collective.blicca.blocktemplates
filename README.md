# collective.blicca.blocktemplates

A **Composite** block for the Aurora editor in [Plone](https://plone.org) Blicca.
Blicca is the former Plone Classic UI. Editors build a section once, as a
Composite Block Template, from the editor's ordinary blocks and their settings.
Authors then insert that section into any page in one step and fill it in.

Typical uses:

- a gallery section with a heading, an introduction and a Reference List;
- a call-to-action band, a team section, a FAQ layout the site repeats;
- the same section in several pre-set looks, one template each.

## Features

- **Templates are content.** A Composite Block Template is edited in the
  Aurora editor like any page, in `/block-templates`. Changing a template
  needs no deployment.
- **One step to insert.** "Block from template" in the editor's block chooser
  and slash menu lists the templates; the one picked is copied into the page.
- **A copy with a memory.** The copied blocks sit in a section that knows its
  template: **Reset to template** replaces them with the template's current
  blocks, keeping the section's own look.
- **Edited like the originals.** Plain text is typed in place. Each copied
  block's own settings appear in the sidebar, under the name it carries on
  the canvas ("Reference list 1").
- **Kept out of the way.** `/block-templates` is hidden from the navigation,
  and neither type shows up in the site search.

## Requirements

- Plone 6.0 or later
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
Template can be added, and no other folder of that type can be added.

Uninstalling takes both types out of the `plone.displayed_types` and
`plone.types_not_searched` lists. The folder and its templates are content and
stay.

## Writing a template

1. Go to `/block-templates` and add a **Composite Block Template**, for example
   "Gallery reference list", which ends up at `/block-templates/gallery-reference-list`.
2. The Aurora editor opens. Add the blocks the section consists of and set
   them up the way a new section should start.
3. Save.

Templates follow the site's workflow. In a private state they are visible to
editors only, and that is enough for authors with editing rights to insert them.

## Using a template

1. In a page, open the block chooser or type `/templ` and pick
   **Block from template**.
2. Pick a template. Templates without blocks are listed, but cannot be picked.
3. Type the words in place and set up the copied blocks in the sidebar. The
   sidebar's first fieldset holds the section's width and theme, and the
   editor's Style control applies to the whole section.

The copy does not follow later changes to the template. Select the section
and use **Reset to template** to take them over; that discards what was
typed into the copy.

Limits:

- Formatted text (bold, links) is shown, but only plain text is typed in
  place. Change formatted text in the template.
- The chooser entry is named "Block from template" in English, so the slash
  menu finds it by English words only.

## Markup and styling

The section renders as

```html
<section class="compositeblock compositeblock-gallery-reference-list">
  <!-- the copied blocks, rendered as on any page -->
</section>
```

where the second class is the template's id. Style one kind of section
through that class, and every section through `.compositeblock`.

## Author

Maik Derstappen, [derico.de](https://derico.de), <md@derico.de>

## License

GPL-2.0-or-later
