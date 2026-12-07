/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { ExtensionSignatureVerificationCode, InstallOperation } from './extensionManagement.js';

/**
 * Nexgile: whether a gallery extension whose signature could not be checked may still be installed.
 *
 * This product does not ship `@vscode/vsce-sign`, the module that checks an extension's signature,
 * so the check never runs for a signed gallery extension (`verificationStatus` is `undefined`).
 * With `extensions.verifySignature` on, as it is by default, the download was then refused with
 * "Signature verification was not executed." An automatic update has no one to ask: the refusal
 * went only to the log, at every start, and the extension stayed on its old version.
 *
 * An update of an extension the person already installed now goes ahead without the check. A new
 * install keeps it: the Extensions view then offers "Install Anyway (Don't Verify Signature)", so
 * the person decides. A check that ran and failed is never passed over, for an update either.
 */
export function mayInstallWithoutSignatureCheck(verificationStatus: ExtensionSignatureVerificationCode | undefined, operation: InstallOperation): boolean {
	return verificationStatus === undefined && operation === InstallOperation.Update;
}
