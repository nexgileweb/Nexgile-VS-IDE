/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { CancellationToken, CancellationTokenSource } from '../../../../base/common/cancellation.js';
import { Disposable } from '../../../../base/common/lifecycle.js';

/**
 * Desktop notifications for the bundled Nexgile Code agent (Nexgile-CodingAgent#1260).
 *
 * The agent's extension host cannot always reach the person's desktop: in a remote window (SSH,
 * WSL, a container, a tunnel) it runs on another machine, and locally it would have to ship helper
 * programs of its own. The workbench always runs where the person sits, so the agent asks it to
 * show the notification, through these two commands. They are internal (`_` prefix): the
 * extension looks for them at run time and falls back to its own helpers in an editor without them.
 */
export const NEXGILE_SHOW_DESKTOP_NOTIFICATION_COMMAND = '_nexgile.desktopNotification.show';
export const NEXGILE_CLEAR_DESKTOP_NOTIFICATION_COMMAND = '_nexgile.desktopNotification.clear';

/** What the extension sends. Everything is checked again here: any extension can call a command. */
export interface INexgileDesktopNotificationRequest {
	/** Names the notification, for {@link NEXGILE_CLEAR_DESKTOP_NOTIFICATION_COMMAND}. One with the same id replaces it. */
	readonly id: string;
	readonly title: string;
	readonly body?: string;
}

/** Resolves once the notification is clicked, closed or cleared. */
export interface INexgileDesktopNotificationResult {
	/** False when no notification could be shown at all; the extension then uses its own helpers. */
	readonly supported: boolean;
	/** The person clicked it. The window has been brought to the front by then. */
	readonly clicked: boolean;
}

/** The part of the workbench the notifications need, so that the logic runs without a window. */
export interface INexgileDesktopNotificationHost {
	/** This window has the keyboard. */
	readonly hasFocus: boolean;
	showToast(options: { readonly title: string; readonly body?: string; readonly silent: boolean; readonly persistent: boolean }, token: CancellationToken): Promise<{ readonly supported: boolean; readonly clicked: boolean }>;
	/** Says, without taking the keyboard, that the window has news: the taskbar button flashes, the dock icon bounces. */
	requestAttention(): Promise<void>;
	/** Brings the window to the front, also when another application has the keyboard. */
	focusWindow(): Promise<void>;
	logError(message: string): void;
}

export const NEXGILE_DESKTOP_NOTIFICATION_LIMITS = {
	/** Notifications that wait for a click at once. The oldest is cleared for one more. */
	active: 32,
	id: 128,
	title: 120,
	body: 400,
} as const;

function truncate(text: string, max: number): string {
	const characters = Array.from(text);
	return characters.length > max ? characters.slice(0, max - 1).join('') + '…' : text;
}

/** One line of plain text: an operating system's notification takes no control characters. */
function plain(value: unknown, max: number): string | undefined {
	if (typeof value !== 'string') {
		return undefined;
	}
	// eslint-disable-next-line no-control-regex
	return truncate(value.replace(/[\x00-\x1f\x7f]+/g, ' ').replace(/\s+/g, ' ').trim(), max);
}

/** The request as it is shown, or undefined for one that is not a request: no id, no title. */
export function parseNexgileDesktopNotificationRequest(value: unknown): INexgileDesktopNotificationRequest | undefined {
	if (!value || typeof value !== 'object') {
		return undefined;
	}
	const { id, title, body } = value as Record<string, unknown>;
	if (typeof id !== 'string' || id.length === 0 || id.length > NEXGILE_DESKTOP_NOTIFICATION_LIMITS.id) {
		return undefined;
	}
	const shownTitle = plain(title, NEXGILE_DESKTOP_NOTIFICATION_LIMITS.title);
	if (!shownTitle) {
		return undefined;
	}
	const shownBody = plain(body, NEXGILE_DESKTOP_NOTIFICATION_LIMITS.body);
	return { id, title: shownTitle, ...(shownBody ? { body: shownBody } : {}) };
}

/**
 * Shows the agent's notifications and keeps the ones that still wait for a click, so that each
 * can be cleared when its conversation no longer needs the person.
 */
export class NexgileDesktopNotifications extends Disposable {

	/** In the order shown: a `Map` keeps it, and the first is the oldest. */
	private readonly active = new Map<string, CancellationTokenSource>();

	constructor(private readonly host: INexgileDesktopNotificationHost) {
		super();
	}

	get activeCount(): number {
		return this.active.size;
	}

	async show(value: unknown): Promise<INexgileDesktopNotificationResult> {
		const request = parseNexgileDesktopNotificationRequest(value);
		if (!request) {
			return { supported: false, clicked: false };
		}

		// The same id again replaces what it showed; and no more than the limit wait at once.
		this.clear(request.id);
		while (this.active.size >= NEXGILE_DESKTOP_NOTIFICATION_LIMITS.active) {
			const oldest = this.active.keys().next();
			if (oldest.done) {
				break;
			}
			this.clear(oldest.value);
		}

		const source = new CancellationTokenSource();
		this.active.set(request.id, source);
		try {
			if (!this.host.hasFocus) {
				// Never fails the notification: the flash is an extra.
				await this.host.requestAttention().catch(error => this.host.logError(`could not request attention: ${toMessage(error)}`));
			}
			if (source.token.isCancellationRequested) {
				return { supported: true, clicked: false };
			}
			const result = await this.host.showToast({
				title: request.title,
				body: request.body,
				// The agent has its own sounds, with their own setting.
				silent: true,
				// It waits on the person until its conversation is answered or seen, and the
				// extension clears it then: a window gaining focus must not take the alerts of
				// other conversations with it, or only the first one clicked could be opened.
				persistent: true,
			}, source.token);
			if (!result.supported) {
				return { supported: false, clicked: false };
			}
			if (!result.clicked) {
				return { supported: true, clicked: false };
			}
			try {
				await this.host.focusWindow();
			} catch (error) {
				// The click still opens the conversation, in a window the person may have to find.
				this.host.logError(`could not focus the window: ${toMessage(error)}`);
			}
			return { supported: true, clicked: true };
		} catch (error) {
			this.host.logError(`could not show the notification: ${toMessage(error)}`);
			return { supported: false, clicked: false };
		} finally {
			if (this.active.get(request.id) === source) {
				this.active.delete(request.id);
			}
			source.dispose();
		}
	}

	/** Takes the notification away, if it still waits. Its `show` resolves as not clicked. */
	clear(id: unknown): void {
		if (typeof id !== 'string') {
			return;
		}
		const source = this.active.get(id);
		if (source) {
			this.active.delete(id);
			source.cancel();
		}
	}

	override dispose(): void {
		for (const source of [...this.active.values()]) {
			source.cancel();
		}
		this.active.clear();
		super.dispose();
	}
}

function toMessage(error: unknown): string {
	return error instanceof Error ? error.message : String(error);
}
