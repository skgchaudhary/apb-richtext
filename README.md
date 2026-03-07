# APB RichText

![License](https://img.shields.io/badge/license-MIT-green)
![JavaScript](https://img.shields.io/badge/javascript-vanilla-yellow)
![Size](https://img.shields.io/badge/size-lightweight-blue)
![Status](https://img.shields.io/badge/status-active-success)

**APB RichText** is a lightweight dependency-free JavaScript rich text editor that converts any HTML element into a fully functional editor with formatting tools, character limits, and intelligent paste sanitization.

Designed to be simple, flexible, and easy to integrate into existing HTML forms.

---

# Features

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
* Hidden input field for form submission
* Word / Google Docs paste detection
* Built-in sanitization for pasted content
* Developer-defined custom paste sanitizer
* Automatic DOM detection for dynamically added editors
* Custom toolbar button styling

---

# Installation

## Option 1 — Download

Download `apb-richtext.js` and include it in your page.

```html
<script src="apb-richtext.js"></script>
```

---

## Option 2 — Git Clone

```bash
git clone https://github.com/skgchaudhary/apb-richtext.git
```

---

## Option 3 — CDN

```html
<script src="https://cdn.jsdelivr.net/gh/skgchaudhary/apb-richtext/src/apb-richtext/apb-richtext.js"></script>
```

---

# Basic Usage

Add the class `apb-richtext` to any element.

```html
<p class="apb-richtext"></p>
```

The script automatically converts it into a rich text editor.

---

# Form Example

```html
<form>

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

# Configuration

## Character Limit

```html
<p class="apb-richtext" apb-charlimit="300"></p>
```

---

## Toolbar Button Styling

Apply CSS framework classes to toolbar buttons.

```html
<p
 class="apb-richtext"
 apb-btn-format-class="btn btn-sm btn-outline-secondary">
</p>
```

Works well with:

* Bootstrap
* Tailwind
* Custom CSS

---

# Custom Paste Sanitization

Developers can define their own paste sanitization function.

## HTML

```html
<p
 class="apb-richtext"
 apb-on-paste-sanity="mySanitizeFunction">
</p>
```

## JavaScript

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

### Parameters

| Parameter | Description         |
| --------- | ------------------- |
| html      | pasted HTML content |
| element   | editor element      |
| pasteType | detected source     |

---

# Automatic Paste Source Detection

The editor detects the source of pasted content and sanitizes accordingly.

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
* Word formatting noise
* Google Docs metadata

---

# Styling the Editor

Example CSS:

```css
.apb-richtext{
 border:1px solid #ccc;
 padding:8px;
 border-radius:4px;
}

.apb-richtext-toolbar button{
 cursor:pointer;
}
```

---

# Demo Page

Open the included demo file:

```
demo.html
```

It demonstrates:

* the editor
* character limits
* custom paste sanitization

---

# Project Structure

```
apb-richtext
│
├── src
│   └── apb-richtext
│        └── apb-richtext.js
│
├── demo.html
├── README.md
└── LICENSE
```

---

# Browser Support

Works in all modern browsers:

* Chrome
* Edge
* Firefox
* Safari

---

# Roadmap

Planned improvements:

* Replace deprecated `execCommand`
* Placeholder support
* Additional formatting options
* Image paste support
* NPM package
* CDN distribution improvements

---

# Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch
3. Submit a pull request

---

# License

This project is licensed under the **MIT License**.

See the `LICENSE` file for details.

---

# Author

**Suneet Chaudhary**

GitHub
https://github.com/skgchaudhary
