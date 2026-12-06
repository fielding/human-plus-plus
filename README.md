<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="site/assets/banner-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="site/assets/banner-light.svg">
    <img src="site/assets/banner-dark.svg" alt="Human++ - Code is cheap. Intent is scarce." width="600">
  </picture>
</p>

<p align="center">
  A Base24 color scheme for the post-artisanal coding era.
</p>

<p align="center">
  <a href="https://fielding.github.io/human-plus-plus/">Website</a> •
  <a href="#install">Install</a> •
  <a href="#the-palette">Palette</a> •
  <a href="#human-intent-markers">Markers</a>
</p>

---

As models write more code, humans spend more time reviewing, planning, and explaining intent. Human++ makes human judgment visible at a glance through a two-tier accent system and lightweight annotation markers.

<p align="center">
  <img src="site/assets/preview-dark.svg" alt="Human++ Theme Preview" width="650">
</p>

## Philosophy

Human++ inverts the traditional syntax highlighting priority:

- **Quiet syntax** — everyday code fades into the background
- **Loud diagnostics** — errors, warnings, and human markers demand attention
- **Terminal exception** — terminal output is intentional, so terminals get loud colors

The result: when you see color, it means something.

## The Palette

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="site/assets/palette-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="site/assets/palette-light.svg">
    <img src="site/assets/palette-dark.svg" alt="Human++ Palette" width="700">
  </picture>
</p>

Human++ uses a cool charcoal grayscale with warm cream text and a full Base24 palette:

- **base00–07** — Cool grayscale from charcoal to warm cream
- **base08–0F** — Loud accents for diagnostics and signals
- **base10–17** — Quiet accents for syntax and UI

<details>
<summary>Full palette reference</summary>

### Grayscale

| Slot | Hex | Role |
|------|-----|------|
| base00 | `#1a1c22` | Background |
| base01 | `#282b31` | Elevation |
| base02 | `#3a3d42` | Selection |
| base03 | `#5a5d62` | Comments |
| base04 | `#828079` | UI secondary |
| base05 | `#dbd6cc` | Main text |
| base06 | `#eeeae2` | Emphasis |
| base07 | `#f8f6f2` | Brightest |

### Loud Accents (Diagnostics & Signals)

| Slot | Hex | Role |
|------|-----|------|
| base08 | `#e7349c` | Errors, attention |
| base09 | `#f26c33` | Warnings |
| base0A | `#f2a633` | Caution |
| base0B | `#04b372` | Success |
| base0C | `#1ad0d6` | Info |
| base0D | `#458ae2` | Links, focus |
| base0E | `#9871fe` | Special |
| base0F | `#bbff00` | Human intent marker |

### Quiet Accents (Syntax & UI)

| Slot | Hex | Role |
|------|-----|------|
| base10 | `#c8518f` | Keywords |
| base11 | `#d68c6f` | Decorators |
| base12 | `#dfb683` | Constants |
| base13 | `#61b186` | Diff added, CSS classes |
| base14 | `#91cbcd` | Types |
| base15 | `#5e84b6` | Functions |
| base16 | `#8f72e3` | Parameters |
| base17 | `#d2fc91` | Strings |

</details>

## Human Intent Markers

Use punctuation markers in comments to flag human judgment:

| Marker | Aliases | Meaning | Color |
|--------|---------|---------|-------|
| `!!` | FIXME, BUG, XXX | Pay attention here | Lime (base0F) |
| `??` | TODO, HACK | I'm uncertain | Purple (base0E) |
| `>>` | NOTE, NB | See reference | Cyan (base0C) |

The VS Code and Neovim plugins draw a marked comment as a badge running from the comment token to the end of the line. Legacy keywords use the same colors as their punctuation marker, so `FIXME`/`BUG`/`XXX` look like `!!`, `TODO`/`HACK` look like `??`, and `NOTE`/`NB` look like `>>`.

<p align="center">
  <img src="site/assets/comment-marker-preview.svg" alt="Human++ comment marker badges for !!, ??, >> and their FIXME, TODO and NOTE aliases" width="560">
</p>

```js
// Regular comment stays calm (base03)

// !! Critical: don't change without talking to Sarah
if (legacyMode) {
  // ?? Not sure this handles the edge case
  return transformLegacy(data);
}

// >> See utils.ts for the transform logic
return transform(data);
```

### Why punctuation?

- Fast to type
- Easy to scan
- Easy to grep: `rg "// !!|// \?\?|// >>"`
- Easy for editors to highlight
- Legacy keywords (TODO, FIXME, NOTE) also work

## Install

### VS Code / Cursor (Recommended)

The extension includes the full theme plus **marker highlighting** and **inline diagnostics**:

```bash
code --install-extension fielding.human-plus-plus
```

Or search "Human++" in the Extensions panel. Published on the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=fielding.human-plus-plus) and [Open VSX](https://open-vsx.org/extension/fielding/human-plus-plus) (Cursor, VSCodium). A `.vsix` is also attached to each [Release](https://github.com/fielding/human-plus-plus/releases).

**Features:**
- Color theme with quiet syntax + loud diagnostics
- Marker highlighting (`!!`, `??`, `>>`) with colored backgrounds
- Inline diagnostic badges for errors/warnings

### Neovim

The first-party plugin lives in `packages/neovim-plugin` (colorscheme + marker highlighting + inline diagnostics, Neovim 0.9+). With [lazy.nvim](https://github.com/folke/lazy.nvim):

```lua
{
  "fielding/human-plus-plus",
  lazy = false,
  priority = 1000,
  config = function(plugin)
    vim.opt.rtp:prepend(plugin.dir .. "/packages/neovim-plugin")
    vim.cmd.colorscheme("humanplusplus")
    require("human-plus-plus").setup()
  end,
}
```

`colorscheme humanplusplus` gives you the theme; `setup()` turns on markers and inline diagnostics. Options mirror the VS Code extension settings.

### Vim

A vanilla colorscheme (plus a lightline theme) lives in `packages/vim-plugin`. Add it to your runtimepath, then:

```vim
colorscheme humanplusplus
let g:lightline = { 'colorscheme': 'humanplusplus' }
```

### Zed

The theme lives in `packages/zed-extension`. Until it lands in the Zed extension registry, install it as a dev extension: run `zed: install dev extension` from the command palette and point it at that directory.

### Obsidian

The theme lives in `packages/obsidian-theme`. Copy that folder into your vault as `.obsidian/themes/Human++/`, then pick **Human++** under Settings → Appearance → Themes. Human++ is dark-only, so it paints light mode with the same palette.

### Shell Tools (eza, fzf, etc.)

Add one line to your `.zshrc` or `.bashrc`:

```bash
source ~/path/to/human-plus-plus/dist/shell-init.sh
```

The loader automatically detects and configures installed tools:
- **eza** — `EZA_COLORS` for colorful directory listings
- **fzf** — `FZF_DEFAULT_OPTS` for fuzzy finder colors

Uncomment lines in `shell-init.sh` to enable:
- **Terminal palette** — Sets ANSI colors on shell startup
- **sketchybar** — macOS menu bar colors
- **skhd** — Mode indicator colors

Or source individual configs directly from `dist/`.

### Other Apps

All theme files are generated from `palette.toml`:

```bash
git clone https://github.com/fielding/human-plus-plus
cd human-plus-plus
make build    # Generate all themes
make apply    # Apply to installed apps
```

| App | Location |
|-----|----------|
| [eza][92] | `dist/eza/colors.sh` |
| [fzf][93] | `dist/fzf/colors.sh` |
| Ghostty | `dist/ghostty/config` |
| [delta][91] | `dist/delta/config.gitconfig` |
| git | `dist/git/colors.gitconfig` |
| Vim / Neovim | `packages/vim-plugin`, `packages/neovim-plugin` (or via [tinty][90]) |
| Zed | `packages/zed-extension` |
| Obsidian | `packages/obsidian-theme` → `<vault>/.obsidian/themes/Human++/` |
| Sketchybar | `dist/sketchybar/colors.sh` |
| JankyBorders | `dist/borders/bordersrc` |
| skhd | `dist/skhd/modes.sh` |
| [tmux][94] | `dist/tmux/human-plus-plus.conf` |
| [bat][95] | `dist/bat/Human++.tmTheme` |
| glow | `dist/glow/human-plus-plus.json` |
| [oh my pi][96] | `dist/omp/human-plus-plus.json` → `~/.omp/agent/themes/`, then Settings → Appearance |
| [Claude Code][97] | `dist/claude/human-plus-plus.json` → `~/.claude/themes/`, then `/theme` |
| [Codex][98] | `dist/codex/human-plus-plus.tmTheme` → `~/.codex/themes/`, then `/theme` |
| [herdr][99] | paste `dist/herdr/theme.toml` into `~/.config/herdr/config.toml` |

### Git & Delta

For git colors and delta (git pager), add an include to your `~/.gitconfig`:

```gitconfig
# Include for all repos
[include]
  path = ~/path/to/human-plus-plus/dist/git/colors.gitconfig

# Or conditionally for specific directories
# https://git-scm.com/docs/git-config#_includes
[includeIf "gitdir:~/Projects/"]
  path = ~/path/to/human-plus-plus/dist/git/colors.gitconfig
```

For delta, also set it as your pager:

```gitconfig
[core]
  pager = delta

[interactive]
  diffFilter = delta --color-only
```

### With tinty

```bash
tinty apply base24-human-plus-plus
```

## Development

```bash
make build          # Build all theme files
make preview        # Preview palette in terminal
make colortest      # Display terminal ANSI mapping
make apply-dry      # Preview what apply would do
make analyze        # Analyze palette in OKLCH
```

### Repository Structure

```
palette.toml          # Single source of truth (edit this)
templates/            # Theme templates
tools/                # Python generators
scripts/              # Shell orchestration
site/assets/          # Logos and images
```

**Generated (gitignored):**
```
dist/                 # Theme outputs
site/data/            # Palette JSON
```

## License

MIT

[90]: https://github.com/tinted-theming/tinty
[91]: https://github.com/dandavison/delta
[92]: https://github.com/eza-community/eza
[93]: https://github.com/junegunn/fzf
[94]: https://github.com/tmux/tmux
[95]: https://github.com/sharkdp/bat
[96]: https://github.com/can1357/oh-my-pi
[97]: https://github.com/anthropics/claude-code
[98]: https://github.com/openai/codex
[99]: https://herdr.dev
