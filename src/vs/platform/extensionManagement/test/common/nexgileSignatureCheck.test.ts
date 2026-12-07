/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import assert from 'assert';
import { ensureNoDisposablesAreLeakedInTestSuite } from '../../../../base/test/common/utils.js';
import { ExtensionSignatureVerificationCode, InstallOperation } from '../../common/extensionManagement.js';
import { mayInstallWithoutSignatureCheck } from '../../common/nexgileSignatureCheck.js';

suite('Nexgile: an extension whose signature could not be checked', () => {

	ensureNoDisposablesAreLeakedInTestSuite();

	test('an update goes ahead, a new install or a migration keeps the check', () => {
		assert.deepStrictEqual({
			update: mayInstallWithoutSignatureCheck(undefined, InstallOperation.Update),
			install: mayInstallWithoutSignatureCheck(undefined, InstallOperation.Install),
			migrate: mayInstallWithoutSignatureCheck(undefined, InstallOperation.Migrate),
			none: mayInstallWithoutSignatureCheck(undefined, InstallOperation.None),
		}, { update: true, install: false, migrate: false, none: false });
	});

	test('a check that ran is never passed over, for an update either', () => {
		const passedOver = Object.values(ExtensionSignatureVerificationCode).filter(code => mayInstallWithoutSignatureCheck(code, InstallOperation.Update));
		assert.deepStrictEqual(passedOver, []);
	});
});
