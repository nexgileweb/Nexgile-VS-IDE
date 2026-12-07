/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import assert from 'assert';
import * as fs from 'fs';
import { join } from '../../../../../base/common/path.js';
import { FileAccess } from '../../../../../base/common/network.js';
import { ensureNoDisposablesAreLeakedInTestSuite } from '../../../../../base/test/common/utils.js';

/**
 * The properties that make an element the containing block of its `position: fixed` descendants, each with the value
 * that does not. A fixed element inside such an element is positioned against it instead of the window, and is cut off
 * at its edge when the element also clips its overflow.
 */
const fixedContainingBlockProperties = new Map([
	['backdrop-filter', 'none'],
	['-webkit-backdrop-filter', 'none'],
	['filter', 'none'],
	['transform', 'none'],
	['translate', 'none'],
	['rotate', 'none'],
	['scale', 'none'],
	['perspective', 'none'],
	['contain', 'none'],
	['content-visibility', 'visible'],
	['will-change', 'auto'],
]);

/**
 * Splits `text` at every `separator` that is outside of strings, parentheses and brackets.
 */
function splitOutsideGroups(text: string, separator: string): string[] {
	const parts: string[] = [];
	let depth = 0;
	let quote: string | undefined;
	let start = 0;
	for (let i = 0; i < text.length; i++) {
		const char = text[i];
		if (quote) {
			if (char === '\\') {
				i++;
			} else if (char === quote) {
				quote = undefined;
			}
		} else if (char === '"' || char === '\'') {
			quote = char;
		} else if (char === '(' || char === '[') {
			depth++;
		} else if (char === ')' || char === ']') {
			depth--;
		} else if (char === separator && depth === 0) {
			parts.push(text.substring(start, i));
			start = i + 1;
		}
	}
	parts.push(text.substring(start));
	return parts;
}

/**
 * Returns the index of the `}` that closes the block opened at `open`.
 */
function findBlockEnd(text: string, open: number): number {
	let depth = 0;
	let quote: string | undefined;
	for (let i = open; i < text.length; i++) {
		const char = text[i];
		if (quote) {
			if (char === '\\') {
				i++;
			} else if (char === quote) {
				quote = undefined;
			}
		} else if (char === '"' || char === '\'') {
			quote = char;
		} else if (char === '{') {
			depth++;
		} else if (char === '}' && --depth === 0) {
			return i;
		}
	}
	return text.length;
}

/**
 * Lists, in source order, every `selector { property }` of a stylesheet that makes the selected element the containing
 * block of its fixed descendants. Rules inside at-rules and nested rules carry the outer prelude in front.
 */
function fixedContainingBlocks(css: string): string[] {
	const found: string[] = [];

	const readBlock = (block: string, context: readonly string[]) => {
		let statement = '';
		for (let i = 0; i < block.length; i++) {
			const char = block[i];
			if (char === '"' || char === '\'' || char === '(') {
				// A string or a url(...) can hold `;`, `{` and `}`: take it whole.
				const close = char === '(' ? ')' : char;
				let end = i + 1;
				while (end < block.length && block[end] !== close) {
					end += block[end] === '\\' ? 2 : 1;
				}
				statement += block.substring(i, end + 1);
				i = end;
			} else if (char === '{') {
				const end = findBlockEnd(block, i);
				const prelude = statement.replace(/\s+/g, ' ').trim();
				const preludes = prelude.startsWith('@') ? [prelude] : splitOutsideGroups(prelude, ',').map(selector => selector.trim());
				for (const selector of preludes) {
					readBlock(block.substring(i + 1, end), [...context, selector]);
				}
				statement = '';
				i = end;
			} else if (char === ';') {
				readDeclaration(statement, context);
				statement = '';
			} else {
				statement += char;
			}
		}
		readDeclaration(statement, context);
	};

	const readDeclaration = (declaration: string, context: readonly string[]) => {
		const colon = declaration.indexOf(':');
		if (colon === -1 || context.length === 0) {
			return;
		}
		const property = declaration.substring(0, colon).trim().toLowerCase();
		const value = declaration.substring(colon + 1).replace(/!\s*important/i, '').trim().toLowerCase();
		const harmless = fixedContainingBlockProperties.get(property);
		if (harmless !== undefined && value !== harmless) {
			found.push(`${context.join(' ')} { ${property} }`);
		}
	};

	readBlock(css.replace(/\/\*[\s\S]*?\*\//g, ''), []);
	return found;
}

suite('Nexgile theme stylesheet', () => {
	ensureNoDisposablesAreLeakedInTestSuite();

	test('finds the properties that trap fixed elements, wherever a stylesheet puts them', () => {
		assert.deepStrictEqual(fixedContainingBlocks(`
			/* .comment { transform: scale(2); } */
			.a, .b:is(.c, .d) > .e { color: red; backdrop-filter: blur(4px) !important; }
			.f { transition: transform 0.1s ease; transform: none; filter: none !important; will-change: auto }
			.g::after { content: "}{;"; background: url(data:image/png;base64,AAAA); contain: paint }
			@media (min-width: 100px) { .h { will-change: transform; .i & { perspective: 10px; } } }
			@keyframes pop { from { transform: scale(0.9); } to { transform: none; } }
		`), [
			'.a { backdrop-filter }',
			'.b:is(.c, .d) > .e { backdrop-filter }',
			'.g::after { contain }',
			'@media (min-width: 100px) .h { will-change }',
			'@media (min-width: 100px) .h .i & { perspective }',
			'@keyframes pop from { transform }',
		]);
	});

	// The workbench places menus, submenus and dropdowns as `position: fixed` elements inside the part, toolbar or menu
	// that opened them, and the `overflow` of an element with one of these properties clips them. This is every place
	// where the theme still has one: none of them is an element that other UI opens inside of and that clips. A blur,
	// transform or filter on a part, a tab or header bar, the terminal, an editor or a menu cuts off the menus opened
	// from it, so do not add one of those here.
	test('glass effects are only on elements that no menu is cut off by', () => {
		const extension = FileAccess.asFileUri('vs/../../extensions/nexgile-theme').fsPath;
		const manifest: { contributes: { css: { path: string }[] } } = JSON.parse(fs.readFileSync(join(extension, 'package.json'), 'utf8'));
		const actual = manifest.contributes.css.flatMap(({ path }) => fixedContainingBlocks(fs.readFileSync(join(extension, path), 'utf8')));

		assert.deepStrictEqual(actual, [
			// Leaf controls: nothing opens inside the command center pill or an activity bar icon.
			'.monaco-workbench .part.titlebar .command-center .action-item.command-center-center { backdrop-filter }',
			'.monaco-workbench .part.titlebar .command-center .action-item.command-center-center:hover { transform }',
			'.monaco-workbench .activitybar .action-item:hover .action-label.codicon { filter }',
			// The quick input floats over the workbench, and its toolbars open their menus as popovers.
			'.quick-input-widget { backdrop-filter }',
			// Leaf controls: the menu of a button with a dropdown opens outside of the button.
			'.monaco-workbench .monaco-button.default:hover { transform }',
			'.monaco-workbench .monaco-button.default:active { transform }',
			'.monaco-workbench .monaco-button.secondary { backdrop-filter }',
			'.monaco-workbench .monaco-button.secondary:hover { transform }',
			// Floating widgets of the editor: nothing opens inside them.
			'.monaco-workbench .editor-widget.suggest-widget { backdrop-filter }',
			'.monaco-workbench .monaco-hover { backdrop-filter }',
			'.monaco-workbench .find-widget { backdrop-filter }',
			'.monaco-workbench .parameter-hints-widget { backdrop-filter }',
			'.monaco-workbench .sticky-widget { backdrop-filter }',
			// Leaf controls: the menu of a toolbar dropdown is a sibling of its label, and a welcome page tile has none.
			'.monaco-workbench .monaco-action-bar .action-item .action-label:hover { transform }',
			'.gettingStartedContainer .getting-started-category { backdrop-filter }',
			'.gettingStartedContainer .getting-started-category:hover { transform }',
			// Dialogs float over the workbench, which already gives them a transform of its own.
			'.monaco-workbench .dialog-shadow { backdrop-filter }',
			'.monaco-workbench .monaco-dialog-box { backdrop-filter }',
			// The floating debug toolbar opens the Stop dropdown inside itself, and does not clip it.
			'.monaco-workbench .debug-toolbar { backdrop-filter }',
			// Leaf control.
			'.monaco-workbench .keybinding .monaco-keybinding-key { backdrop-filter }',
		], 'A menu, submenu or dropdown that opens inside an element with one of these properties can be cut off at that element\'s edge. See the glass rule at the top of nexgile-glass.css.');
	});
});
