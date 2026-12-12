# Changelog

## 2.0.0

A rewrite of the editor around one goal: every form that uses APB RichText behaves the same way and submits the same clean HTML. Existing markup keeps working; see "Upgrading from v1" in the README for the visible differences.

### Fixed

- **Field names.** Names containing a hyphen were cut at the first hyphen (`product-description` was submitted as `product`), and `<p class="apb-richtext" name="…">` editors were submitted as `undefined`. Names are now kept whole.
- **Stale submitted value.** The hidden input was only updated on key-up, so formatting applied with the toolbar, mouse pastes, drag and drop, and undo were not submitted. It is now updated on every change and once more when the form submits.
- **Toolbar buttons cancelling themselves.** Every time an editor was added dynamically, click and paste handlers were attached again to every existing editor, so a button toggled bold twice (no effect) and a paste was inserted several times. Each editor now has exactly one set of handlers.
- **Script injection through plain-text paste.** Plain text was inserted as HTML, so copying `<img src=x onerror=…>` from a chat or code editor ran script. Plain text is now escaped. HTML pastes are cleaned by an allowlist built on the browser's inert parser instead of regular expressions, which missed unquoted and single-quoted handlers, `javascript:` links, and multi-line scripts, and skipped script removal entirely for Word and Google Docs content.
- **Google Docs pastes became entirely bold** because the `<b style="font-weight:normal">` wrapper Google Docs adds was kept. Bold, italic and underline expressed as CSS are now converted to tags.
- **Submit buttons across forms.** An editor over its limit disabled the submit buttons of every form on the page, and typing in any editor within its limit re-enabled them even while another editor was still over. Submit controls now follow the editors of their own form, and buttons disabled by the application are never re-enabled.
- **Zero character limit.** A `<p class="apb-richtext">` without `apb-charlimit` had a limit of 0, which disabled submission at the first keystroke. The default limit now applies to every editor.
- **Counter.** It was empty until the first key-up, stayed red after returning within the limit, and showed negative numbers (`-12 exceeded`).
- **Global name collisions.** Top-level `const config`, `const observer` and `const targetNode` made the page fail to load if it declared the same names. Everything is now private except `APBRichText` (and the v1 functions below).
- **Late loading.** Editors were never initialised when the script was loaded after the `load` event (for example by a module loader). Initialisation now runs on `DOMContentLoaded`, or immediately when the document is already parsed.
- **Dynamically added editors** were only detected when the editor element itself was inserted, not when it arrived inside a container, and the observer also watched every attribute and text change on the page.
- **Commands on the wrong editor.** Toolbar commands ran on whichever editor held the selection, not the editor the toolbar belonged to.
- **Keyboard trap.** Tab always indented, so keyboard users could not leave the editor. Esc then Tab now moves on.
- **Your CSS overridden.** Default border and padding were inline styles, which overrode borders set in your stylesheet. Defaults are now a stylesheet that any class rule overrides.
- **Invalid HTML.** The editor was a `<p>`, which cannot contain the lists and paragraphs it produced. The first typed line was not wrapped like the following ones, and nested lists were written as `<ul><ul>`. The output is now normalised to valid HTML.
- **Duplicate ids** for editors sharing a name such as `items[]`.
- The demo's paste callback used the wrong parameter order.

### Added

- **Toolbar:** `apb-toolbar` to choose and order buttons, with `|` separators; strikethrough, clear formatting, undo and redo buttons; pressed state (`aria-pressed`, `.apb-active`) that follows the cursor; tooltips with shortcuts.
- **Custom buttons and overrides:** `APBRichTextConfig.buttons` and `APBRichText.defineButton()` to change labels, icons, tooltips and classes of built-in buttons, or add buttons with an `action`, a `command` and an `isActive` state.
- **Counter:** `apb-counter="full|remaining|none"`, `apb-counter-format` and `APBRichTextConfig.formatCounter` for custom text.
- **Limits:** `maxlength` fallback, `apb-charlimit="none"`, `defaultCharLimit` setting, `setCharLimit()`, `apb-richtext-limit` event.
- **Forms:** placeholder (`apb-placeholder` or `placeholder`), `readonly`, `disabled`, `required`, `form` and `<label for>` support; the textarea's own content as initial content; restore on form reset; `input` and `change` events on the hidden input; rebuilt editors for cloned rows.
- **Paste and drop:** Word lists converted to real nested lists, headings and tables converted, drag-and-drop cleaned like paste, the paste callback's result cleaned again, dotted callback names (`MyApp.clean`).
- **JavaScript API:** `APBRichText.init/get/getAll/sanitize/detectPasteType/defineButton`, and editor methods `getHTML`, `setHTML`, `getText`, `getState`, `exec`, `clear`, `focus`, `setReadOnly`, `setDisabled`, `setCharLimit`, `sync`.
- **Events:** `apb-richtext-ready`, `apb-richtext-change`, `apb-richtext-limit`.
- **Configuration:** `window.APBRichTextConfig` with `autoInit`, `injectStyles`, `defaultCharLimit`, `buttons` and `formatCounter`.
- **`data-apb-*`** spelling for every attribute, for validator-clean markup.
- **Accessibility:** textbox and toolbar roles, labelled buttons, `aria-describedby` counter, `aria-invalid`/`aria-readonly`/`aria-disabled`/`aria-required`.
- **Server side:** `apb_richtext_clean()` for PHP, and `src/index.php` as a working form demo.
- **Tests:** `tests/index.html`, a dependency-free browser test suite.
- **Documentation:** `docs/index.html` with screenshots, a complete README, and a demo of every feature.

### Changed

- The editor element is a `<div>` instead of a `<p>`.
- Toolbar icons are inline SVG; the Material Icons font is no longer loaded from Google Fonts.
- Pasted images are removed (the editor does not support images).
- The v1 globals `makeEditable()`, `disableSubmit()` and `enableSubmit()` are kept for compatibility; other v1 globals are gone.

## 1.0.0

Initial release.
