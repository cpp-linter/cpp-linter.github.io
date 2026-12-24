# cpp-linter.github.io

The source of <https://cpp-linter.github.io/>: the home page, Get started, the clang-format
playground, Why cpp-linter, the showcase, the blog and the community and sponsor pages.

[Website](https://cpp-linter.github.io/) ·
[Get started](https://cpp-linter.github.io/getting-started/) ·
[Discussions](https://github.com/orgs/cpp-linter/discussions)

## Build

```bash
pipx run nox -s docs       # build into site/
pipx run nox -s docs-live  # preview with live reload
```

## Versions in the examples

The [Update versions](https://github.com/cpp-linter/cpp-linter.github.io/actions/workflows/update-versions.yml)
workflow runs daily and opens a pull request when cpp-linter-hooks has a release newer than the
`rev:` in the pages' examples; the pull request merges itself when the `build` check passes. To do
it by hand, run `python3 scripts/update-versions.py`. Blog
posts keep the version of the day they were written.

## Files other projects use

Other repositories load these files from the published site, so do not rename or remove them
without updating those repositories:

- `docs/stylesheets/shared.css`, served at <https://cpp-linter.github.io/stylesheets/shared.css>,
  is loaded by the docs sites of cpp-linter-action, cpp-linter, clang-tools-pip and cpp-linter-rs.
  It carries the site's look (colors, header, fonts), so a change to it changes all of them.
- `docs/overrides/javascripts/shared.js`, served at
  <https://cpp-linter.github.io/javascripts/shared.js>, gives those sites and the static binaries
  download page this site's header. It is a template: the links come from `nav` in `mkdocs.yml`.
- `docs/fonts/`, served under `https://cpp-linter.github.io/fonts/`, holds the fonts that
  `shared.css` declares (SIL Open Font License 1.1). Keep the file names in sync with it.
- `docs/install-wheel.sh`, served at <https://cpp-linter.github.io/install-wheel.sh>, downloads
  wheels from the releases of the archived clang-tools-wheel repository. It stays so that old
  links keep working, and it points users to `pip install clang-format clang-tidy`.

## Contributing

See the [contributing guide](https://github.com/cpp-linter/.github/blob/main/CONTRIBUTING.md) and
[open an issue](https://github.com/cpp-linter/cpp-linter.github.io/issues) for anything wrong on the site.

## License

[MIT](https://github.com/cpp-linter/cpp-linter.github.io/blob/main/LICENSE)
