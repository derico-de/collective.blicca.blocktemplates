# `@plone-collective/aurora-compositeblock-block`

The composite block's Aurora half, and the source of the bundle committed into
`../src/collective/blicca/blocktemplates/static/`.

## Commands

```bash
pnpm install
pnpm build      # -> ../src/collective/blicca/blocktemplates/static/compositeblock-block.{js,css,js.map}
pnpm test       # reads the built bundle, so build first
pnpm typecheck
pnpm lint
```

Build artifacts are committed and never built at install time. Rebuild here
and commit the result whenever `src/` changes.

## Layout

- `src/index.tsx`: the block entry.
- `src/compositeblock/data.ts`: the stored block, the copy of a template and the paths into it.
- `src/compositeblock/templates.ts`: loads the templates from `@composite-block-templates`.
- `src/compositeblock/schema.ts`: the sidebar form; the copied blocks' fields are
  their own, addressed by path into the copy.
- `src/compositeblock/CompositeBlockEdit.tsx`: the canvas, with the picker and the reset bar.
- `src/compositeblock/TemplateDialog.tsx`: the template dialog, from the editor's shared `@plone/quanta` parts.
- `src/compositeblock/Nodes.tsx`: draws the copied nodes on the canvas and in Aurora's view.
- `src/compositeblock/CompositeBlockView.tsx`: the public rendering in Aurora proper.
- `src/styles.css`: the one stylesheet, scope-wrapped by the build.
