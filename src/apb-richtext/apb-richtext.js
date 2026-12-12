/*!
 * APB RichText v2.0.0
 * A lightweight, dependency-free rich-text editor for standard HTML forms.
 * https://github.com/skgchaudhary/apb-richtext
 * Released under the MIT License.
 *
 * Toolbar icon paths are from Google's Material Icons (Apache License 2.0).
 */
(function (global) {
	'use strict';

	if (typeof window === 'undefined' || typeof document === 'undefined') return;

	// Loading the script twice must not register a second set of listeners.
	if (global.APBRichText && global.APBRichText.version) return;

	const VERSION = '2.0.0';
	const LOG = '[APB RichText]';

	const CLASS = {
		editor: 'apb-richtext',
		wrapper: 'apb-richtext-parent',
		toolbar: 'apb-richtext-toolbar',
		counter: 'apb-richtext-charcount',
		separator: 'apb-richtext-separator',
		submit: 'apb-submit',
		empty: 'apb-richtext-empty',
		overLimit: 'apb-richtext-over-limit',
		readOnly: 'apb-richtext-readonly',
		disabled: 'apb-richtext-disabled',
		active: 'apb-active'
	};

	const EVENT = {
		ready: 'apb-richtext-ready',
		change: 'apb-richtext-change',
		limit: 'apb-richtext-limit'
	};

	/* ------------------------------------------------------------------ *
	 * Configuration
	 * Set window.APBRichTextConfig before this script loads to change it.
	 * ------------------------------------------------------------------ */

	const userConfig = global.APBRichTextConfig || {};
	const config = {
		autoInit: userConfig.autoInit !== false,
		injectStyles: userConfig.injectStyles !== false,
		defaultCharLimit: userConfig.defaultCharLimit === undefined ? 1000 : userConfig.defaultCharLimit,
		// Per-button overrides and custom buttons: { bold: { label, icon, className, title }, ... }
		buttons: userConfig.buttons || {},
		// function (state, editor) returning the counter text for every editor.
		formatCounter: typeof userConfig.formatCounter === 'function' ? userConfig.formatCounter : null
	};

	/* ------------------------------------------------------------------ *
	 * Toolbar buttons
	 * ------------------------------------------------------------------ */

	const MOD = /Mac|iPhone|iPad/.test(navigator.platform || '') ? '\u2318' : 'Ctrl+';

	const BUTTONS = {
		bold: {
			cls: 'apb-richtext-bold', command: 'bold', label: 'Bold', keys: MOD + 'B', tracksState: true,
			path: 'M15.6 10.79c.97-.67 1.65-1.77 1.65-2.79 0-2.26-1.75-4-4-4H7v14h7.04c2.09 0 3.71-1.7 3.71-3.79 0-1.52-.86-2.82-2.15-3.42zM10 6.5h3c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-3v-3zm3.5 9H10v-3h3.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5z'
		},
		italic: {
			cls: 'apb-richtext-italic', command: 'italic', label: 'Italic', keys: MOD + 'I', tracksState: true,
			path: 'M10 4v3h2.21l-3.42 8H6v3h8v-3h-2.21l3.42-8H18V4z'
		},
		underline: {
			cls: 'apb-richtext-underline', command: 'underline', label: 'Underline', keys: MOD + 'U', tracksState: true,
			path: 'M12 17c3.31 0 6-2.69 6-6V3h-2.5v8c0 1.93-1.57 3.5-3.5 3.5S8.5 12.93 8.5 11V3H6v8c0 3.31 2.69 6 6 6zm-7 2v2h14v-2H5z'
		},
		strikethrough: {
			cls: 'apb-richtext-strikethrough', command: 'strikeThrough', label: 'Strikethrough', tracksState: true,
			path: 'M10 19h4v-3h-4v3zM5 4v3h5v3h4V7h5V4H5zM3 14h18v-2H3v2z'
		},
		unorderedlist: {
			cls: 'apb-richtext-unorderedlist', command: 'insertUnorderedList', label: 'Bulleted list', tracksState: true,
			path: 'M4 10.5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5 1.5-.67 1.5-1.5-.67-1.5-1.5-1.5zm0-6c-.83 0-1.5.67-1.5 1.5S3.17 7.5 4 7.5 5.5 6.83 5.5 6 4.83 4.5 4 4.5zm0 12c-.83 0-1.5.68-1.5 1.5s.68 1.5 1.5 1.5 1.5-.68 1.5-1.5-.67-1.5-1.5-1.5zM7 19h14v-2H7v2zm0-6h14v-2H7v2zm0-8v2h14V5H7z'
		},
		orderedlist: {
			cls: 'apb-richtext-orderedlist', command: 'insertOrderedList', label: 'Numbered list', tracksState: true,
			path: 'M2 17h2v.5H3v1h1v.5H2v1h3v-4H2v1zm1-9h1V4H2v1h1v3zm-1 3h1.8L2 13.1v.9h3v-1H3.2L5 10.9V10H2v1zm5-6v2h14V5H7zm0 14h14v-2H7v2zm0-6h14v-2H7v2z'
		},
		indent: {
			cls: 'apb-richtext-indent', command: 'indent', label: 'Increase indent', keys: 'Tab',
			path: 'M3 21h18v-2H3v2zM3 8v8l4-4-4-4zm8 9h10v-2H11v2zM3 3v2h18V3H3zm8 6h10V7H11v2zm0 4h10v-2H11v2z'
		},
		outdent: {
			cls: 'apb-richtext-outdent', command: 'outdent', label: 'Decrease indent', keys: 'Shift+Tab',
			path: 'M11 17h10v-2H11v2zm-8-5l4 4V8l-4 4zm0 9h18v-2H3v2zM3 3v2h18V3H3zm8 6h10V7H11v2zm0 4h10v-2H11v2z'
		},
		clear: {
			cls: 'apb-richtext-clear', command: 'removeFormat', label: 'Clear formatting',
			path: 'M3.27 5L2 6.27l6.97 6.97L6.5 19h3l1.57-3.66L16.73 21 18 19.73 3.55 5.27 3.27 5zM6 5v.18L8.82 8h2.4l-.72 1.68 2.1 2.1L14.21 8H20V5H6z'
		},
		undo: {
			cls: 'apb-richtext-undo', command: 'undo', label: 'Undo', keys: MOD + 'Z',
			path: 'M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z'
		},
		redo: {
			cls: 'apb-richtext-redo', command: 'redo', label: 'Redo', keys: MOD + 'Y',
			path: 'M18.4 10.6C16.55 8.99 14.15 8 11.5 8c-4.65 0-8.58 3.03-9.96 7.22L3.9 16c1.05-3.19 4.05-5.5 7.6-5.5 1.95 0 3.73.72 5.12 1.88L13 16h9V7l-3.6 3.6z'
		}
	};

	const BUTTON_ALIASES = {
		b: 'bold', i: 'italic', u: 'underline',
		strike: 'strikethrough', s: 'strikethrough',
		ul: 'unorderedlist', bullets: 'unorderedlist', bulletlist: 'unorderedlist',
		ol: 'orderedlist', numbers: 'orderedlist', numberlist: 'orderedlist',
		removeformat: 'clear', clearformat: 'clear'
	};

	const DEFAULT_TOOLBAR = ['bold', 'italic', 'underline', 'unorderedlist', 'orderedlist', 'indent', 'outdent'];

	// A built-in button merged with config.buttons[name], or a custom button
	// defined only in config.buttons. Returns null for an unknown name.
	function buttonDef(name) {
		const key = String(name).toLowerCase();
		const builtIn = BUTTONS[key];
		let custom = null;
		Object.keys(config.buttons || {}).forEach(function (k) {
			if (k.toLowerCase() === key) custom = config.buttons[k];
		});
		if (!builtIn && !custom) return null;
		return Object.assign({ cls: 'apb-richtext-' + key, label: key }, builtIn, custom || {});
	}

	function normalizeButtonName(name) {
		const key = String(name).toLowerCase();
		return BUTTON_ALIASES[key] || key;
	}

	/* ------------------------------------------------------------------ *
	 * Default styles, inserted first in <head> so later stylesheets win ties.
	 * Toolbar buttons use exactly one class of specificity: enough to beat a
	 * page's global "button {}" rules, while any class rule of your own
	 * (apb-btn-format-class, .apb-richtext-bold, ...) still overrides them.
	 * Everything else is wrapped in :where() and has zero specificity.
	 * ------------------------------------------------------------------ */

	const STYLES = [
		':where(.apb-richtext-parent){display:block;max-width:100%}',
		':where(.apb-richtext-toolbar){display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-bottom:5px}',
		'.apb-richtext-toolbar :where(button){display:inline-flex;align-items:center;justify-content:center;min-width:32px;height:32px;margin:0;padding:0 6px;border:1px solid #d0d5dd;border-radius:6px;background:#fff;color:#344054;font:inherit;line-height:1;cursor:pointer}',
		'.apb-richtext-toolbar :where(button:hover:not(:disabled)){background:#f2f4f7}',
		'.apb-richtext-toolbar :where(button:focus-visible){outline:2px solid #2563eb;outline-offset:1px}',
		'.apb-richtext-toolbar :where(button[aria-pressed="true"]){background:#e8efff;border-color:#2563eb;color:#1d4ed8}',
		'.apb-richtext-toolbar :where(button:disabled){opacity:.45;cursor:not-allowed}',
		'.apb-richtext-toolbar :where(svg){width:20px;height:20px;fill:currentColor;pointer-events:none}',
		':where(.apb-richtext-separator){width:1px;height:20px;margin:0 4px;background:#d0d5dd}',
		':where(.apb-richtext){position:relative;display:block;box-sizing:border-box;min-height:6em;margin:0;padding:8px;border:1px solid #ccc;border-radius:4px;background:#fff;text-align:start;overflow-wrap:anywhere;cursor:text}',
		':where(.apb-richtext):focus{outline:none;border-color:#2563eb;box-shadow:0 0 0 3px rgba(37,99,235,.15)}',
		':where(.apb-richtext) :where(p){margin:0 0 .5em}',
		':where(.apb-richtext) :where(ul,ol){margin:0 0 .5em;padding-inline-start:1.75em}',
		':where(.apb-richtext) :where(blockquote){margin:0 0 0 2.5em;padding:0;border:0}',
		':where(.apb-richtext.apb-richtext-empty)::before{content:attr(data-apb-placeholder);position:absolute;inset:0 auto auto 0;padding:inherit;color:#98a2b3;pointer-events:none}',
		':where(.apb-richtext[contenteditable="false"]){background:#f9fafb;cursor:default}',
		':where(.apb-richtext-disabled) :where(.apb-richtext){color:#98a2b3}',
		':where(.apb-richtext-charcount){display:block;margin-top:4px;font-size:12px;color:#667085;text-align:end}',
		':where(.apb-richtext-over-limit) :where(.apb-richtext-charcount){color:#d92d20}',
		':where(.apb-richtext-over-limit) :where(.apb-richtext){border-color:#d92d20}'
	].join('\n');

	function injectStyles() {
		if (document.getElementById('apb-richtext-styles')) return;
		const style = document.createElement('style');
		style.id = 'apb-richtext-styles';
		style.textContent = STYLES;
		const head = document.head || document.documentElement;
		// First in <head>, so page styles of equal specificity still win.
		head.insertBefore(style, head.firstChild);
	}

	/* ------------------------------------------------------------------ *
	 * HTML cleaning
	 *
	 * All pasted, dropped and initial content, and the value written to the
	 * hidden input, passes through one allowlist. The output therefore uses
	 * the same small set of tags whatever the content's source was.
	 * ------------------------------------------------------------------ */

	// Kept as they are (only the listed attributes survive).
	const KEEP = {
		P: [], DIV: [], BR: [], B: [], STRONG: [], I: [], EM: [], U: [], S: [], STRIKE: [], DEL: [],
		SUB: [], SUP: [], UL: [], OL: ['start'], LI: [], BLOCKQUOTE: [], A: ['href']
	};

	// Removed together with everything inside them.
	const DROP = new Set([
		'SCRIPT', 'STYLE', 'TEMPLATE', 'IFRAME', 'FRAME', 'FRAMESET', 'OBJECT', 'EMBED', 'APPLET', 'NOSCRIPT',
		'META', 'LINK', 'TITLE', 'HEAD', 'BASE', 'SVG', 'MATH', 'CANVAS', 'VIDEO', 'AUDIO', 'SOURCE', 'TRACK',
		'PICTURE', 'IMG', 'MAP', 'AREA', 'INPUT', 'BUTTON', 'SELECT', 'OPTION', 'OPTGROUP', 'TEXTAREA',
		'DATALIST', 'OUTPUT', 'PROGRESS', 'METER', 'DIALOG', 'HR', 'XML'
	]);

	// Converted to a <div> so line structure survives.
	const TO_DIV = new Set([
		'ADDRESS', 'ARTICLE', 'ASIDE', 'CAPTION', 'CENTER', 'DD', 'DETAILS', 'DL', 'DT', 'FIELDSET', 'FIGCAPTION',
		'FIGURE', 'FOOTER', 'FORM', 'HEADER', 'HGROUP', 'LEGEND', 'MAIN', 'NAV', 'PRE', 'SECTION', 'SUMMARY', 'TR'
	]);

	const HEADING = /^H[1-6]$/;
	const BOLD_TAGS = new Set(['B', 'STRONG']);
	const ITALIC_TAGS = new Set(['I', 'EM']);
	const STRIKE_TAGS = new Set(['S', 'STRIKE', 'DEL']);
	const INLINE_FORMAT = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'DEL', 'SUB', 'SUP', 'A']);
	const DIR_TAGS = new Set(['P', 'DIV', 'LI', 'UL', 'OL', 'BLOCKQUOTE']);

	// Elements around which whitespace-only text is formatting noise.
	const BLOCKISH = new Set([
		'BODY', 'P', 'DIV', 'BR', 'LI', 'UL', 'OL', 'BLOCKQUOTE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'TABLE',
		'THEAD', 'TBODY', 'TFOOT', 'TR', 'TD', 'TH'
	].concat(Array.from(TO_DIV)));

	const WORD_LIST = /mso-list\s*:\s*l(\d+)\s+level(\d+)/i;
	const WORD_LIST_MARKER = /mso-list\s*:\s*ignore/i;

	let outputDocument = null;

	function outputDoc() {
		if (!outputDocument) outputDocument = document.implementation.createHTMLDocument('');
		return outputDocument;
	}

	function detectPasteType(html) {
		if (!html || !/<[a-z!/?][^>]*>/i.test(html)) return 'plaintext';
		if (/urn:schemas-microsoft-com:office|class="?Mso|mso-[a-z]|<meta[^>]+(?:Microsoft Word|Word\.Document)/i.test(html)) return 'msword';
		if (/docs-internal-guid/i.test(html)) return 'googledocs';
		return 'html';
	}

	function escapeHtml(text) {
		return String(text)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;');
	}

	function textToHtml(text) {
		return escapeHtml(text || '').replace(/\r\n?/g, '\n').replace(/\n/g, '<br>');
	}

	function safeUrl(value) {
		if (!value) return null;
		const url = value.trim();
		// Browsers ignore control characters and whitespace inside a scheme
		// ("java\tscript:"), so remove them before reading it.
		const compact = url.replace(/[\u0000-\u0020\u007f-\u009f]/g, '');
		const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(compact);
		if (scheme && !/^(?:https?|mailto|tel)$/i.test(scheme[1])) return null;
		return url;
	}

	function readStyle(style) {
		const css = (style || '').toLowerCase();
		const get = function (prop) {
			const match = new RegExp('(?:^|;)\\s*' + prop + '\\s*:\\s*([^;]+)').exec(css);
			return match ? match[1].replace(/!important/, '').trim() : '';
		};
		const weight = get('font-weight');
		const numeric = parseInt(weight, 10);
		const fontStyle = get('font-style');
		const decoration = get('text-decoration') + ' ' + get('text-decoration-line');
		const align = get('vertical-align');
		return {
			bold: weight === 'bold' || weight === 'bolder' || numeric >= 600,
			notBold: weight === 'normal' || weight === 'lighter' || (numeric > 0 && numeric < 600),
			italic: fontStyle === 'italic' || fontStyle === 'oblique',
			notItalic: fontStyle === 'normal',
			underline: decoration.indexOf('underline') !== -1,
			strike: decoration.indexOf('line-through') !== -1,
			sup: align === 'super',
			sub: align === 'sub'
		};
	}

	function isBlockish(node) {
		return !!node && node.nodeType === 1 && BLOCKISH.has(node.nodeName.toUpperCase());
	}

	// Whitespace-only text that sits between blocks, or at the edge of one,
	// comes from source formatting and is not visible.
	function isLayoutWhitespace(node) {
		const parent = node.parentNode;
		const parentIsBlock = !parent || parent.nodeType !== 1 || isBlockish(parent);
		const prev = visibleSibling(node, 'previousSibling');
		const next = visibleSibling(node, 'nextSibling');
		return (parentIsBlock && (!prev || !next)) || isBlockish(prev) || isBlockish(next);
	}

	// Nearest sibling that is not whitespace-only text or a comment.
	function visibleSibling(node, direction) {
		let sibling = node[direction];
		while (sibling && (sibling.nodeType === 8 || (sibling.nodeType === 3 && /^[\t\n\r ]*$/.test(sibling.data)))) {
			sibling = sibling[direction];
		}
		return sibling;
	}

	const BREAKS_PARAGRAPH = new Set([
		'P', 'DIV', 'UL', 'OL', 'BLOCKQUOTE', 'TABLE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6'
	].concat(Array.from(TO_DIV)));

	function hasBlockChild(node) {
		for (let child = node.firstElementChild; child; child = child.nextElementSibling) {
			if (BREAKS_PARAGRAPH.has(child.nodeName.toUpperCase())) return true;
		}
		return false;
	}

	// When top-level content mixes loose text with blocks ("Line one<p>Line
	// two</p>", which browsers produce for the first line), wrap the loose
	// runs in <p> so every line is a paragraph. Single-line content is left alone.
	function wrapLooseLines(container) {
		const nodes = Array.from(container.childNodes);
		const isBlock = function (n) { return n.nodeType === 1 && BREAKS_PARAGRAPH.has(n.nodeName); };
		if (!nodes.some(isBlock)) return;
		let paragraph = null;
		nodes.forEach(function (node) {
			if (isBlock(node)) {
				paragraph = null;
				return;
			}
			if (!paragraph) {
				if (node.nodeType === 3 && !/\S/.test(node.data.replace(/ /g, 'x'))) {
					node.remove();
					return;
				}
				paragraph = container.ownerDocument.createElement('p');
				container.insertBefore(paragraph, node);
			}
			paragraph.appendChild(node);
		});
	}

	function copyAllowed(node, tag, doc) {
		const el = doc.createElement(tag.toLowerCase());
		if (tag === 'A') {
			const href = safeUrl(node.getAttribute('href'));
			if (!href) return null; // no usable link: keep only its text
			el.setAttribute('href', href);
		} else if (tag === 'OL') {
			const start = parseInt(node.getAttribute('start'), 10);
			if (isFinite(start) && start !== 1) el.setAttribute('start', String(start));
		}
		if (DIR_TAGS.has(tag) && /^rtl$/i.test(node.getAttribute('dir') || '')) el.setAttribute('dir', 'rtl');
		return el;
	}

	function cleanChildren(source, dest, ctx) {
		for (let node = source.firstChild; node; node = node.nextSibling) cleanNode(node, dest, ctx);
	}

	function cleanNode(node, dest, ctx) {
		const doc = dest.ownerDocument;

		if (node.nodeType === 3) {
			let text = node.data;
			if (/^[\t\n\r ]*$/.test(text)) {
				if (text === '' || isLayoutWhitespace(node)) return;
				text = ' ';
			} else {
				text = text.replace(/[\t\n\r ]+/g, ' ');
			}
			dest.appendChild(doc.createTextNode(text));
			return;
		}

		if (node.nodeType !== 1) return; // comments, processing instructions, ...

		const tag = node.nodeName.toUpperCase();
		if (DROP.has(tag)) return;

		const style = node.getAttribute('style') || '';
		if (WORD_LIST_MARKER.test(style)) return; // Word's typed bullet or number

		if (tag === 'BR') {
			if (!/Apple-interchange-newline/.test(node.getAttribute('class') || '')) dest.appendChild(doc.createElement('br'));
			return;
		}

		const fmt = readStyle(style);
		const chain = [];
		const heading = HEADING.test(tag);
		let inLink = ctx.inLink;

		// Chrome nests lists as <ul><ul>; valid HTML puts the inner list in an <li>.
		if ((tag === 'UL' || tag === 'OL') && (dest.nodeName === 'UL' || dest.nodeName === 'OL')) {
			const last = dest.lastElementChild;
			dest = last && last.nodeName === 'LI' ? last : dest.appendChild(doc.createElement('li'));
		}

		if (Object.prototype.hasOwnProperty.call(KEEP, tag)) {
			// Google Docs wraps a whole paste in <b style="font-weight:normal">.
			const cancelled = (BOLD_TAGS.has(tag) && fmt.notBold) || (ITALIC_TAGS.has(tag) && fmt.notItalic);
			// A <p> cannot contain blocks (Chrome can produce <p><ul>…</ul></p>).
			const invalidParagraph = tag === 'P' && hasBlockChild(node);
			const el = cancelled || invalidParagraph ? null : copyAllowed(node, tag, doc);
			if (el) chain.push(el);
			if (el && tag === 'A') inLink = true;
		} else if (heading) {
			chain.push(doc.createElement('p'), doc.createElement('b'));
		} else if (TO_DIV.has(tag)) {
			chain.push(doc.createElement('div'));
		}

		// Formatting expressed as CSS (Google Docs, Word, web pages) becomes tags.
		if (tag !== 'UL' && tag !== 'OL') {
			if (fmt.bold && !BOLD_TAGS.has(tag) && !heading) chain.push(doc.createElement('b'));
			if (fmt.italic && !ITALIC_TAGS.has(tag)) chain.push(doc.createElement('i'));
			if (fmt.underline && tag !== 'U' && !inLink) chain.push(doc.createElement('u'));
			if (fmt.strike && !STRIKE_TAGS.has(tag)) chain.push(doc.createElement('s'));
			if (fmt.sup && tag !== 'SUP') chain.push(doc.createElement('sup'));
			else if (fmt.sub && tag !== 'SUB') chain.push(doc.createElement('sub'));
		}

		let parent = dest;
		for (let i = 0; i < chain.length; i++) {
			parent.appendChild(chain[i]);
			parent = chain[i];
		}

		cleanChildren(node, parent, { inLink: inLink });

		// Keep table cells apart once the table structure is gone.
		if ((tag === 'TD' || tag === 'TH') && node.nextElementSibling) parent.appendChild(doc.createTextNode(' '));

		// Drop formatting wrappers that ended up empty.
		for (let i = chain.length - 1; i >= 0; i--) {
			if (INLINE_FORMAT.has(chain[i].nodeName) && !chain[i].hasChildNodes()) chain[i].remove();
			else break;
		}
	}

	// Word pastes lists as paragraphs with "mso-list" styles and a typed
	// marker. Rebuild them as real, nested <ul>/<ol> lists.
	function convertWordLists(root) {
		const items = Array.from(root.querySelectorAll('[style]')).filter(function (el) {
			return el.nodeName !== 'SPAN' && WORD_LIST.test(el.getAttribute('style'));
		});
		let i = 0;
		while (i < items.length) {
			const group = [items[i]];
			while (i + 1 < items.length && items[i + 1] === group[group.length - 1].nextElementSibling) group.push(items[++i]);
			i++;
			buildWordList(group);
		}
	}

	function buildWordList(group) {
		const doc = group[0].ownerDocument;
		const stack = [];
		let lastRoot = null;

		group.forEach(function (para) {
			const level = parseInt(WORD_LIST.exec(para.getAttribute('style'))[2], 10) || 1;
			const marker = Array.from(para.querySelectorAll('[style]')).find(function (el) {
				return WORD_LIST_MARKER.test(el.getAttribute('style'));
			});
			const ordered = !!marker && /^\s*\(?(?:\d+|[a-z]{1,4})[.)]/i.test(marker.textContent);

			while (stack.length && stack[stack.length - 1].level > level) stack.pop();

			if (!stack.length || stack[stack.length - 1].level < level) {
				const list = doc.createElement(ordered ? 'ol' : 'ul');
				if (!stack.length) {
					if (lastRoot) lastRoot.after(list);
					else group[0].before(list);
					lastRoot = list;
				} else {
					const parentList = stack[stack.length - 1].list;
					const host = parentList.lastElementChild || parentList.appendChild(doc.createElement('li'));
					host.appendChild(list);
				}
				stack.push({ level: level, list: list });
			}

			const li = doc.createElement('li');
			while (para.firstChild) li.appendChild(para.firstChild);
			stack[stack.length - 1].list.appendChild(li);
			para.remove();
		});
	}

	// Cleans the children of a node into allowlisted HTML.
	function serialize(root) {
		const out = outputDoc().createElement('div');
		cleanChildren(root, out, { inLink: false });
		// Nothing visible (only whitespace, &nbsp; or <br>): the value is empty.
		if (!/\S/.test(out.textContent)) return '';
		wrapLooseLines(out);
		return out.innerHTML;
	}

	function sanitize(html) {
		if (html === null || html === undefined || html === '') return '';
		// Word puts a list item's typed marker in <![if !supportLists]>…<![endif]>,
		// which an HTML parser keeps as ordinary content. Mark it as a marker.
		const source = String(html).replace(/<!\[if !supportLists\]>([\s\S]*?)<!\[endif\]>/gi, '<span style="mso-list:Ignore">$1</span>');
		const parsed = new DOMParser().parseFromString(source, 'text/html');
		convertWordLists(parsed.body);
		return serialize(parsed.body);
	}

	/* ------------------------------------------------------------------ *
	 * Visible text, used for the character limit. Every line break (a <br>
	 * or the boundary between blocks) counts as one character.
	 * ------------------------------------------------------------------ */

	const TEXT_BLOCKS = new Set([
		'P', 'DIV', 'LI', 'UL', 'OL', 'BLOCKQUOTE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'PRE', 'TABLE', 'TR'
	]);

	function extractText(root) {
		let out = '';
		const lineBreak = function () {
			if (out !== '' && out.charAt(out.length - 1) !== '\n') out += '\n';
		};
		(function walk(node) {
			for (let child = node.firstChild; child; child = child.nextSibling) {
				if (child.nodeType === 3) {
					out += child.data.replace(/[\t\n\r ]+/g, ' ');
				} else if (child.nodeType === 1) {
					if (child.nodeName === 'BR') {
						out += '\n';
						continue;
					}
					const block = TEXT_BLOCKS.has(child.nodeName);
					if (block) lineBreak();
					walk(child);
					if (block) lineBreak();
				}
			}
		})(root);
		return out.replace(/ *\n */g, '\n').replace(/^[ \n]+|[ \n]+$/g, '');
	}

	/* ------------------------------------------------------------------ *
	 * Helpers
	 * ------------------------------------------------------------------ */

	// Reads apb-<name>, or data-apb-<name> for HTML-validator-friendly markup.
	function attr(el, name) {
		if (el.hasAttribute('apb-' + name)) return el.getAttribute('apb-' + name);
		if (el.hasAttribute('data-apb-' + name)) return el.getAttribute('data-apb-' + name);
		return null;
	}

	function isOff(value) {
		return value !== null && /^(?:false|off|no|0|none)$/i.test(String(value).trim());
	}

	function toLimit(value) {
		if (value === null || value === undefined || value === false) return null;
		const text = String(value).trim().toLowerCase();
		if (text === 'none' || text === 'false' || text === 'off') return null;
		const number = parseInt(text, 10);
		if (!isFinite(number)) return undefined;
		return number > 0 ? number : null;
	}

	function parseLimit(raw) {
		const value = raw === null || String(raw).trim() === '' ? config.defaultCharLimit : raw;
		const limit = toLimit(value);
		if (limit !== undefined) return limit;
		console.warn(LOG, 'Ignoring invalid character limit "' + raw + '".');
		const fallback = toLimit(config.defaultCharLimit);
		return fallback === undefined ? null : fallback;
	}

	function parseCounterMode(raw) {
		if (raw === null) return 'full';
		const mode = raw.trim().toLowerCase();
		if (mode === 'remaining') return 'remaining';
		if (isOff(mode) || mode === 'hidden') return 'none';
		return 'full';
	}

	function parseToolbar(raw) {
		if (raw === null || raw.trim() === '') return DEFAULT_TOOLBAR.slice();
		if (isOff(raw)) return [];
		const items = [];
		raw.toLowerCase().replace(/\|/g, ' | ').split(/[\s,]+/).forEach(function (token) {
			if (!token) return;
			if (token === '|') {
				items.push('|');
				return;
			}
			const name = normalizeButtonName(token);
			if (buttonDef(name)) items.push(name);
			else console.warn(LOG, 'Unknown toolbar button "' + token + '". Available: ' + Object.keys(BUTTONS).concat(Object.keys(config.buttons || {})).join(', ') + '.');
		});
		return items;
	}

	function resolveGlobal(path) {
		return String(path).split('.').reduce(function (obj, key) {
			return obj === null || obj === undefined ? undefined : obj[key];
		}, global);
	}

	function cssEscape(value) {
		return global.CSS && CSS.escape ? CSS.escape(value) : String(value).replace(/["\\]/g, '\\$&');
	}

	function addToken(el, name, token) {
		const tokens = (el.getAttribute(name) || '').split(/\s+/).filter(Boolean);
		if (tokens.indexOf(token) === -1) tokens.push(token);
		el.setAttribute(name, tokens.join(' '));
	}

	function setFlag(el, name, on) {
		if (on) el.setAttribute(name, 'true');
		else el.removeAttribute(name);
	}

	// Repeated field names (name="items[]") must not produce duplicate ids.
	function uniqueId(base) {
		let candidate = base;
		for (let n = 2; document.getElementById(candidate); n++) candidate = base + '-' + n;
		return candidate;
	}

	function plural(count, word) {
		return count + ' ' + word + (count === 1 ? '' : 's');
	}

	function defaultCounterText(mode, state) {
		if (mode === 'remaining') {
			if (state.limit === null) return plural(state.length, 'character');
			if (state.overLimit) return plural(-state.remaining, 'character') + ' over the limit';
			return plural(state.remaining, 'character') + ' remaining';
		}
		// "full", the v1 format
		const detail = 'text:' + state.length + ' | html:' + state.htmlLength;
		if (state.limit === null) return detail;
		if (state.overLimit) return -state.remaining + ' exceeded | ' + detail;
		return state.remaining + ' remaining | ' + detail;
	}

	function rangeFromPoint(x, y) {
		if (document.caretPositionFromPoint) {
			const pos = document.caretPositionFromPoint(x, y);
			if (pos) {
				const range = document.createRange();
				range.setStart(pos.offsetNode, pos.offset);
				range.collapse(true);
				return range;
			}
		}
		return document.caretRangeFromPoint ? document.caretRangeFromPoint(x, y) : null;
	}

	/* ------------------------------------------------------------------ *
	 * Editor instance
	 * ------------------------------------------------------------------ */

	const instances = new WeakMap(); // editor element -> Editor
	let uid = 0;
	let dragFromEditor = false;

	class Editor {
		constructor(parts, options) {
			this.element = parts.element;
			this.input = parts.input;
			this.toolbar = parts.toolbar;
			this.counter = parts.counter;
			this.wrapper = parts.wrapper;
			this.name = parts.input.name;
			this.options = options;
			this.limit = options.limit;
			this.readOnly = false;
			this.disabled = false;
			this.state = null;
			this._initialHTML = '';
			this._lastRange = null;
			this._tabReleased = false;
			this._focusValue = null;
			this._separator = null;
			this._bindEvents();
		}

		get form() {
			return this.input.form;
		}

		getHTML() {
			return serialize(this.element);
		}

		setHTML(html) {
			this.element.innerHTML = sanitize(html);
			this.sync();
			return this;
		}

		getText() {
			return extractText(this.element);
		}

		getState() {
			return Object.assign({}, this.state || this.sync(true));
		}

		isEmpty() {
			return this.getState().empty;
		}

		isOverLimit() {
			return this.getState().overLimit;
		}

		clear() {
			return this.setHTML('');
		}

		focus() {
			this._restoreSelection();
			return this;
		}

		// Runs a toolbar button by name ("bold", "ul", ...) or any
		// document.execCommand() command on this editor.
		exec(name, value) {
			if (this.readOnly || this.disabled) return false;
			const def = buttonDef(normalizeButtonName(name));
			this._restoreSelection();
			let done = false;
			try {
				if (def && typeof def.action === 'function') {
					done = def.action.call(this, this, value) !== false;
				} else {
					const command = def && def.command ? def.command : name;
					const arg = value !== undefined ? value : def && def.value !== undefined ? def.value : null;
					done = document.execCommand(command, false, arg);
				}
			} catch (err) {
				console.error(LOG, 'Command "' + name + '" failed:', err);
				done = false;
			}
			this.sync();
			this._updateToolbarState();
			return done;
		}

		// Number of characters, or null / "none" for no limit.
		setCharLimit(limit) {
			const parsed = toLimit(limit);
			this.limit = parsed === undefined ? this.limit : parsed;
			this.element.setAttribute('apb-charlimit', this.limit === null ? 'none' : String(this.limit));
			this.sync();
			return this;
		}

		setReadOnly(flag) {
			this.readOnly = !!flag;
			this._applyEditable();
			return this;
		}

		setDisabled(flag) {
			this.disabled = !!flag;
			this.input.disabled = this.disabled;
			this._applyEditable();
			updateSubmitButtons();
			return this;
		}

		// Copies the editor's content to the hidden input and refreshes the
		// counter, placeholder and submit buttons. Runs on every edit; call it
		// yourself only after changing the editor's DOM directly.
		sync(silent) {
			const html = this.getHTML();
			const text = this.getText();
			const remaining = this.limit === null ? null : this.limit - text.length;
			const state = {
				html: html,
				text: text,
				length: text.length,
				htmlLength: html.length,
				limit: this.limit,
				remaining: remaining,
				overLimit: remaining !== null && remaining < 0,
				empty: html === ''
			};
			const changed = this.input.value !== html;
			const limitCrossed = !!this.state && this.state.overLimit !== state.overLimit;
			this.input.value = html;
			this.state = state;
			this._render(state);
			updateSubmitButtons();
			if (silent) return state;
			const detail = Object.assign({ editor: this }, state);
			if (changed) {
				this.input.dispatchEvent(new Event('input', { bubbles: true }));
				this.element.dispatchEvent(new CustomEvent(EVENT.change, { bubbles: true, detail: detail }));
			}
			if (limitCrossed) {
				this.element.dispatchEvent(new CustomEvent(EVENT.limit, { bubbles: true, detail: detail }));
			}
			return state;
		}

		_render(state) {
			const el = this.element;
			el.classList.toggle(CLASS.empty, state.empty);
			this.wrapper.classList.toggle(CLASS.overLimit, state.overLimit);
			setFlag(el, 'aria-invalid', state.overLimit);

			const mode = this.options.counter;
			this.counter.hidden = mode === 'none';
			if (mode === 'none') return;

			let text = this._customCounterText(state);
			if (text === null) text = defaultCounterText(mode, state);
			if (this.counter.textContent !== text) this.counter.textContent = text;
		}

		// Text from apb-counter-format="fnName" or config.formatCounter, if set.
		_customCounterText(state) {
			const name = attr(this.element, 'counter-format');
			const formatter = name ? resolveGlobal(name) : config.formatCounter;
			if (typeof formatter !== 'function') {
				if (name && !this._warnedFormatter) {
					this._warnedFormatter = true;
					console.warn(LOG, 'apb-counter-format: "' + name + '" is not a global function.');
				}
				return null;
			}
			try {
				return String(formatter.call(this.element, Object.assign({}, state), this));
			} catch (err) {
				console.error(LOG, 'Counter formatter failed:', err);
				return null;
			}
		}

		_applyEditable() {
			const locked = this.readOnly || this.disabled;
			const el = this.element;
			el.contentEditable = locked ? 'false' : 'true';
			setFlag(el, 'aria-readonly', this.readOnly);
			setFlag(el, 'aria-disabled', this.disabled);
			this.wrapper.classList.toggle(CLASS.readOnly, this.readOnly);
			this.wrapper.classList.toggle(CLASS.disabled, this.disabled);
			if (this.toolbar) {
				Array.from(this.toolbar.querySelectorAll('button')).forEach(function (btn) {
					btn.disabled = locked;
				});
			}
		}

		_bindEvents() {
			const el = this.element;
			el.addEventListener('input', () => this.sync());
			el.addEventListener('paste', (e) => this._onPaste(e));
			el.addEventListener('drop', (e) => this._onDrop(e));
			el.addEventListener('keydown', (e) => this._onKeyDown(e));
			el.addEventListener('focus', () => this._onFocus());
			el.addEventListener('blur', (e) => this._onBlur(e));

			if (this.toolbar) {
				// Keep the text selection in the editor while a button is clicked.
				this.toolbar.addEventListener('mousedown', (e) => {
					if (e.target.closest('button')) e.preventDefault();
				});
				this.toolbar.addEventListener('click', (e) => {
					const btn = e.target.closest('button[data-apb-command]');
					if (btn && !btn.disabled && this.toolbar.contains(btn)) this.exec(btn.getAttribute('data-apb-command'));
				});
			}
		}

		_onFocus() {
			this._tabReleased = false;
			this._focusValue = this.input.value;
			try {
				// Produce <b>/<i>/<u> rather than styled spans, and <p> paragraphs
				// in every browser. Restored on blur for other editors on the page.
				this._separator = document.queryCommandValue('defaultParagraphSeparator') || null;
				document.execCommand('styleWithCSS', false, false);
				document.execCommand('defaultParagraphSeparator', false, 'p');
			} catch (err) { /* unsupported: browser defaults apply */ }
		}

		_onBlur(e) {
			try {
				if (this._separator) document.execCommand('defaultParagraphSeparator', false, this._separator);
			} catch (err) { /* ignore */ }
			// Leaving the editor (not just moving to its own toolbar): no button is "on".
			if (this.toolbar && !(e && e.relatedTarget && this.wrapper.contains(e.relatedTarget))) {
				Array.from(this.toolbar.querySelectorAll('button[aria-pressed]')).forEach(function (btn) {
					btn.setAttribute('aria-pressed', 'false');
					btn.classList.remove(CLASS.active);
				});
			}
			if (this._focusValue !== null && this._focusValue !== this.input.value) {
				this.input.dispatchEvent(new Event('change', { bubbles: true }));
			}
			this._focusValue = null;
		}

		_onKeyDown(e) {
			if (e.key === 'Escape') {
				// Esc, then Tab, leaves the editor: no keyboard trap.
				this._tabReleased = true;
				return;
			}
			if (e.key === 'Tab' && !e.ctrlKey && !e.altKey && !e.metaKey) {
				if (!this.options.tabIndent || this._tabReleased) return;
				e.preventDefault();
				this.exec(e.shiftKey ? 'outdent' : 'indent');
				return;
			}
			if (e.key !== 'Shift' && e.key !== 'Control' && e.key !== 'Alt' && e.key !== 'Meta') this._tabReleased = false;
		}

		_onPaste(e) {
			const data = e.clipboardData;
			if (!data) return; // very old browser: leave the native paste alone
			e.preventDefault();
			if (this.readOnly || this.disabled) return;
			this._insertClean(data.getData('text/html'), data.getData('text/plain'));
		}

		_onDrop(e) {
			if (dragFromEditor) return; // moving text inside or between editors: already clean
			e.preventDefault();
			if (this.readOnly || this.disabled || !e.dataTransfer) return;
			const html = e.dataTransfer.getData('text/html');
			const text = e.dataTransfer.getData('text/plain');
			if (!html && !text) return; // files and images are not accepted
			const range = rangeFromPoint(e.clientX, e.clientY);
			this.element.focus({ preventScroll: true });
			if (range && this.element.contains(range.startContainer)) {
				const sel = window.getSelection();
				sel.removeAllRanges();
				sel.addRange(range);
			}
			this._insertClean(html, text);
		}

		_insertClean(html, text) {
			const type = detectPasteType(html);
			let clean = type === 'plaintext' ? textToHtml(text || html) : sanitize(html);

			const callbackName = attr(this.element, 'on-paste-sanity');
			if (callbackName) {
				const callback = resolveGlobal(callbackName);
				if (typeof callback === 'function') {
					try {
						const result = callback.call(this.element, clean, this.element, type);
						if (typeof result === 'string') clean = sanitize(result);
					} catch (err) {
						console.error(LOG, 'apb-on-paste-sanity "' + callbackName + '" failed:', err);
					}
				} else {
					console.warn(LOG, 'apb-on-paste-sanity: "' + callbackName + '" is not a global function.');
				}
			}

			if (clean) {
				this._restoreSelection();
				document.execCommand('insertHTML', false, clean);
			}
			this.sync();
		}

		_restoreSelection() {
			const el = this.element;
			const sel = window.getSelection();
			const inside = sel.rangeCount > 0 && el.contains(sel.getRangeAt(0).commonAncestorContainer);
			if (document.activeElement !== el) el.focus({ preventScroll: true });
			if (inside) return;
			let range = this._lastRange && el.contains(this._lastRange.commonAncestorContainer) ? this._lastRange : null;
			if (!range) {
				range = document.createRange();
				range.selectNodeContents(el);
				range.collapse(false);
			}
			sel.removeAllRanges();
			sel.addRange(range);
		}

		_updateToolbarState() {
			if (!this.toolbar) return;
			const editor = this;
			Array.from(this.toolbar.querySelectorAll('button[aria-pressed]')).forEach(function (btn) {
				const def = buttonDef(btn.getAttribute('data-apb-command'));
				let on = false;
				try {
					if (def && typeof def.isActive === 'function') on = !!def.isActive.call(editor, editor);
					else if (def && def.command) on = document.queryCommandState(def.command);
				} catch (err) { /* unsupported */ }
				btn.setAttribute('aria-pressed', on ? 'true' : 'false');
				btn.classList.toggle(CLASS.active, on);
			});
		}
	}

	/* ------------------------------------------------------------------ *
	 * Building an editor from a source element
	 * ------------------------------------------------------------------ */

	// Form-control attributes that mean nothing on the editor <div>.
	const SKIP_ATTRS = new Set([
		'id', 'name', 'type', 'value', 'rows', 'cols', 'wrap', 'maxlength', 'minlength', 'required', 'readonly',
		'disabled', 'form', 'autocomplete', 'dirname', 'placeholder', 'size', 'pattern', 'contenteditable',
		'role', 'aria-multiline', 'aria-invalid', 'aria-readonly', 'aria-disabled', 'aria-placeholder',
		'data-apb-placeholder'
	]);

	function buildToolbar(editorId, items, extraClasses) {
		if (!items.length) return null;
		const toolbar = document.createElement('div');
		toolbar.className = CLASS.toolbar;
		toolbar.setAttribute('role', 'toolbar');
		toolbar.setAttribute('aria-label', 'Text formatting');
		toolbar.setAttribute('aria-controls', editorId);

		items.forEach(function (name) {
			if (name === '|') {
				const separator = document.createElement('span');
				separator.className = CLASS.separator;
				separator.setAttribute('role', 'separator');
				toolbar.appendChild(separator);
				return;
			}
			const def = buttonDef(name);
			const btn = document.createElement('button');
			btn.type = 'button';
			btn.className = def.cls;
			const classes = extraClasses.concat(String(def.className || '').split(/\s+/).filter(Boolean));
			classes.forEach(function (cls) { btn.classList.add(cls); });
			btn.setAttribute('data-apb-command', name);
			btn.setAttribute('aria-label', def.label);
			btn.title = def.title || (def.keys ? def.label + ' (' + def.keys + ')' : def.label);
			if (def.tracksState || typeof def.isActive === 'function') btn.setAttribute('aria-pressed', 'false');
			if (def.icon !== undefined && def.icon !== null) {
				btn.innerHTML = String(def.icon); // developer-supplied markup: SVG, an <img>, text, ...
			} else if (def.path) {
				btn.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="' + def.path + '"/></svg>';
			} else {
				btn.textContent = def.label;
			}
			toolbar.appendChild(btn);
		});
		return toolbar;
	}

	function build(source) {
		let name = source.getAttribute('name') || '';
		let id = source.id || '';
		let formId = source.getAttribute('form');

		// An editor copied with cloneNode(), or saved and re-rendered, still
		// sits in its old wrapper: take its field name and rebuild it cleanly.
		const oldWrapper = source.parentElement && source.parentElement.classList.contains(CLASS.wrapper) ? source.parentElement : null;
		if (oldWrapper) {
			const oldInput = oldWrapper.querySelector('input[type="hidden"]');
			if (oldInput) {
				name = name || oldInput.name;
				id = oldInput.id || '';
				formId = formId || oldInput.getAttribute('form');
			} else if (/^edit-/.test(id)) {
				id = id.slice(5);
			}
			oldWrapper.replaceWith(source);
		}

		const key = name || id || 'apb-richtext-' + (++uid);
		if (!name && !id) console.warn(LOG, 'Editor has no name or id; its content is submitted as "' + key + '".', source);

		const tag = source.nodeName;
		let initial = attr(source, 'preset');
		if (initial === null) initial = tag === 'TEXTAREA' || tag === 'INPUT' ? source.value : source.innerHTML;

		const options = {
			limit: parseLimit(attr(source, 'charlimit') !== null ? attr(source, 'charlimit') : source.getAttribute('maxlength')),
			counter: parseCounterMode(attr(source, 'counter')),
			tabIndent: !isOff(attr(source, 'tab-indent')),
			placeholder: attr(source, 'placeholder') || source.getAttribute('placeholder') || '',
			toolbar: parseToolbar(attr(source, 'toolbar')),
			buttonClasses: (attr(source, 'btn-format-class') || '').split(/\s+/).filter(Boolean)
		};

		// The editor is always a <div>: a <p> cannot legally contain lists or
		// paragraphs, which is exactly what the editor produces.
		const element = document.createElement('div');
		Array.from(source.attributes).forEach(function (a) {
			if (SKIP_ATTRS.has(a.name.toLowerCase())) return;
			try {
				element.setAttribute(a.name, a.value);
			} catch (err) { /* attribute name not valid on a new element */ }
		});
		source.removeAttribute('id'); // the source is replaced below; free its id first
		element.id = uniqueId('edit-' + (id || key).replace(/\s+/g, '-'));
		element.classList.add(CLASS.editor);
		element.setAttribute('apb-charlimit', options.limit === null ? 'none' : String(options.limit));
		element.setAttribute('role', 'textbox');
		element.setAttribute('aria-multiline', 'true');
		if (options.placeholder) {
			element.setAttribute('data-apb-placeholder', options.placeholder);
			element.setAttribute('aria-placeholder', options.placeholder);
		}
		if (source.hasAttribute('required')) element.setAttribute('aria-required', 'true');

		const wrapper = document.createElement('div');
		wrapper.className = CLASS.wrapper;

		const toolbar = buildToolbar(element.id, options.toolbar, options.buttonClasses);

		const counter = document.createElement('span');
		counter.className = CLASS.counter;
		counter.id = element.id + '-charcount';
		addToken(element, 'aria-describedby', counter.id);

		const input = document.createElement('input');
		input.type = 'hidden';
		input.name = key;
		if (id) input.id = id;
		if (formId) input.setAttribute('form', formId);

		source.replaceWith(wrapper);
		if (toolbar) wrapper.appendChild(toolbar);
		wrapper.appendChild(element);
		wrapper.appendChild(counter);
		wrapper.appendChild(input);

		const editor = new Editor({ element: element, input: input, toolbar: toolbar, counter: counter, wrapper: wrapper }, options);
		instances.set(element, editor);

		element.innerHTML = sanitize(String(initial).trim());
		editor._initialHTML = element.innerHTML;
		editor.readOnly = source.hasAttribute('readonly');
		editor.disabled = source.hasAttribute('disabled');
		input.disabled = editor.disabled;
		editor._applyEditable();
		editor.sync(true);

		// <label for="id"> pointed at the original field: point it at the editor.
		if (id) {
			const label = document.querySelector('label[for="' + cssEscape(id) + '"]');
			if (label) {
				if (!label.id) label.id = element.id + '-label';
				if (!element.hasAttribute('aria-labelledby') && !element.hasAttribute('aria-label')) element.setAttribute('aria-labelledby', label.id);
				label.addEventListener('click', function (e) {
					e.preventDefault();
					editor.focus();
				});
			}
		}

		element.dispatchEvent(new CustomEvent(EVENT.ready, { bubbles: true, detail: { editor: editor } }));
		return editor;
	}

	/* ------------------------------------------------------------------ *
	 * Registry and public functions
	 * ------------------------------------------------------------------ */

	function init(root) {
		const scope = root || document;
		if (config.injectStyles) injectStyles();

		const candidates = [];
		if (scope.nodeType === 1 && scope.classList.contains(CLASS.editor)) candidates.push(scope);
		Array.prototype.push.apply(candidates, scope.querySelectorAll('.' + CLASS.editor));

		const created = [];
		candidates.forEach(function (source) {
			if (instances.has(source) || !source.parentNode) return;
			if (scope !== source && !scope.contains(source)) return; // replaced by an earlier editor
			try {
				created.push(build(source));
			} catch (err) {
				console.error(LOG, 'Could not initialise editor:', source, err);
			}
		});
		return created;
	}

	function getAll() {
		return Array.from(document.querySelectorAll('.' + CLASS.editor))
			.map(function (el) { return instances.get(el); })
			.filter(Boolean);
	}

	function fromElement(el) {
		if (!el || el.nodeType !== 1) return null;
		if (instances.has(el)) return instances.get(el);
		const wrapper = el.closest('.' + CLASS.wrapper);
		if (!wrapper) return null;
		const editor = Array.from(wrapper.children).find(function (child) { return instances.has(child); });
		return editor ? instances.get(editor) : null;
	}

	// Accepts the editor element, any element of its wrapper (such as the
	// hidden input), the field id, the editor id ("edit-..."), or the field name.
	function get(target) {
		if (!target) return null;
		if (typeof target !== 'string') return fromElement(target);
		const byId = fromElement(document.getElementById(target)) || fromElement(document.getElementById('edit-' + target));
		if (byId) return byId;
		const named = Array.from(document.getElementsByName(target)).find(function (el) { return fromElement(el); });
		return named ? fromElement(named) : null;
	}

	function instanceFromNode(node) {
		const el = node && (node.nodeType === 1 ? node : node.parentElement);
		const host = el && el.closest('.' + CLASS.editor);
		return host ? instances.get(host) || null : null;
	}

	// A submit control is disabled while any enabled editor of its own form is
	// over its limit (or any editor at all, for controls outside a form). Only
	// controls this script disabled are ever re-enabled.
	function updateSubmitButtons() {
		const buttons = document.getElementsByClassName(CLASS.submit);
		if (!buttons.length) return;
		const over = getAll().filter(function (ed) { return !ed.disabled && ed.state && ed.state.overLimit; });
		Array.from(buttons).forEach(function (btn) {
			const form = btn.form || btn.closest('form');
			const block = over.some(function (ed) { return !form || ed.form === form; });
			if (block && !btn.disabled) {
				btn.disabled = true;
				btn.setAttribute('aria-disabled', 'true');
				btn.setAttribute('data-apb-disabled', '');
			} else if (!block && btn.hasAttribute('data-apb-disabled')) {
				btn.disabled = false;
				btn.removeAttribute('aria-disabled');
				btn.removeAttribute('data-apb-disabled');
			}
		});
	}

	/* ------------------------------------------------------------------ *
	 * Document-level listeners (registered once)
	 * ------------------------------------------------------------------ */

	document.addEventListener('selectionchange', function () {
		const sel = window.getSelection();
		if (!sel || !sel.rangeCount) return;
		const editor = instanceFromNode(sel.anchorNode);
		if (!editor) return;
		editor._lastRange = sel.getRangeAt(0).cloneRange();
		editor._updateToolbarState();
	});

	document.addEventListener('dragstart', function (e) {
		dragFromEditor = !!instanceFromNode(e.target);
	}, true);

	document.addEventListener('dragend', function () {
		dragFromEditor = false;
	}, true);

	// Belt and braces: make sure the submitted value is current.
	document.addEventListener('submit', function (e) {
		getAll().forEach(function (ed) {
			if (ed.form === e.target) ed.sync();
		});
	}, true);

	// form.reset() leaves hidden inputs alone; restore each editor's content.
	document.addEventListener('reset', function (e) {
		const form = e.target;
		setTimeout(function () {
			getAll().forEach(function (ed) {
				if (ed.form === form) ed.setHTML(ed._initialHTML);
			});
		}, 0);
	}, true);

	// Initialise editors added later (AJAX, templates, cloned form rows).
	let scanQueued = false;
	const observer = typeof MutationObserver === 'function' ? new MutationObserver(function (mutations) {
		if (scanQueued) return;
		for (let i = 0; i < mutations.length; i++) {
			const added = mutations[i].addedNodes;
			for (let j = 0; j < added.length; j++) {
				const node = added[j];
				if (node.nodeType === 1 && (node.classList.contains(CLASS.editor) || node.querySelector('.' + CLASS.editor))) {
					scanQueued = true;
					Promise.resolve().then(function () {
						scanQueued = false;
						init();
					});
					return;
				}
			}
		}
	}) : null;

	function boot() {
		if (config.injectStyles) injectStyles();
		if (!config.autoInit) return;
		init();
		if (observer) observer.observe(document.documentElement, { childList: true, subtree: true });
	}

	// Adds or overrides a toolbar button. Affects toolbars built afterwards.
	function defineButton(name, definition) {
		const key = String(name).toLowerCase();
		if (!/^[a-z][a-z0-9-]*$/.test(key)) throw new Error(LOG + ' Invalid button name "' + name + '".');
		config.buttons[key] = Object.assign({}, config.buttons[key], definition);
		return APBRichText;
	}

	function setSubmitDisabled(flag) {
		Array.from(document.getElementsByClassName(CLASS.submit)).forEach(function (btn) {
			btn.disabled = flag;
		});
	}

	const APBRichText = {
		version: VERSION,
		config: config,
		buttons: Object.keys(BUTTONS),
		events: Object.assign({}, EVENT),
		init: init,
		get: get,
		getAll: getAll,
		defineButton: defineButton,
		sanitize: sanitize,
		detectPasteType: detectPasteType,
		Editor: Editor
	};

	global.APBRichText = APBRichText;

	// v1 exposed these as globals. Kept so existing pages keep working;
	// new code should use APBRichText.init() and the apb-submit class.
	const legacy = {
		makeEditable: function () { return init(); },
		disableSubmit: function () { setSubmitDisabled(true); },
		enableSubmit: function () { setSubmitDisabled(false); }
	};
	Object.keys(legacy).forEach(function (name) {
		if (typeof global[name] !== 'function') global[name] = legacy[name];
	});

	if (typeof module === 'object' && module && module.exports) module.exports = APBRichText;

	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
	else boot();
})(typeof window !== 'undefined' ? window : this);
