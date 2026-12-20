/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import * as vscode from 'vscode';

/*
 * Nxgyle: Markdown previews open in the bundled Nxgyle Code extension's preview.
 *
 * Nxgyle Code has its own Markdown preview ("Nxgyle Code: Open Preview"), where any part of
 * the document can be selected and commented on, and the comment is carried out. One product
 * should have one preview, so every way into this extension's preview hands a Markdown file on
 * disk to that one: the editor title button, the Explorer and editor tab context menus, the
 * Toggle Preview and Open Preview to the Side keybindings, and the Markdown: Open Preview
 * commands.
 *
 * What Nxgyle Code's preview does not open stays here: an untitled or virtual document, a
 * Markdown file with another extension (.mkd, .mdown, ...), and every file while the Nxgyle
 * Code extension is disabled or missing (Restricted Mode disables it, for example) or has no
 * licence key yet, since its commands only ask for the key until one is entered. If the
 * hand-off itself fails, this extension's preview opens as it always did.
 *
 * Both extensions put a preview button in the editor title bar. package.json hides this
 * extension's two buttons wherever Nxgyle Code's button is shown and its preview takes the
 * file, using the context key set here and Nxgyle Code's own `nxgyle-code.licensed`; the
 * conditions there mirror `isNxgylePreviewable` and `isNxgylePreviewUsable` below.
 */

const nxgyleExtensionId = 'nxgyle.nxgyle-code';
const nxgylePreviewCommand = 'nxgyle-code.openMarkdownPreview';
const nxgyleLicensedContextKey = 'nxgyle-code.licensed';
const nxgylePreviewAvailableContextKey = 'markdown.nxgylePreviewAvailable';

/**
 * Whether Nxgyle Code's preview opens `resource`: a `.md` or `.markdown` file on disk, the same
 * test its own command applies.
 */
function isNxgylePreviewable(resource: vscode.Uri): boolean {
	return resource.scheme === 'file' && /\.(md|markdown)$/i.test(resource.path);
}

/** Whether Nxgyle Code is installed, enabled and licensed, so its preview command runs. */
async function isNxgylePreviewUsable(): Promise<boolean> {
	const extension = vscode.extensions.getExtension(nxgyleExtensionId);
	if (!extension) {
		return false;
	}

	try {
		if (!extension.isActive) {
			await extension.activate();
		}
		// The workbench reads the context key for us (see `_nxgyle.getContextKeyValue`).
		return await vscode.commands.executeCommand<unknown>('_nxgyle.getContextKeyValue', nxgyleLicensedContextKey) === true;
	} catch {
		return false;
	}
}

/**
 * Opens `resource` in Nxgyle Code's preview.
 *
 * @returns `false`, having opened nothing, when that preview does not take `resource` or could
 * not be opened, so the caller opens its own preview instead.
 */
export async function openInNxgylePreview(resource: vscode.Uri | undefined): Promise<boolean> {
	if (!resource || !isNxgylePreviewable(resource) || !await isNxgylePreviewUsable()) {
		return false;
	}

	try {
		await vscode.commands.executeCommand(nxgylePreviewCommand, resource);
		return true;
	} catch {
		return false;
	}
}

/**
 * Keeps the `markdown.nxgylePreviewAvailable` context key in step with whether the Nxgyle Code
 * extension is installed and enabled.
 */
export function registerNxgylePreviewContext(): vscode.Disposable {
	const update = () => {
		vscode.commands.executeCommand('setContext', nxgylePreviewAvailableContextKey, !!vscode.extensions.getExtension(nxgyleExtensionId));
	};
	update();
	return vscode.extensions.onDidChange(update);
}
