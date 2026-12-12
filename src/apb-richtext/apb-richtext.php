<?php
/**
 * APB RichText: server-side cleaner (PHP 7.4+, ext-dom).
 *
 * The editor already submits clean HTML, but a POST request can be forged.
 * Pass every submitted value through apb_richtext_clean() before you store it
 * or print it (load this file with require_once). It keeps exactly the tags the browser-side editor produces:
 *
 *   p, div, br, b, strong, i, em, u, s, strike, del, sub, sup,
 *   ul, ol (start), li, blockquote, a (href: http, https, mailto, tel, relative)
 *
 * Everything else is removed: scripts, styles, event handlers, classes, ids,
 * images, unsafe links. Unknown tags are unwrapped so their text is kept.
 *
 * https://github.com/skgchaudhary/apb-richtext (MIT License)
 */

declare(strict_types=1);

/** Allowed tags and the attributes each may keep. */
const APB_RICHTEXT_ALLOWED = [
	'p' => [], 'div' => [], 'br' => [], 'b' => [], 'strong' => [], 'i' => [], 'em' => [], 'u' => [],
	's' => [], 'strike' => [], 'del' => [], 'sub' => [], 'sup' => [], 'ul' => [], 'ol' => ['start'],
	'li' => [], 'blockquote' => [], 'a' => ['href'],
];

/** Tags removed together with everything inside them. */
const APB_RICHTEXT_DROP = [
	'script', 'style', 'template', 'iframe', 'frame', 'frameset', 'object', 'embed', 'applet', 'noscript',
	'meta', 'link', 'title', 'head', 'base', 'svg', 'math', 'canvas', 'video', 'audio', 'source', 'track',
	'picture', 'img', 'map', 'area', 'input', 'button', 'select', 'option', 'optgroup', 'textarea',
	'datalist', 'output', 'progress', 'meter', 'dialog', 'hr', 'xml',
];

/**
 * Returns $html reduced to the APB RichText allowlist ("" when nothing visible remains).
 */
function apb_richtext_clean(?string $html): string
{
	if ($html === null || trim($html) === '') {
		return '';
	}

	$doc = new DOMDocument('1.0', 'UTF-8');
	$previous = libxml_use_internal_errors(true);
	$doc->loadHTML(
		'<!DOCTYPE html><html><head><meta http-equiv="Content-Type" content="text/html; charset=utf-8"></head>'
		. '<body><div id="apb-richtext-root">' . $html . '</div></body></html>',
		LIBXML_NONET
	);
	libxml_clear_errors();
	libxml_use_internal_errors($previous);

	$root = $doc->getElementById('apb-richtext-root');
	if ($root === null) {
		return '';
	}

	apb_richtext_clean_children($root);

	// Only whitespace, &nbsp; or <br> left: treat as empty.
	if (trim(str_replace("\u{00A0}", ' ', $root->textContent)) === '') {
		return '';
	}

	$out = '';
	foreach ($root->childNodes as $child) {
		$out .= $doc->saveHTML($child);
	}
	return $out;
}

/** @internal */
function apb_richtext_clean_children(DOMNode $parent): void
{
	foreach (iterator_to_array($parent->childNodes) as $node) {
		if ($node instanceof DOMText && !($node instanceof DOMCdataSection)) {
			continue;
		}
		if (!($node instanceof DOMElement)) {
			$parent->removeChild($node); // comments, CDATA, processing instructions
			continue;
		}

		$tag = strtolower($node->nodeName);
		if (in_array($tag, APB_RICHTEXT_DROP, true)) {
			$parent->removeChild($node);
			continue;
		}

		apb_richtext_clean_children($node);

		if (!array_key_exists($tag, APB_RICHTEXT_ALLOWED)) {
			apb_richtext_unwrap($node);
			continue;
		}

		foreach (iterator_to_array($node->attributes) as $attribute) {
			$name = strtolower($attribute->nodeName);
			$keep = in_array($name, APB_RICHTEXT_ALLOWED[$tag], true)
				&& ($name !== 'href' || apb_richtext_safe_url($attribute->value))
				&& ($name !== 'start' || preg_match('/^-?\d+$/', trim($attribute->value)) === 1);
			if (!$keep) {
				$node->removeAttributeNode($attribute);
			}
		}

		if ($tag === 'a' && !$node->hasAttribute('href')) {
			apb_richtext_unwrap($node);
		}
	}
}

/** @internal Replaces an element by its children. */
function apb_richtext_unwrap(DOMElement $element): void
{
	$parent = $element->parentNode;
	while ($element->firstChild !== null) {
		$parent->insertBefore($element->firstChild, $element);
	}
	$parent->removeChild($element);
}

/** @internal Allows http, https, mailto, tel and scheme-less (relative) URLs. */
function apb_richtext_safe_url(string $url): bool
{
	// Browsers ignore control characters and spaces inside a scheme ("java\tscript:").
	$compact = preg_replace('/[\x00-\x20\x7F]/', '', $url) ?? '';
	if (preg_match('/^([a-z][a-z0-9+.\-]*):/i', $compact, $match) === 1) {
		return in_array(strtolower($match[1]), ['http', 'https', 'mailto', 'tel'], true);
	}
	return true;
}
