/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import assert from 'assert';
import { CancellationToken } from '../../../../../base/common/cancellation.js';
import { ensureNoDisposablesAreLeakedInTestSuite } from '../../../../../base/test/common/utils.js';
import { INexgileDesktopNotificationHost, NEXGILE_DESKTOP_NOTIFICATION_LIMITS, NexgileDesktopNotifications, parseNexgileDesktopNotificationRequest } from '../../common/nexgileDesktopNotifications.js';

interface IShownToast {
	readonly title: string;
	readonly body?: string;
	readonly silent: boolean;
	readonly persistent: boolean;
	readonly token: CancellationToken;
	/** What the operating system then does with it. */
	settle(result: { supported: boolean; clicked: boolean }): void;
}

/** A window the test drives by hand: its toasts stay up until the test settles them or they are cancelled. */
class TestHost implements INexgileDesktopNotificationHost {
	hasFocus = false;
	supported = true;
	readonly toasts: IShownToast[] = [];
	readonly calls: string[] = [];
	readonly errors: string[] = [];
	failAttention = false;
	failFocus = false;
	failToast = false;

	showToast(options: { title: string; body?: string; silent: boolean; persistent: boolean }, token: CancellationToken): Promise<{ supported: boolean; clicked: boolean }> {
		this.calls.push('toast');
		if (this.failToast) {
			return Promise.reject(new Error('no notification service'));
		}
		if (!this.supported) {
			return Promise.resolve({ supported: false, clicked: false });
		}
		return new Promise(resolve => {
			const listener = token.onCancellationRequested(() => {
				listener.dispose();
				// As the host service does: a cancelled toast is closed, and was not clicked.
				resolve({ supported: true, clicked: false });
			});
			this.toasts.push({
				...options, token, settle: result => {
					listener.dispose();
					resolve(result);
				}
			});
		});
	}

	async requestAttention(): Promise<void> {
		this.calls.push('attention');
		if (this.failAttention) {
			throw new Error('no taskbar');
		}
	}

	async focusWindow(): Promise<void> {
		this.calls.push('focus');
		if (this.failFocus) {
			throw new Error('focus stolen');
		}
	}

	logError(message: string): void {
		this.errors.push(message);
	}
}

/** Lets the promise chain of `show` run up to the toast. */
const turn = () => new Promise<void>(resolve => setTimeout(resolve, 0));

suite('Nexgile desktop notifications', () => {
	const store = ensureNoDisposablesAreLeakedInTestSuite();

	function setup() {
		const host = new TestHost();
		const notifications = store.add(new NexgileDesktopNotifications(host));
		return { host, notifications };
	}

	suite('the request', () => {
		test('is shown as plain single-line text', () => {
			assert.deepStrictEqual(
				parseNexgileDesktopNotificationRequest({ id: 'a', title: '  Fix the\tlogin\nform ', body: 'Approve:\r\nrun `npm test`\u0007' }),
				{ id: 'a', title: 'Fix the login form', body: 'Approve: run `npm test`' });
		});

		test('needs an id and a title, and nothing else', () => {
			assert.deepStrictEqual(parseNexgileDesktopNotificationRequest({ id: 'a', title: 'T' }), { id: 'a', title: 'T' });
			assert.deepStrictEqual(parseNexgileDesktopNotificationRequest({ id: 'a', title: 'T', body: '   ' }), { id: 'a', title: 'T' });
			for (const value of [undefined, null, 'text', 42, [], {}, { id: 'a' }, { title: 'T' }, { id: '', title: 'T' }, { id: 7, title: 'T' }, { id: 'a', title: '' }, { id: 'a', title: ' \n ' }, { id: 'a', title: 9 }]) {
				assert.strictEqual(parseNexgileDesktopNotificationRequest(value), undefined, JSON.stringify(value));
			}
		});

		test('ignores a body that is not text, and anything else it carries', () => {
			assert.deepStrictEqual(
				parseNexgileDesktopNotificationRequest({ id: 'a', title: 'T', body: { html: '<b>x</b>' }, silent: false, icon: 'file:///etc/passwd' }),
				{ id: 'a', title: 'T' });
		});

		test('is cut to what a notification can hold, by characters and not by halves of them', () => {
			const { id, title, body } = NEXGILE_DESKTOP_NOTIFICATION_LIMITS;
			// One character that takes two UTF-16 code units: cut in half, it would show as a box.
			const face = String.fromCodePoint(0x1F600);
			const request = parseNexgileDesktopNotificationRequest({ id: 'a', title: face.repeat(title + 10), body: 'b'.repeat(body + 10) });
			assert.ok(request);
			assert.strictEqual(Array.from(request.title).length, title);
			assert.ok(request.title.endsWith(face + '…'));
			assert.strictEqual(request.body?.length, body);
			assert.ok(request.body?.endsWith('b…'));
			assert.strictEqual(parseNexgileDesktopNotificationRequest({ id: 'x'.repeat(id + 1), title: 'T' }), undefined);
			assert.ok(parseNexgileDesktopNotificationRequest({ id: 'x'.repeat(id), title: 'T' }));
		});
	});

	suite('showing', () => {
		test('shows a silent toast and flashes the window that does not have the keyboard', async () => {
			const { host, notifications } = setup();
			const shown = notifications.show({ id: 'a', title: 'Fix the login form', body: 'Question: which database?' });
			await turn();
			assert.deepStrictEqual(host.calls, ['attention', 'toast']);
			assert.strictEqual(host.toasts.length, 1);
			const { title, body, silent, persistent } = host.toasts[0];
			assert.deepStrictEqual({ title, body, silent, persistent }, {
				title: 'Fix the login form',
				body: 'Question: which database?',
				// The agent plays its own sounds, under their own setting.
				silent: true,
				// Not cleared when the window gains focus: the extension clears it when it no longer applies.
				persistent: true,
			});
			assert.strictEqual(notifications.activeCount, 1);
			host.toasts[0].settle({ supported: true, clicked: false });
			assert.deepStrictEqual(await shown, { supported: true, clicked: false });
			assert.strictEqual(notifications.activeCount, 0);
		});

		test('does not flash a window that has the keyboard', async () => {
			const { host, notifications } = setup();
			host.hasFocus = true;
			const shown = notifications.show({ id: 'a', title: 'T' });
			await turn();
			assert.deepStrictEqual(host.calls, ['toast']);
			host.toasts[0].settle({ supported: true, clicked: false });
			await shown;
		});

		test('brings the window forward on a click, and only then', async () => {
			const { host, notifications } = setup();
			const shown = notifications.show({ id: 'a', title: 'T' });
			await turn();
			assert.ok(!host.calls.includes('focus'));
			host.toasts[0].settle({ supported: true, clicked: true });
			assert.deepStrictEqual(await shown, { supported: true, clicked: true });
			assert.deepStrictEqual(host.calls, ['attention', 'toast', 'focus']);
		});

		test('still reports the click when the window cannot be brought forward', async () => {
			const { host, notifications } = setup();
			host.failFocus = true;
			const shown = notifications.show({ id: 'a', title: 'T' });
			await turn();
			host.toasts[0].settle({ supported: true, clicked: true });
			assert.deepStrictEqual(await shown, { supported: true, clicked: true });
			assert.deepStrictEqual(host.errors, ['could not focus the window: focus stolen']);
		});

		test('shows the toast even when the window cannot be flashed', async () => {
			const { host, notifications } = setup();
			host.failAttention = true;
			const shown = notifications.show({ id: 'a', title: 'T' });
			await turn();
			assert.strictEqual(host.toasts.length, 1);
			assert.deepStrictEqual(host.errors, ['could not request attention: no taskbar']);
			host.toasts[0].settle({ supported: true, clicked: false });
			await shown;
		});

		test('says so where no system notification can be shown, so that the extension uses its own helper', async () => {
			const { host, notifications } = setup();
			host.supported = false;
			assert.deepStrictEqual(await notifications.show({ id: 'a', title: 'T' }), { supported: false, clicked: false });
			assert.strictEqual(notifications.activeCount, 0);

			host.supported = true;
			host.failToast = true;
			assert.deepStrictEqual(await notifications.show({ id: 'b', title: 'T' }), { supported: false, clicked: false });
			assert.deepStrictEqual(host.errors, ['could not show the notification: no notification service']);
			assert.strictEqual(notifications.activeCount, 0);
		});

		test('shows nothing for what is not a request', async () => {
			const { host, notifications } = setup();
			assert.deepStrictEqual(await notifications.show({ title: 'no id' }), { supported: false, clicked: false });
			assert.deepStrictEqual(await notifications.show(undefined), { supported: false, clicked: false });
			assert.deepStrictEqual(host.calls, []);
		});
	});

	suite('clearing', () => {
		test('takes the notification away, and its show resolves as not clicked', async () => {
			const { host, notifications } = setup();
			const shown = notifications.show({ id: 'a', title: 'T' });
			await turn();
			notifications.clear('a');
			assert.strictEqual(host.toasts[0].token.isCancellationRequested, true);
			assert.deepStrictEqual(await shown, { supported: true, clicked: false });
			assert.strictEqual(notifications.activeCount, 0);
			assert.ok(!host.calls.includes('focus'));
		});

		test('leaves the others, and does nothing for an id it does not know or that is not one', async () => {
			const { host, notifications } = setup();
			const first = notifications.show({ id: 'a', title: 'A' });
			const second = notifications.show({ id: 'b', title: 'B' });
			await turn();
			notifications.clear('zzz');
			notifications.clear(undefined);
			notifications.clear({ id: 'a' });
			assert.strictEqual(notifications.activeCount, 2);
			notifications.clear('b');
			assert.strictEqual(host.toasts[0].token.isCancellationRequested, false);
			assert.strictEqual(host.toasts[1].token.isCancellationRequested, true);
			await second;
			host.toasts[0].settle({ supported: true, clicked: false });
			await first;
		});

		test('shows no toast for a notification cleared while the window was being flashed', async () => {
			const { host, notifications } = setup();
			const shown = notifications.show({ id: 'a', title: 'T' });
			notifications.clear('a');
			assert.deepStrictEqual(await shown, { supported: true, clicked: false });
			assert.deepStrictEqual(host.calls, ['attention']);
		});

		test('a notification with the same id replaces the one before it', async () => {
			const { host, notifications } = setup();
			const first = notifications.show({ id: 'a', title: 'First' });
			await turn();
			const second = notifications.show({ id: 'a', title: 'Second' });
			await turn();
			assert.strictEqual(host.toasts[0].token.isCancellationRequested, true);
			assert.deepStrictEqual(await first, { supported: true, clicked: false });
			assert.strictEqual(notifications.activeCount, 1);
			assert.strictEqual(host.toasts[1].title, 'Second');
			// The first one ending must not forget the second.
			notifications.clear('a');
			assert.strictEqual(host.toasts[1].token.isCancellationRequested, true);
			await second;
		});

		test('no more than the limit wait at once: the oldest is cleared for one more', async () => {
			const { host, notifications } = setup();
			const { active } = NEXGILE_DESKTOP_NOTIFICATION_LIMITS;
			const shown: Promise<unknown>[] = [];
			for (let index = 0; index < active + 3; index++) {
				shown.push(notifications.show({ id: `n${index}`, title: `N${index}` }));
				await turn();
			}
			assert.strictEqual(notifications.activeCount, active);
			assert.deepStrictEqual(host.toasts.slice(0, 4).map(toast => toast.token.isCancellationRequested), [true, true, true, false]);
			notifications.dispose();
			await Promise.all(shown);
		});

		test('every notification goes with the window', async () => {
			const { host, notifications } = setup();
			const first = notifications.show({ id: 'a', title: 'A' });
			const second = notifications.show({ id: 'b', title: 'B' });
			await turn();
			notifications.dispose();
			assert.deepStrictEqual(host.toasts.map(toast => toast.token.isCancellationRequested), [true, true]);
			assert.deepStrictEqual(await Promise.all([first, second]), [{ supported: true, clicked: false }, { supported: true, clicked: false }]);
			assert.strictEqual(notifications.activeCount, 0);
		});
	});
});
