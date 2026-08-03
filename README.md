# APB RichText

![License](https://img.shields.io/badge/license-MIT-green)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-yellow)
![Dependencies](https://img.shields.io/badge/dependencies-none-blue)

APB RichText is a lightweight, dependency-free rich-text editor written in plain JavaScript. Add the `apb-richtext` class to an HTML element and the library builds an editable area, formatting toolbar, character counter, and hidden form field around it.

It also detects content pasted from Microsoft Word and Google Docs, cleans common formatting noise, and supports application-specific paste-processing callbacks.

## Features

### Automatic editor creation

- Finds elements with the `apb-richtext` class when the page loads.
- Turns the content area into a native `contenteditable` editor.
- Supports multiple editors on the same page.
- Converts non-`p` elements into editable paragraph elements.
- Wraps each editor in an `apb-richtext-parent` container.
- Preserves the source element's classes and inline styles during conversion.
- Prevents an initialized editor from being wrapped a second time.

### Formatting toolbar

Every editor receives a toolbar with:

- Bold
- Italic
- Underline
- Unordered list
- Ordered list
- Increase indent
- Decrease indent

All toolbar controls are `type="button"`, so using them inside a form does not submit the form.

### Keyboard indentation

- Press `Tab` inside the editor to increase indentation.
- Press `Shift + Tab` to decrease indentation.

### Form integration

- Creates a hidden input for every editor.
- Initializes the hidden input with the editor's HTML.
- Synchronizes edited HTML to the hidden input on keyboard input.
- Lets a normal HTML form submit formatted content to PHP or another server-side application.

### Character-limit monitoring

- Configurable through `apb-charlimit`.
- Uses visible text length rather than HTML markup length for limit validation.
- Displays the remaining or exceeded character count.
- Displays visible-text and generated-HTML lengths separately.
- Changes the counter to red when the limit is exceeded.
- Disables controls with the `apb-submit` class while the content is over the limit.
- Re-enables those controls when the content returns within the limit.
- Uses a default limit of `1000` when a non-`p` element is converted without an explicit limit.

### Intelligent paste handling

- Intercepts pasted content before inserting it into the editor.
- Reads HTML clipboard data when available.
- Falls back to plain clipboard text.
- Inserts processed content at the current editing position.
- Detects Microsoft Word content using Microsoft schema and `mso-` markers.
- Detects Google Docs content using its internal GUID markers.
- Distinguishes Word, Google Docs, general HTML, and plain-text pastes.

### Built-in paste cleanup

Microsoft Word cleanup removes:

- HTML comments
- `Mso*` classes
- Inline styles

Google Docs cleanup removes:

- Internal Google Docs GUID attributes
- Inline styles

General HTML cleanup removes common forms of:

- Inline styles
- `script` elements
- Inline event attributes such as `onclick`

> [!IMPORTANT]
> The built-in cleanup is intended to reduce unwanted paste formatting. It is not a complete security sanitizer. Sanitize untrusted HTML on the server, or use a dedicated allowlist-based HTML sanitization library before displaying submitted content.

### Custom paste processing

Use `apb-on-paste-sanity` to name an application-defined JavaScript function. The function runs after the built-in cleanup and can return modified HTML.

The callback receives:

| Parameter | Description |
| --- | --- |
| `html` | Processed clipboard content |
| `element` | Current editor element |
| `pasteType` | `msword`, `googledocs`, `html`, or `plaintext` |

### Dynamic editor discovery

A `MutationObserver` monitors the document for newly added elements carrying the `apb-richtext` class and initializes them. This supports editors inserted after page load by JavaScript, AJAX responses, or dynamically rendered forms.

### Configurable appearance

- Adds a default border, padding, and border radius when the editor has no border.
- Preserves explicit inline editor styling.
- Supports common CSS classes on all toolbar buttons.
- Exposes a distinct class for every formatting button, allowing individual button customization.
- Loads Google Material Icons automatically if their stylesheet is not already present.

## Installation

### Download

Download `src/apb-richtext/apb-richtext.js` and include it in the page:

```html
<script src="apb-richtext.js"></script>
```

### Clone

```bash
git clone https://github.com/skgchaudhary/apb-richtext.git
```

### CDN

```html
<script src="https://cdn.jsdelivr.net/gh/skgchaudhary/apb-richtext/src/apb-richtext/apb-richtext.js"></script>
```

## Quick start

```html
<form>
    <textarea
        class="apb-richtext"
        id="description"
        name="description"
        apb-preset="<p>Start writing here...</p>"
        apb-charlimit="500">
    </textarea>

    <button type="submit" class="apb-submit">Submit</button>
</form>
```

The non-`p` source element is replaced with an editable paragraph. APB RichText creates a hidden input named `description`, which contains the editor's generated HTML.

## Configuration reference

| Attribute or class | Required | Description |
| --- | --- | --- |
| `apb-richtext` | Yes | Class that marks an element for editor initialization |
| `apb-preset` | No | Initial HTML used when converting a non-`p` element |
| `apb-charlimit` | No | Maximum permitted visible-text length |
| `apb-btn-format-class` | No | Space-separated CSS classes added to every toolbar button |
| `apb-on-paste-sanity` | No | Name of a custom function used to process pasted content |
| `apb-submit` | No | Class identifying submit controls managed by character-limit validation |

## Initial content

Use `apb-preset` to provide initial HTML when APB RichText converts a non-`p` element:

```html
<textarea
    class="apb-richtext"
    id="notes"
    name="notes"
    apb-preset="<strong>Existing formatted content</strong>">
</textarea>
```

## Character limit

```html
<textarea
    class="apb-richtext"
    id="summary"
    name="summary"
    apb-charlimit="300">
</textarea>
```

The counter reports values in this format:

```text
245 remaining | text:55 | html:72
```

## Customize all toolbar buttons

Use `apb-btn-format-class` to add the same classes to every generated toolbar button:

```html
<textarea
    class="apb-richtext"
    id="content"
    name="content"
    apb-btn-format-class="editor-button editor-button-small">
</textarea>
```

```css
.editor-button {
    color: #1f2937;
    background: #ffffff;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    padding: 6px 9px;
    cursor: pointer;
}

.editor-button:hover {
    color: #ffffff;
    background: #2563eb;
}
```

## Customize individual formatting buttons

Each generated control has its own stable CSS class:

| Button | CSS class |
| --- | --- |
| Bold | `.apb-richtext-bold` |
| Italic | `.apb-richtext-italic` |
| Underline | `.apb-richtext-underline` |
| Unordered list | `.apb-richtext-unorderedlist` |
| Ordered list | `.apb-richtext-orderedlist` |
| Increase indent | `.apb-richtext-indent` |
| Decrease indent | `.apb-richtext-outdent` |

This allows every button to have a different appearance:

```css
.apb-richtext-bold {
    color: #ffffff;
    background: #2563eb;
}

.apb-richtext-italic {
    color: #ffffff;
    background: #7c3aed;
}

.apb-richtext-underline {
    color: #ffffff;
    background: #0891b2;
}

.apb-richtext-unorderedlist,
.apb-richtext-orderedlist {
    color: #ffffff;
    background: #059669;
}

.apb-richtext-indent,
.apb-richtext-outdent {
    color: #ffffff;
    background: #d97706;
}
```

The complete editor can also be styled using its generated structural classes:

```css
.apb-richtext-parent {
    max-width: 700px;
}

.apb-richtext-toolbar {
    display: flex;
    align-items: center;
    gap: 4px;
}

.apb-richtext {
    min-height: 140px;
}

.apb-richtext-charcount {
    margin-top: 4px;
    font-size: 12px;
    color: #6b7280;
}
```

## Custom paste-processing example

```html
<textarea
    class="apb-richtext"
    id="article"
    name="article"
    apb-on-paste-sanity="cleanArticlePaste">
</textarea>

<script>
function cleanArticlePaste(html, element, pasteType) {
    // Remove pasted images.
    html = html.replace(/<img[^>]*>/gi, "");

    // Remove links while retaining their text.
    html = html
        .replace(/<a[^>]*>/gi, "")
        .replace(/<\/a>/gi, "");

    console.log("Paste source:", pasteType);
    console.log("Target editor:", element);

    return html;
}
</script>
```

## Generated structure

An initialized editor follows this general structure:

```html
<div class="apb-richtext-parent">
    <div class="apb-richtext-toolbar">
        <!-- Seven generated formatting buttons -->
    </div>

    <p class="apb-richtext" contenteditable="true"></p>
    <span class="apb-richtext-charcount"></span>
    <input type="hidden">
</div>
```

## Demo

Open `demo.html` in a browser. It demonstrates:

- Automatic editor initialization
- Formatting controls
- Character-limit monitoring
- Form integration
- Custom paste processing

## Browser implementation

The current formatting commands use the browser's `document.execCommand()` editing API. It remains available in common browsers but is deprecated, so replacing it with a Selection and Range-based implementation is part of the project roadmap.

## Project structure

```text
apb-richtext/
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ apb-richtext/
â”‚   â”‚   â””â”€â”€ apb-richtext.js
â”‚   â””â”€â”€ index.php
â”œâ”€â”€ demo.html
â”œâ”€â”€ Dockerfile
â”œâ”€â”€ LICENSE
â””â”€â”€ README.md
```

## Roadmap

- Replace `document.execCommand()` with modern Selection and Range APIs
- Add placeholder support
- Add more formatting options
- Improve event handling for dynamically created editors
- Expand automated paste-cleaning tests
- Add configurable toolbar controls

## License

APB RichText is available under the [MIT License](LICENSE).
