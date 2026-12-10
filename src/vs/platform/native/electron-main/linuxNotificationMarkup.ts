/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { execFile } from 'child_process';

/**
 * A toast's body is plain text, but a Linux notification service that reports `body-markup`
 * (GNOME Shell, KDE Plasma, Xfce, Cinnamon, MATE, dunst, mako) reads it as markup: `<` opens a tag
 * and `&` an entity. Electron hands the body over as it is, so `Array<string>` lost `<string>`,
 * `x < 5 && y > 3` could not be parsed (the service showed the body without its formatting, or
 * nothing of it), and an extension's `<a href>` became a link in a notification shown under this
 * application's name (Nexgile-CodingAgent#1260, DN-TEXT-007 and DN-IDE-008 in the IDE). Such a
 * service is given the body escaped; one that shows the body as written is given it unchanged.
 */
export function escapeNotificationMarkup(text: string): string {
	return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** The capabilities `GetCapabilities` answered, as `gdbus` prints them (`(['actions', 'body-markup'],)`) or `dbus-send` does (`string "actions"`). */
export function parseNotificationCapabilities(output: string): ReadonlySet<string> {
	return new Set(Array.from(output.matchAll(/['"]([a-z][a-z0-9-]*)['"]/g), match => match[1]));
}

/** What one helper said: what it printed, that it is not installed, or that it ran and nobody answered. */
export type NotificationServiceAnswer = { readonly kind: 'answered'; readonly output: string } | { readonly kind: 'missing' } | { readonly kind: 'unanswered' };

const ADDRESS = ['--session', '--dest', 'org.freedesktop.Notifications', '--object-path', '/org/freedesktop/Notifications', '--method', 'org.freedesktop.Notifications.GetCapabilities'];

/** The two helpers a Linux desktop has to ask the session bus with, in the order they are tried. */
export const NOTIFICATION_CAPABILITY_PROBES: ReadonlyArray<readonly [string, readonly string[]]> = [
	['gdbus', ['call', ...ADDRESS]],
	['dbus-send', ['--session', '--print-reply', '--dest=org.freedesktop.Notifications', '/org/freedesktop/Notifications', 'org.freedesktop.Notifications.GetCapabilities']],
];

const PROBE_TIMEOUT_MS = 3000;

function askNotificationService(file: string, args: readonly string[]): Promise<NotificationServiceAnswer> {
	return new Promise(resolve => {
		try {
			execFile(file, [...args], { timeout: PROBE_TIMEOUT_MS, windowsHide: true }, (error, stdout) => {
				if (!error) {
					resolve({ kind: 'answered', output: String(stdout) });
				} else if (typeof (error as NodeJS.ErrnoException).code === 'string') {
					resolve({ kind: 'missing' }); // ENOENT, EACCES: the helper cannot be run here
				} else {
					resolve({ kind: 'unanswered' }); // no session bus, no service on it, or no answer in time
				}
			});
		} catch {
			resolve({ kind: 'missing' });
		}
	});
}

/**
 * Whether the desktop's notification service reads a body as markup, asked of the service the
 * first time a toast has a body, and remembered. When no helper can ask, the body is escaped, as
 * every common service reads markup. A question nobody answered (the service was not running yet)
 * is asked again with the next toast.
 */
export class LinuxNotificationMarkup {

	private readsMarkup: boolean | undefined;
	private asking: Promise<void> | undefined;

	constructor(
		private readonly ask: (file: string, args: readonly string[]) => Promise<NotificationServiceAnswer> = askNotificationService
	) { }

	/** The body to hand to the service, so that it shows `body` as written. */
	async body(body: string): Promise<string> {
		if (this.readsMarkup === undefined) {
			await this.probe();
		}

		return this.readsMarkup === false ? body : escapeNotificationMarkup(body);
	}

	private probe(): Promise<void> {
		this.asking ??= (async () => {
			let missing = 0;
			for (const [file, args] of NOTIFICATION_CAPABILITY_PROBES) {
				const answer = await this.ask(file, args);
				if (answer.kind === 'answered') {
					this.readsMarkup = parseNotificationCapabilities(answer.output).has('body-markup');
					return;
				}
				if (answer.kind === 'missing') {
					missing++;
				}
			}
			if (missing === NOTIFICATION_CAPABILITY_PROBES.length) {
				this.readsMarkup = true; // nothing here can ask, now or later: keep the assumption
			}
		})().finally(() => {
			this.asking = undefined;
		});

		return this.asking;
	}
}
