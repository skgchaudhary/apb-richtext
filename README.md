# APB RichText

![Version](https://img.shields.io/badge/version-2.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-yellow)
![Dependencies](https://img.shields.io/badge/dependencies-none-blue)

APB RichText turns ordinary form fields into rich-text editors with one script tag and one class name. It exists to make rich-text input **standard** across front ends: every application uses the same markup, gets the same toolbar and the same character-limit behaviour, and submits the same small, predictable set of HTML tags, whichever browser or clipboard the content came from.

![The default editor](docs/screenshots/editor.png)

**Documentation site with screenshots:** [`docs/index.html`](docs/index.html) · **Live demo:** [`demo.html`](demo.html) · **Tests:** [`tests/index.html`](tests/index.html)

## Contents

- [Quick start](#quick-start)
- [Features](#features)
- [Toolbar and formatting](#toolbar-and-formatting)
- [Form integration](#form-integration)
- [Character limit and counter](#character-limit-and-counter)
- [Submit control](#submit-control)
- [Paste and drop cleaning](#paste-and-drop-cleaning)
- [Custom paste function](#custom-paste-function)
- [Customisation](#customisation)
- [JavaScript API](#javascript-api)
- [Events](#events)
- [Generated markup](#generated-markup)
- [Server side (PHP)](#server-side-php)
- [Accessibility](#accessibility)
- [Security](#security)
- [Browser support](#browser-support)
- [Demos and tests](#demos-and-tests)
- [Upgrading from v1](#upgrading-from-v1)
- [Project structure](#project-structure)

## Quick start

```html
<script src="https://cdn.jsdelivr.net/gh/skgchaudhary/apb-richtext/src/apb-richtext/apb-richtext.js"></script>

<form method="post">
    <label for="description">Description</label>
    <textarea class="apb-richtext" id="description" name="description" apb-charlimit="500"></textarea>

    <button type="submit" class="apb-submit">Save</button>
</form>
```

The textarea becomes an editor. Its HTML is submitted as `description`, exactly as if the textarea were still there. You can also download [`src/apb-richtext/apb-richtext.js`](src/apb-richtext/apb-richtext.js) and host it yourself; there is nothing to build and nothing else to load.

## Features

| Area | What you get |
| --- | --- |
| Setup | One script, one class. Works on `<textarea>`, `<input>`, `<div>`, `<p>` and any other element. Editors added later (AJAX, templates, cloned rows) are initialised automatically. |
| Toolbar | Bold, italic, underline, bulleted and numbered lists, indent, outdent by default; strikethrough, clear formatting, undo and redo on request; your own buttons. Pressed state follows the cursor. Inline SVG icons, no icon font. |
| Keyboard | Native Ctrl/⌘+B, I, U, Z, Y. Tab and Shift+Tab indent and outdent; Esc then Tab leaves the editor. |
| Forms | A hidden input with the field's own name, always in sync (typing, toolbar, paste, drop, undo, API). Honours `id`, `name`, `form`, `placeholder`, `maxlength`, `readonly`, `disabled`, `required`, `<label for>`. Restores content on form reset. Repeated names such as `items[]` work. |
| Character limit | Per field (`apb-charlimit` or `maxlength`), a site-wide default, or none. Live counter in three formats or your own; red state, `aria-invalid`, and an event when the limit is crossed. |
| Submit control | `.apb-submit` controls of the same form are disabled while any of its editors is over the limit, and re-enabled afterwards, without touching buttons your application disabled. |
| Clean output | Pasted, dropped, initial and typed content is reduced to one allowlist of tags. Word lists become real lists, Google Docs and CSS formatting become `<b>`, `<i>`, `<u>`, `<s>`; scripts, event handlers, unsafe links, images and styles are removed; plain text is never interpreted as HTML. |
| Custom paste function | `apb-on-paste-sanity="myFunction"` post-processes every paste. |
| Customisation | Toolbar choice and order, classes on all buttons or on each button (bold, italic, underline…), labels and icons, custom buttons, counter text, placeholder, Tab behaviour, full restyling through generated classes. |
| JavaScript API | `APBRichText.get('description').setHTML(…)`, `getState()`, `exec('bold')`, `setCharLimit()`, `setReadOnly()`, and more. |
| Events | `apb-richtext-ready`, `apb-richtext-change`, `apb-richtext-limit`, plus native `input` and `change` on the hidden input. |
| Server side | `apb_richtext_clean()` for PHP applies the same allowlist to submitted values. |
| Accessibility | `role="textbox"`, toolbar with `role="toolbar"`, labelled buttons with `aria-pressed`, counter linked by `aria-describedby`, no keyboard trap. |

## Toolbar and formatting

### Buttons

| Name in `apb-toolbar` | Aliases | Class | Default toolbar | Action |
| --- | --- | --- | --- | --- |
| `bold` | `b` | `.apb-richtext-bold` | yes | Bold (`<b>`) |
| `italic` | `i` | `.apb-richtext-italic` | yes | Italic (`<i>`) |
| `underline` | `u` | `.apb-richtext-underline` | yes | Underline (`<u>`) |
| `strikethrough` | `strike`, `s` | `.apb-richtext-strikethrough` | | Strikethrough |
| `unorderedlist` | `ul`, `bullets`, `bulletlist` | `.apb-richtext-unorderedlist` | yes | Bulleted list |
| `orderedlist` | `ol`, `numbers`, `numberlist` | `.apb-richtext-orderedlist` | yes | Numbered list |
| `indent` | | `.apb-richtext-indent` | yes | Increase indent (nests list items) |
| `outdent` | | `.apb-richtext-outdent` | yes | Decrease indent |
| `clear` | `removeformat`, `clearformat` | `.apb-richtext-clear` | | Remove inline formatting |
| `undo` | | `.apb-richtext-undo` | | Undo |
| `redo` | | `.apb-richtext-redo` | | Redo |
| `\|` | | `.apb-richtext-separator` | | Visual separator |
| any custom name | | `.apb-richtext-<name>` | | See [custom buttons](#custom-buttons) |

Every button is `type="button"` (it never submits the form), has an `aria-label`, a tooltip with its shortcut, and `data-apb-command="<name>"`. Buttons that reflect formatting (bold, italic, underline, strikethrough, lists, and custom buttons with `isActive`) carry `aria-pressed="true|false"` and the class `apb-active` while the cursor is in formatted text.

### Choosing the buttons

```html
<textarea class="apb-richtext" name="notes"
    apb-toolbar="bold italic underline strikethrough | ul ol | clear undo redo"></textarea>

<textarea class="apb-richtext" name="title" apb-toolbar="bold italic"></textarea>

<textarea class="apb-richtext" name="plain" apb-toolbar="none"></textarea>
```

Names are case-insensitive and may be separated by spaces or commas. `none`, `false` or `off` removes the toolbar; an empty value keeps the default. Unknown names are skipped with a console warning.

![Toolbar configuration](docs/screenshots/toolbar-config.png)

### Keyboard

| Keys | Action |
| --- | --- |
| Ctrl/⌘ + B, I, U | Bold, italic, underline (browser shortcuts; they work with any toolbar) |
| Ctrl/⌘ + Z, Ctrl/⌘ + Y | Undo, redo |
| Tab / Shift + Tab | Indent / outdent (set `apb-tab-indent="false"` to keep Tab for moving focus) |
| Esc, then Tab | Leave the editor, so keyboard users are never trapped |
| Enter / Shift + Enter | New paragraph (`<p>`) / line break (`<br>`) |

## Form integration

### What is created

For `<textarea class="apb-richtext" id="description" name="description">`:

| Item | Value |
| --- | --- |
| Editor element | `<div class="apb-richtext" id="edit-description" contenteditable="true">` |
| Hidden input | `<input type="hidden" name="description" id="description">` (submitted with the form) |
| Counter | `<span class="apb-richtext-charcount" id="edit-description-charcount">` |

Naming rules:

- The hidden input's **name** is the source's `name`, otherwise its `id`, otherwise a generated `apb-richtext-N` (a console warning tells you). Names are kept whole, including hyphens and brackets (`product-description`, `items[]`).
- The hidden input's **id** is the source's `id` (none if the source had none), so `document.getElementById('description').value` reads the HTML.
- The **editor id** is `edit-` + id (or name). When several editors share a name, `-2`, `-3`… is added so ids stay unique.
- The source's `form` attribute is copied to the hidden input. Every other attribute (classes, `style`, `data-*`, `aria-*`, `lang`, `dir`, `spellcheck`…) is copied to the editor.

### Initial content

The first of these that exists is used:

1. `apb-preset="<b>HTML</b>"`
2. the textarea's or input's value (so `<textarea>&lt;b&gt;Saved&lt;/b&gt;</textarea>` re-opens saved content)
3. the element's inner HTML (`<div class="apb-richtext"><b>Saved</b></div>`)

Initial content is cleaned with the same allowlist as pasted content.

### Behaviour

- The hidden input is updated on every change: typing, toolbar, keyboard shortcuts, paste, drop, undo/redo and API calls. It fires a bubbling `input` event each time and a `change` event when the editor loses focus with a different value, so jQuery handlers, validation libraries and framework bindings react as they would to a normal field.
- An editor whose visible content is empty submits `""` (not `<br>` or `<p><br></p>`).
- Just before a form submits, its editors are synced once more.
- `form.reset()` (or a reset button) restores each editor's initial content.
- `<label for="description">` labels the editor (`aria-labelledby`) and focuses it when clicked.
- `placeholder` (or `apb-placeholder`) shows a placeholder while the editor is empty.
- `readonly` makes the editor read-only; the value is still submitted. `disabled` also disables the hidden input, so the value is not submitted. Both disable the toolbar.
- `required` is exposed as `aria-required="true"`. It is not enforced: validate on the server.
- `maxlength` is used as the character limit when `apb-charlimit` is absent.

![Read-only and disabled editors](docs/screenshots/readonly-disabled.png)

### Editors added later

A `MutationObserver` initialises every `.apb-richtext` element added to the page after load, including elements nested inside inserted containers. A copied editor (for example a form row duplicated with `cloneNode(true)`) is rebuilt as a new, independent editor. You can also call `APBRichText.init(container)` yourself, for example after turning automatic initialisation off.

![Dynamic rows and submitted form data](docs/screenshots/form-dynamic.png)

## Character limit and counter

### Setting the limit

| Markup | Limit |
| --- | --- |
| `apb-charlimit="300"` | 300 characters |
| `maxlength="300"` (without `apb-charlimit`) | 300 characters |
| `apb-charlimit="none"` (or `0`, `off`, `false`) | no limit; the counter still counts |
| nothing | `APBRichTextConfig.defaultCharLimit`, 1000 unless you change it |

Change it at run time with `APBRichText.get('summary').setCharLimit(500)` (or `'none'`).

### What is counted

The limit applies to the **visible text**, not to the HTML markup. Each line break, whether a `<br>` or the start of a new paragraph or list item, counts as one character. Formatting whitespace in pasted HTML and leading or trailing blank lines are not counted. The HTML length is reported separately, which helps when the database column limits the stored HTML.

### Over the limit

- the counter turns red (`.apb-richtext-over-limit` on the wrapper)
- the editor gets `aria-invalid="true"` and a red border
- `.apb-submit` controls of the same form are disabled (see [Submit control](#submit-control))
- `apb-richtext-limit` fires on the editor when the limit is crossed in either direction

![Character limit](docs/screenshots/char-limit.png)

### Counter formats

| `apb-counter` | Example |
| --- | --- |
| `full` (default) | `245 remaining \| text:55 \| html:72`, `12 exceeded \| text:72 \| html:72`, or `text:55 \| html:72` without a limit |
| `remaining` | `245 characters remaining`, `12 characters over the limit`, or `55 characters` without a limit |
| `none` (or `false`, `off`, `hidden`) | counter hidden; the limit still applies |

For any other wording or language, name a global function in `apb-counter-format`, or set `APBRichTextConfig.formatCounter` for every editor. It receives the [state](#state-object) and the editor, and returns the text:

```html
<textarea class="apb-richtext" name="bio" apb-charlimit="200" apb-counter-format="frenchCounter"></textarea>

<script>
function frenchCounter(state, editor) {
    return state.overLimit
        ? Math.abs(state.remaining) + ' caractères en trop'
        : state.remaining + ' caractères restants';
}
</script>
```

![Counter formats](docs/screenshots/counter-formats.png)

## Submit control

Add the class `apb-submit` to any submit button (or other control) that must not be used while content is over its limit.

```html
<form>
    <textarea class="apb-richtext" name="summary" apb-charlimit="60"></textarea>
    <button type="submit" class="apb-submit">Save</button>
</form>
```

Rules:

- A control **inside a form** (or linked with `form="…"`) is disabled while any enabled editor submitted with that form is over its limit. Editors in other forms do not affect it.
- A control **outside any form** is disabled while any editor on the page is over its limit.
- It is re-enabled when every relevant editor is back within its limit. Only controls that APB RichText disabled are re-enabled (they carry `data-apb-disabled`); a button your application disabled stays disabled.
- Disabled controls also get `aria-disabled="true"`.
- Disabled editors never block submission, because their value is not submitted.
- Every editor in a form is synced in the form's `submit` event, before the data is sent.
- Watch `apb-richtext-limit` to show your own message when an editor goes over or back under its limit:

```js
document.addEventListener('apb-richtext-limit', function (e) {
    var message = document.getElementById('limit-message');
    message.hidden = !e.detail.overLimit;
});
```

- The v1 functions `disableSubmit()` and `enableSubmit()` still exist and switch every `.apb-submit` control on the page.

The limit is a convenience for users: always check the length on the server as well.

## Paste and drop cleaning

Content pasted or dropped into an editor goes through four steps:

1. **Detection.** The source is identified as `msword` (Word, Outlook), `googledocs`, `html` (web pages, other apps) or `plaintext`.
2. **Cleaning** to the allowlist below.
3. Your [custom paste function](#custom-paste-function), if any; its result is cleaned again.
4. **Insertion** at the cursor (or at the drop point), as one undoable step.

### The allowlist

| Kept | Notes |
| --- | --- |
| `p`, `div`, `br` | paragraphs and lines |
| `b`, `strong`, `i`, `em`, `u`, `s`, `strike`, `del`, `sub`, `sup` | inline formatting |
| `ul`, `ol` (`start`), `li` | lists, nested lists |
| `blockquote` | indented text |
| `a` (`href`) | only `http:`, `https:`, `mailto:`, `tel:` and relative links |

Every other attribute is removed: `class`, `id`, `style`, `on…` handlers, `target`, `data-*`. (`dir="rtl"` is kept on block elements.)

| Converted | Into |
| --- | --- |
| `font-weight: bold/600–900`, `font-style: italic`, `text-decoration: underline / line-through`, `vertical-align: super / sub` | `<b>`, `<i>`, `<u>`, `<s>`, `<sup>`, `<sub>` |
| Google Docs' `<b style="font-weight:normal">` wrapper | removed, so the paste is not entirely bold |
| Word list paragraphs (`mso-list`), including their typed bullets and numbers | real nested `<ul>` / `<ol>` lists |
| `h1`–`h6` | `<p><b>…</b></p>` |
| tables | one `<div>` per row, cells separated by spaces |
| `section`, `article`, `pre`, `header`, `dl`… | `<div>` |
| unknown or decorative tags (`span`, `font`, `o:p`, `label`…) | unwrapped: the text stays |

| Removed with their content | |
| --- | --- |
| `script`, `style`, `iframe`, `object`, `embed`, `svg`, `math`, `template`, `noscript` | |
| `img`, `video`, `audio`, `canvas`, `picture` | images are not accepted |
| `input`, `button`, `select`, `textarea`, `hr`, comments, Word's conditional comments | |

Plain text is escaped and its line breaks become `<br>`, so text such as `<b>` or `<img onerror=…>` copied from a chat or code editor appears as text and never runs. Dragging text from another page or application is cleaned the same way; dropped files are ignored. Moving text inside or between editors is left to the browser.

The same normalisation is applied to the value written to the hidden input, so the stored HTML follows the same rules whatever the user did: for example, a first line typed before pressing Enter is wrapped in `<p>` like the others, and nested lists are written as valid HTML (`<li>…<ul>…</ul></li>`).

![Paste from Word](docs/screenshots/paste-word.png)

`APBRichText.sanitize(html)` runs the same cleaning on any HTML string, and `APBRichText.detectPasteType(html)` returns the detected source.

## Custom paste function

`apb-on-paste-sanity` names a global function (a dotted path such as `MyApp.paste.clean` works too). It runs after the built-in cleaning, on every paste and drop:

```html
<textarea class="apb-richtext" name="article" apb-on-paste-sanity="removeLinks"></textarea>

<script>
function removeLinks(html, element, pasteType) {
    // pasteType: "msword", "googledocs", "html" or "plaintext"
    return html.replace(/<a\b[^>]*>/gi, '').replace(/<\/a>/gi, '');
}
</script>
```

| Parameter | Description |
| --- | --- |
| `html` | the content after the built-in cleaning |
| `element` | the editor element (also available as `this`) |
| `pasteType` | `msword`, `googledocs`, `html` or `plaintext` |

Return the HTML to insert. Return anything that is not a string (or nothing) to keep the built-in result. The returned HTML is cleaned again, so a callback cannot re-introduce unsafe markup. Errors are caught and logged.

![Custom paste function](docs/screenshots/paste-function.png)

## Customisation

### Attribute reference

Every attribute can also be written with a `data-` prefix (`data-apb-charlimit="300"`) for markup that must pass an HTML validator.

| Attribute | Default | Description |
| --- | --- | --- |
| `class="apb-richtext"` | required | Marks the element to convert |
| `apb-preset` | | Initial HTML (takes precedence over the field's own content) |
| `apb-charlimit` | `1000` | Character limit, or `none` |
| `apb-counter` | `full` | Counter format: `full`, `remaining`, `none` |
| `apb-counter-format` | | Name of a global function that returns the counter text |
| `apb-toolbar` | `bold italic underline ul ol indent outdent` | Buttons and order; `\|` for separators; `none` for no toolbar |
| `apb-btn-format-class` | | Space-separated classes added to every toolbar button |
| `apb-placeholder` | `placeholder` | Placeholder text while empty |
| `apb-on-paste-sanity` | | Name of a global function that post-processes pasted HTML |
| `apb-tab-indent` | `true` | `false` lets Tab move the focus instead of indenting |
| `id`, `name`, `form` | | Field identity, see [Form integration](#form-integration) |
| `placeholder`, `maxlength`, `readonly`, `disabled`, `required` | | Honoured as on a native field |
| `class="apb-submit"` | | On submit controls, see [Submit control](#submit-control) |

### Global configuration

Set `window.APBRichTextConfig` **before** the script loads:

```html
<script>
window.APBRichTextConfig = {
    autoInit: true,          // false: no automatic initialisation; call APBRichText.init() yourself
    injectStyles: true,      // false: no built-in stylesheet; style everything yourself
    defaultCharLimit: 1000,  // limit for fields without apb-charlimit / maxlength; null for none
    buttons: {},             // button overrides and custom buttons, see below
    formatCounter: null      // function (state, editor) returning the counter text
};
</script>
<script src="apb-richtext.js"></script>
```

The effective configuration is available as `APBRichText.config`.

### Styling model

The built-in stylesheet is inserted at the top of `<head>`. Toolbar buttons are styled with exactly one class of specificity, which beats a page's global `button { … }` rules (Bootstrap's reboot, for example) but loses to any class rule of yours. Everything else has zero specificity (`:where()`), so any rule overrides it. You never need `!important`.

Generated classes:

| Class | Element |
| --- | --- |
| `.apb-richtext-parent` | wrapper around toolbar, editor, counter and hidden input |
| `.apb-richtext-toolbar` | toolbar (`role="toolbar"`) |
| `.apb-richtext-<button>` | each toolbar button, see [Buttons](#buttons) |
| `.apb-richtext-separator` | separator |
| `.apb-richtext` | the editable area |
| `.apb-richtext-charcount` | counter |

State classes and attributes:

| Selector | When |
| --- | --- |
| `.apb-richtext.apb-richtext-empty` | the editor is empty (the placeholder is its `::before`) |
| `.apb-richtext-parent.apb-richtext-over-limit` | over the character limit |
| `.apb-richtext-parent.apb-richtext-readonly` | read-only |
| `.apb-richtext-parent.apb-richtext-disabled` | disabled |
| `.apb-richtext[aria-invalid="true"]` | over the limit |
| `.apb-richtext:focus` | focused |
| `button[aria-pressed="true"]`, `button.apb-active` | formatting active at the cursor |
| `button[data-apb-command="bold"]` | any button, by name |
| `.apb-submit[data-apb-disabled]` | submit control disabled because of a limit |

### Styling all buttons

`apb-btn-format-class` adds classes to every button of one editor, which is how you apply a design system's button classes:

```html
<textarea class="apb-richtext" name="content" apb-btn-format-class="btn btn-sm btn-outline-secondary"></textarea>
```

```css
.pill-btn { border-radius: 999px; background: #eef2ff; color: #3730a3; }
.pill-btn[aria-pressed="true"] { background: #4338ca; color: #fff; }
```

### Styling individual buttons (bold, italic, underline…)

Each button has its own class, so bold, italic, underline and every other button can look different. Scope the rules with a parent selector to style one editor only:

```css
.apb-richtext-bold      { background: #2563eb; color: #fff; }
.apb-richtext-italic    { background: #7c3aed; color: #fff; }
.apb-richtext-underline { background: #0891b2; color: #fff; }
.apb-richtext-unorderedlist,
.apb-richtext-orderedlist { background: #059669; color: #fff; }
.apb-richtext-indent,
.apb-richtext-outdent   { background: #d97706; color: #fff; }

#invoice-notes .apb-richtext-bold[aria-pressed="true"] { outline: 2px solid #101828; }
```

![Styling all buttons, or each button](docs/screenshots/button-styling.png)

### Themes and the placeholder

```css
.dark .apb-richtext-toolbar button { background: #1e293b; border-color: #334155; color: #cbd5e1; }
.dark .apb-richtext-toolbar button[aria-pressed="true"] { background: #2563eb; color: #fff; }
.dark .apb-richtext { background: #111a2e; border-color: #334155; color: #e2e8f0; }
.dark .apb-richtext-charcount { color: #94a3b8; }
.apb-richtext-empty::before { color: #64748b; font-style: italic; }  /* placeholder */
```

![Theme and placeholder](docs/screenshots/theme-placeholder.png)

The source element's `style` attribute is copied to the editor, so `<textarea class="apb-richtext" style="min-height: 300px">` works as expected. To drop the built-in stylesheet entirely, set `injectStyles: false`.

### Button labels, icons and classes

`APBRichTextConfig.buttons` changes any built-in button for every editor: its label (also the accessible name, useful for translation), its icon (any HTML: inline SVG, an `<img>`, a letter), its tooltip and extra classes.

```js
window.APBRichTextConfig = {
    buttons: {
        bold:      { label: 'Gras',     icon: '<b>B</b>', className: 'brand-btn' },
        italic:    { label: 'Italique', icon: '<i>I</i>', className: 'brand-btn' },
        underline: { label: 'Souligné', icon: '<u>U</u>', className: 'brand-btn', title: 'Souligner (Ctrl+U)' }
    }
};
```

![Button overrides and a custom button](docs/screenshots/button-overrides.png)

### Custom buttons

Add a button under a new name, then use the name in `apb-toolbar`:

```js
window.APBRichTextConfig = {
    buttons: {
        // Runs your own code.
        signature: {
            label: 'Insert signature',
            icon: '<span>Sign</span>',
            action: function (editor) {
                document.execCommand('insertHTML', false, '<br>Kind regards,<br><b>Customer Service</b>');
            }
        },
        // Wraps any document.execCommand() command, with a pressed state.
        superscript: { label: 'Superscript', icon: 'x²', command: 'superscript', tracksState: true }
    }
};
```

```html
<textarea class="apb-richtext" name="reply" apb-toolbar="bold italic | signature superscript"></textarea>
```

After the script has loaded, `APBRichText.defineButton(name, definition)` does the same for editors created afterwards.

| Property | Description |
| --- | --- |
| `label` | accessible name and default tooltip; shown as text when there is no `icon` |
| `icon` | HTML for the button's content |
| `title` | tooltip (default: label plus shortcut) |
| `className` | extra classes |
| `action(editor, value)` | function run on click with the selection inside the editor; return `false` to report failure |
| `command`, `value` | a `document.execCommand()` command and its value, used when there is no `action` |
| `isActive(editor)` | returns `true` when the button should show as pressed |
| `tracksState` | `true` to show the pressed state of `command` |

The button gets the class `apb-richtext-<name>`. Content inserted by custom buttons is normalised by the allowlist like everything else.

### Tab key

`apb-tab-indent="false"` keeps the browser's Tab behaviour (moving focus) for an editor. With the default, Esc then Tab still leaves the editor.

## JavaScript API

```js
var editor = APBRichText.get('description');   // id, editor id, name, or any element of the editor

editor.getHTML();               // "<p>Hello <b>world</b></p>"
editor.setHTML('<p>New</p>');   // cleaned, synced, fires change events
editor.exec('bold');            // any button name, alias, custom button or execCommand command
editor.getState().remaining;    // 488
```

### `APBRichText`

| Member | Description |
| --- | --- |
| `version` | `"2.0.0"` |
| `init(root?)` | Initialises new `.apb-richtext` elements in `root` (default: the document). Returns the new editors. Safe to call repeatedly. |
| `get(target)` | The editor for an id, an editor id (`edit-…`), a field name, or any element inside the editor's wrapper. `null` if none. |
| `getAll()` | Every editor on the page |
| `defineButton(name, definition)` | Adds or changes a toolbar button |
| `sanitize(html)` | Cleans HTML with the editor's allowlist |
| `detectPasteType(html)` | `msword`, `googledocs`, `html` or `plaintext` |
| `config` | Effective configuration |
| `buttons` | Names of the built-in buttons |
| `events` | Event names: `{ ready, change, limit }` |
| `Editor` | The editor class |

### Editor instance

| Member | Description |
| --- | --- |
| `element`, `input`, `toolbar`, `counter`, `wrapper` | The generated elements (`toolbar` is `null` without a toolbar) |
| `name` | Field name |
| `form` | The form the value is submitted with |
| `limit` | Character limit, or `null` |
| `readOnly`, `disabled` | Current state |
| `getHTML()` | Clean HTML, as submitted |
| `setHTML(html)` | Replaces the content |
| `getText()` | Visible text, as counted |
| `getState()` | [State object](#state-object) |
| `isEmpty()`, `isOverLimit()` | Booleans |
| `clear()` | Empties the editor |
| `focus()` | Focuses the editor, restoring the last cursor position |
| `exec(name, value?)` | Runs a button or a `document.execCommand()` command; returns `true` on success |
| `setCharLimit(limit)` | Number, or `null` / `'none'` |
| `setReadOnly(flag)`, `setDisabled(flag)` | Change the state |
| `sync()` | Re-reads the content; call it after changing `element`'s DOM yourself |

Setters return the editor, so calls can be chained: `editor.setCharLimit(200).setHTML('')`.

### State object

```js
{
    html: '<p>Hello</p>',   // the submitted value
    text: 'Hello',          // the counted text
    length: 5,              // text length
    htmlLength: 12,
    limit: 500,             // or null
    remaining: 495,         // or null
    overLimit: false,
    empty: false
}
```

## Events

All editor events bubble, so one listener on `document` or on a form handles every editor.

| Event | Target | When | `event.detail` |
| --- | --- | --- | --- |
| `apb-richtext-ready` | editor | an editor is created | `{ editor }` |
| `apb-richtext-change` | editor | the content changes | state + `editor` |
| `apb-richtext-limit` | editor | the content goes over the limit, or back within it | state + `editor` |
| `input` | hidden input | the content changes | |
| `change` | hidden input | the editor loses focus after a change | |

```js
document.addEventListener('apb-richtext-change', function (e) {
    console.log(e.detail.editor.name, e.detail.length, e.detail.html);
});
```

![Events and API](docs/screenshots/events-api.png)

## Generated markup

```html
<div class="apb-richtext-parent">
    <div class="apb-richtext-toolbar" role="toolbar" aria-label="Text formatting" aria-controls="edit-description">
        <button type="button" class="apb-richtext-bold" data-apb-command="bold" aria-label="Bold" aria-pressed="false" title="Bold (Ctrl+B)"><svg>…</svg></button>
        <!-- … one button per toolbar entry, <span class="apb-richtext-separator"> for "|" … -->
    </div>
    <div class="apb-richtext" id="edit-description" contenteditable="true" role="textbox" aria-multiline="true"
         aria-describedby="edit-description-charcount" apb-charlimit="500">…</div>
    <span class="apb-richtext-charcount" id="edit-description-charcount">488 remaining | text:12 | html:19</span>
    <input type="hidden" name="description" id="description" value="…">
</div>
```

## Server side (PHP)

The editor submits clean HTML, but a request can be forged. [`src/apb-richtext/apb-richtext.php`](src/apb-richtext/apb-richtext.php) provides `apb_richtext_clean()`, which applies the same allowlist on the server (PHP 7.4+, `ext-dom`):

```php
require_once __DIR__ . '/apb-richtext/apb-richtext.php';

$description = apb_richtext_clean($_POST['description'] ?? '');
// store it, or print it as HTML
```

It removes every tag, attribute and link the editor would not produce, and returns `""` when nothing visible remains. It is a safety net, not a formatting converter: style-to-tag conversion and Word list rebuilding happen in the browser. [`src/index.php`](src/index.php) is a complete form that posts and shows the received and cleaned values.

![PHP form demo](docs/screenshots/php-submit.png)

For other back ends, use an allowlist HTML sanitiser with the tag list from [the allowlist](#the-allowlist).

## Accessibility

- The editor is a `role="textbox"` with `aria-multiline="true"`, labelled by its `<label for>`, described by its counter, and marked `aria-invalid`, `aria-readonly`, `aria-disabled` and `aria-required` as appropriate.
- The toolbar has `role="toolbar"`; every button has an accessible name, a tooltip with its shortcut, and `aria-pressed` where it reflects formatting.
- Clicking a toolbar button keeps the text selection; keyboard users can Tab to the toolbar and press a button, and the command applies to the last selection in the editor.
- Tab indents, but Esc then Tab always moves on, so the editor is not a keyboard trap. `apb-tab-indent="false"` restores normal Tab behaviour.
- Icons are inline SVG with `aria-hidden="true"`, so screen readers announce the label rather than an icon name.

## Security

- All content entering the editor (paste, drop, initial content, `setHTML`, custom buttons) and the value written to the hidden input go through an allowlist built on the browser's inert `DOMParser`, not regular expressions.
- Plain text is escaped, never inserted as HTML.
- Links are limited to `http`, `https`, `mailto`, `tel` and relative URLs, after removing the control characters browsers ignore.
- **Client-side cleaning is not a security boundary.** Anyone can send any value to your server. Clean submitted HTML on the server (`apb_richtext_clean()` in PHP, or an allowlist sanitiser in your language) before storing or displaying it, and check lengths there too.

## Browser support

Current versions of Chrome, Edge, Firefox and Safari. The script uses ES2017 features and no build step. Formatting relies on the browser's `document.execCommand()`, which is deprecated but still supported by every major browser; it is called in one place (`Editor.exec`) so it can be replaced later. The automated tests run in Chromium.

## Demos and tests

| File | What it shows |
| --- | --- |
| [`demo.html`](demo.html) | Every feature, live: open it directly in a browser |
| [`docs/index.html`](docs/index.html) | Documentation site with screenshots and a live editor |
| [`tests/index.html`](tests/index.html) | Browser test suite (44 tests); open it and read the summary, or read `window.__apbTestResults` |
| [`src/index.php`](src/index.php) | PHP form demo with server-side cleaning |

Run the PHP demo with Docker:

```bash
docker build -t apb-richtext .
docker run --rm -p 8080:80 -v "$(pwd)/src:/var/www/html" apb-richtext
# open http://localhost:8080/
```

## Upgrading from v1

Most pages work without changes. Check these points:

| v1 | v2 |
| --- | --- |
| The editor was a `<p>` | It is a `<div>` (a `<p>` cannot contain lists or paragraphs). Use `.apb-richtext` rather than `p.apb-richtext` in CSS. |
| Material Icons loaded from Google Fonts | Inline SVG icons; no external request. Supply your own icons with `APBRichTextConfig.buttons`. |
| Inline `style` defaults (border, padding) | A stylesheet you can override with any class rule. Your `style` attribute is still copied. |
| Counter shown in red with an inline style; `-12 exceeded` | `.apb-richtext-over-limit` class; `12 exceeded` |
| `<p class="apb-richtext">` without `apb-charlimit` had a limit of 0 | The default limit (1000) applies to every editor |
| Field names were cut at the first hyphen (`product-description` → `product`); `<p name>` submitted as `undefined` | Names are kept whole |
| The hidden input got an index as id when the source had no id | It gets an id only when the source had one |
| The hidden input was updated only on key-up | Updated on every change |
| Pasted images were kept; plain text was inserted as HTML | Images are removed; plain text is escaped |
| Initialised on `window.load` | Initialised on `DOMContentLoaded`, or immediately if the script loads later |
| Global variables and functions (`config`, `observer`, `makeEditable`, …) | Only `APBRichText`, plus `makeEditable()`, `disableSubmit()`, `enableSubmit()` for compatibility |

See [CHANGELOG.md](CHANGELOG.md) for the full list of fixes.

## Project structure

```text
apb-richtext/
├── src/
│   ├── apb-richtext/
│   │   ├── apb-richtext.js     the editor (the only file a page needs)
│   │   └── apb-richtext.php    server-side cleaner for PHP
│   └── index.php               PHP form demo
├── docs/
│   ├── index.html              documentation site
│   └── screenshots/
├── tests/
│   └── index.html              browser test suite
├── demo.html                   live demo of every feature
├── CHANGELOG.md
├── Dockerfile                  PHP + Apache image for the PHP demo
├── LICENSE
└── README.md
```

## License

APB RichText is available under the [MIT License](LICENSE). Toolbar icon paths come from Google's Material Icons, released under the Apache License 2.0.
