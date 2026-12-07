/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import assert from 'assert';
import { ensureNoDisposablesAreLeakedInTestSuite } from '../../../../../base/test/common/utils.js';
import { IConfigurationService } from '../../../../../platform/configuration/common/configuration.js';
import { TestConfigurationService } from '../../../../../platform/configuration/test/common/testConfigurationService.js';
import { ContextKeyService } from '../../../../../platform/contextkey/browser/contextKeyService.js';
import { IContextKeyService } from '../../../../../platform/contextkey/common/contextkey.js';
import { TestInstantiationService } from '../../../../../platform/instantiation/test/common/instantiationServiceMock.js';
import { ILogService, NullLogService } from '../../../../../platform/log/common/log.js';
import { IProductService } from '../../../../../platform/product/common/productService.js';
import { IStorageService } from '../../../../../platform/storage/common/storage.js';
import { ITelemetryService } from '../../../../../platform/telemetry/common/telemetry.js';
import { NullTelemetryService } from '../../../../../platform/telemetry/common/telemetryUtils.js';
import { TestStorageService } from '../../../../test/common/workbenchTestServices.js';
import { IWorkbenchEnvironmentService } from '../../../environment/common/environmentService.js';
import { ChatEntitlementContextKeys, ChatEntitlementService } from '../../common/chatEntitlementService.js';

// Nexgile: this product configures no default chat agent, so the service sets `chatSetupHidden` itself.
suite('ChatEntitlementService without a default chat agent', () => {

	const disposables = ensureNoDisposablesAreLeakedInTestSuite();

	function createService(): { service: ChatEntitlementService; contextKeyService: ContextKeyService } {
		const instantiationService = disposables.add(new TestInstantiationService());
		const configurationService = new TestConfigurationService();
		const contextKeyService = disposables.add(new ContextKeyService(configurationService));
		instantiationService.stub(IContextKeyService, contextKeyService);
		instantiationService.stub(IConfigurationService, configurationService);
		instantiationService.stub(IProductService, { defaultChatAgent: undefined });
		instantiationService.stub(IWorkbenchEnvironmentService, {});
		instantiationService.stub(ITelemetryService, NullTelemetryService);
		instantiationService.stub(ILogService, new NullLogService());
		instantiationService.stub(IStorageService, disposables.add(new TestStorageService()));
		const service = disposables.add(instantiationService.createInstance(ChatEntitlementService));
		return { service, contextKeyService };
	}

	test('chat is hidden from the start', () => {
		const { service } = createService();

		assert.strictEqual(service.sentiment.hidden, true);
	});

	test('the account policy gate applying its state never shows chat, not even for an instant', () => {
		const { service, contextKeyService } = createService();
		const hiddenOnEachChange: Array<boolean | undefined> = [];
		disposables.add(contextKeyService.onDidChangeContext(e => {
			if (e.affectsSome(new Set([ChatEntitlementContextKeys.Setup.hidden.key]))) {
				hiddenOnEachChange.push(service.sentiment.hidden);
			}
		}));

		// What the gate does at each start: block, then lift the block, then apply again.
		service.setForceHidden(true);
		service.setForceHidden(false);
		service.setForceHidden(true);

		// Binding the key on every call reset it to its default (`false`) before setting it,
		// so each call showed chat for an instant: the Agent Sessions log channel was
		// registered and removed again, and its second log file clashed with the first.
		assert.deepStrictEqual(hiddenOnEachChange, []);
		assert.strictEqual(service.sentiment.hidden, true);
	});
});
