/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { mainWindow } from '../../../../base/browser/window.js';
import { Disposable } from '../../../../base/common/lifecycle.js';
import { CommandsRegistry } from '../../../../platform/commands/common/commands.js';
import { ILogService } from '../../../../platform/log/common/log.js';
import { FocusMode } from '../../../../platform/native/common/native.js';
import { IWorkbenchContribution, registerWorkbenchContribution2, WorkbenchPhase } from '../../../common/contributions.js';
import { IHostService } from '../../../services/host/browser/host.js';
import { NexgileDesktopNotifications, NEXGILE_CLEAR_DESKTOP_NOTIFICATION_COMMAND, NEXGILE_SHOW_DESKTOP_NOTIFICATION_COMMAND } from '../common/nexgileDesktopNotifications.js';

/**
 * The workbench side of the Nexgile Code agent's desktop notifications
 * (Nexgile-CodingAgent#1260): the two commands its extension calls, on the host service's own
 * toasts. Those are the operating system's notifications under this application's name and icon,
 * so its notification permission and Do Not Disturb / Focus apply with nothing more to do here;
 * in a browser they are the browser's notifications.
 *
 * They are shown as persistent toasts: the host service clears every other toast when a window
 * gains focus, which would take the alerts of all other conversations with the one that was
 * clicked. The extension clears each alert itself, once its conversation is answered or seen,
 * and the main process clears what is left when the window reloads or closes.
 *
 * Registered before extensions start (`BlockStartup`), so that the extension finds the commands
 * whenever it first looks.
 */
class NexgileDesktopNotificationsContribution extends Disposable implements IWorkbenchContribution {

	static readonly ID = 'workbench.contrib.nexgileDesktopNotifications';

	constructor(
		@IHostService hostService: IHostService,
		@ILogService logService: ILogService,
	) {
		super();

		const notifications = this._register(new NexgileDesktopNotifications({
			get hasFocus() { return hostService.hasFocus; },
			showToast: (options, token) => hostService.showToast(options, token),
			requestAttention: () => hostService.focus(mainWindow, { mode: FocusMode.Notify }),
			focusWindow: () => hostService.focus(mainWindow, { mode: FocusMode.Force }),
			logError: message => logService.error(`[Nexgile desktop notifications] ${message}`),
		}));

		this._register(CommandsRegistry.registerCommand(NEXGILE_SHOW_DESKTOP_NOTIFICATION_COMMAND, (_accessor, request: unknown) => notifications.show(request)));
		this._register(CommandsRegistry.registerCommand(NEXGILE_CLEAR_DESKTOP_NOTIFICATION_COMMAND, (_accessor, id: unknown) => notifications.clear(id)));
	}
}

registerWorkbenchContribution2(NexgileDesktopNotificationsContribution.ID, NexgileDesktopNotificationsContribution, WorkbenchPhase.BlockStartup);
