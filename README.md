# APB RichText

**APB RichText** is a lightweight, dependency-free JavaScript rich text editor that can convert any HTML element into an editable rich text field with formatting tools, character limits, and intelligent paste sanitization.

It is designed to be simple, extensible, and easy to integrate into existing HTML forms without heavy frameworks.

---

## Features

* Lightweight pure JavaScript (no dependencies)
* Automatic conversion of elements into rich text editors
* Formatting toolbar

  * Bold
  * Italic
  * Underline
  * Ordered lists
  * Unordered lists
  * Indent / Outdent
* Character limit with live counter
* Automatic hidden input field for form submission
* Word / Google Docs paste detection
* Built-in sanitization for pasted content
* Developer-defined custom paste sanitizer
* Automatic DOM detection for dynamically added editors
* Toolbar styling support (Bootstrap, Tailwind etc.)

---

## Demo

```html
<p class="apb-richtext"></p>

<script src="apb-richtext.js"></script>
```

---

# Installation

### Option 1 — Download

Download `apb-richtext.js` and include it in your page.

```html
<script src="apb-richtext.js"></script>
```

---

### Option 2 — Clone Repository

```bash
git clone https://github.com/skgchaudhary/apb-richtext.git
```

---

# Basic Usage

Add the class **apb-richtext** to any element.

```html
<p class="apb-richtext"></p>
```

The script will automatically convert it into a rich text editor.

---

# Form Example

```html
<form method="post">

<p 
 class="apb-richtext"
 name="description"
 apb-charlimit="500">
</p>

<button type="submit" class="apb-submit">
Submit
</button>

</form>
```

The editor automatically creates a hidden input field so the HTML content is submitted with the form.

---

# Configuration Options

## Character Limit

Limit the number of characters allowed.

```html
<p class="apb-richtext" apb-charlimit="300"></p>
```

---

## Toolbar Button Styling

You can apply classes to toolbar buttons.

Works well with frameworks like **Bootstrap** or **Tailwind**.

```html
<p 
 class="apb-richtext"
 apb-btn-format-class="btn btn-sm btn-outline-secondary">
</p>
```

---

# Custom Paste Sanitization

Developers can define their own sanitization logic for pasted content.

### HTML

```html
<p 
 class="apb-richtext"
 apb-on-paste-sanity="mySanitizeFunction">
</p>
```

---

### JavaScript

```javascript
function mySanitizeFunction(html, element, pasteType){

    // remove images
    html = html.replace(/<img[^>]*>/gi,"");

    // remove links
    html = html.replace(/<a[^>]*>/gi,"")
               .replace(/<\/a>/gi,"");

    return html;
}
```

Parameters passed to the function:

| Parameter | Description         |
| --------- | ------------------- |
| html      | pasted HTML content |
| element   | editor element      |
| pasteType | detected source     |

---

# Automatic Paste Source Detection

The editor automatically detects the source of pasted content and applies appropriate cleaning.

Supported detection:

| Source         | Detection             |
| -------------- | --------------------- |
| Microsoft Word | `mso-*` styles        |
| Google Docs    | internal GUID markers |
| HTML content   | HTML tags present     |
| Plain text     | fallback              |

---

# Built-in Sanitization

The editor automatically removes:

* `<script>` tags
* inline JavaScript events (`onclick`, etc.)
* unsafe inline styles
* Word / Google Docs formatting noise

---

# Styling the Editor

You can customize the editor appearance using CSS.

Example:

```css
.apb-richtext {
 border: 1px solid #ccc;
 padding: 8px;
 border-radius: 4px;
}

.apb-richtext-toolbar button {
 cursor: pointer;
}
```

---

# Example Full Setup

```html
<p
 class="apb-richtext"
 apb-charlimit="500"
 apb-btn-format-class="btn btn-sm btn-outline-secondary"
 apb-on-paste-sanity="cleanPaste">
</p>

<script src="apb-richtext.js"></script>

<script>
function cleanPaste(html){
    html = html.replace(/<img[^>]*>/gi,"");
    return html;
}
</script>
```

---

# Browser Support

Works in all modern browsers:

* Chrome
* Edge
* Firefox
* Safari

---

# Project Structure

```
apb-richtext
│
├── src
│   └── apb-richtext.js
│
├── README.md
└── LICENSE
```

---

# Roadmap

Future improvements planned:

* Replace deprecated `execCommand` API
* Placeholder support
* Additional formatting options
* Image paste support
* NPM package support
* CDN distribution

---

# Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch
3. Submit a pull request

---

# License

MIT License

---

# Author

**Suneet Chaudhary**

GitHub
https://github.com/skgchaudhary
