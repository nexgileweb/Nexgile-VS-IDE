/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import assert from 'assert';
import { ensureNoDisposablesAreLeakedInTestSuite } from '../../../../base/test/common/utils.js';
import { escapeNotificationMarkup, LinuxNotificationMarkup, NotificationServiceAnswer, parseNotificationCapabilities } from '../../electron-main/linuxNotificationMarkup.js';

suite('LinuxNotificationMarkup', () => {

	ensureNoDisposablesAreLeakedInTestSuite();

	const TEXT = 'Use x < 5 && y > 3, and Array<string> and Map<K, V>.';
	const ESCAPED = 'Use x &lt; 5 &amp;&amp; y &gt; 3, and Array&lt;string&gt; and Map&lt;K, V&gt;.';

	const answered = (output: string): NotificationServiceAnswer => ({ kind: 'answered', output });

	/** A service that answers each helper as `answers` says, in turn, and counts the questions. */
	function service(...answers: NotificationServiceAnswer[]) {
		const asked: string[] = [];
		const markup = new LinuxNotificationMarkup(async file => {
			asked.push(file);
			return answers.shift() ?? { kind: 'unanswered' };
		});
		return { markup, asked };
	}

	test('escapes what a markup reader would take for a tag or an entity, and nothing else', () => {
		assert.strictEqual(escapeNotificationMarkup(TEXT), ESCAPED);
		assert.strictEqual(escapeNotificationMarkup('Click <a href=\'https://example.invalid\'>here</a>'), 'Click &lt;a href=\'https://example.invalid\'&gt;here&lt;/a&gt;');
		assert.strictEqual(escapeNotificationMarkup('&amp; is already written out'), '&amp;amp; is already written out');
		assert.strictEqual(escapeNotificationMarkup('C:\\Users\\me "quoted" \'single\' 5 * 3'), 'C:\\Users\\me "quoted" \'single\' 5 * 3');
	});

	test('reads the capabilities as gdbus and dbus-send print them', () => {
		assert.deepStrictEqual([...parseNotificationCapabilities('([\'actions\', \'body\', \'body-markup\', \'persistence\'],)\n')], ['actions', 'body', 'body-markup', 'persistence']);
		assert.deepStrictEqual([...parseNotificationCapabilities([
			'method return time=1.2 sender=:1.5 -> destination=:1.9 serial=7 reply_serial=2',
			'   array [',
			'      string "actions"',
			'      string "body"',
			'   ]',
		].join('\n'))], ['actions', 'body']);
		assert.deepStrictEqual([...parseNotificationCapabilities('([],)')], []);
	});

	test('escapes the body of a service that reads markup', async () => {
		const { markup, asked } = service(answered('([\'actions\', \'body\', \'body-markup\'],)'));
		assert.strictEqual(await markup.body(TEXT), ESCAPED);
		assert.strictEqual(await markup.body(TEXT), ESCAPED);
		assert.deepStrictEqual(asked, ['gdbus'], 'asked once');
	});

	test('passes the body unchanged to a service that shows it as written, the first toast too', async () => {
		const { markup, asked } = service(answered('([\'actions\', \'body\'],)'));
		assert.strictEqual(await markup.body(TEXT), TEXT);
		assert.strictEqual(await markup.body(TEXT), TEXT);
		assert.deepStrictEqual(asked, ['gdbus']);
	});

	test('asks with dbus-send when gdbus is not installed', async () => {
		const { markup, asked } = service({ kind: 'missing' }, answered('array [ string "actions" string "body" ]'));
		assert.strictEqual(await markup.body(TEXT), TEXT);
		assert.deepStrictEqual(asked, ['gdbus', 'dbus-send']);
	});

	test('escapes, without asking again, when neither helper is installed', async () => {
		const { markup, asked } = service({ kind: 'missing' }, { kind: 'missing' });
		assert.strictEqual(await markup.body(TEXT), ESCAPED);
		assert.strictEqual(await markup.body(TEXT), ESCAPED);
		assert.deepStrictEqual(asked, ['gdbus', 'dbus-send']);
	});

	test('escapes, and asks again with the next toast, when no service answered', async () => {
		const { markup, asked } = service({ kind: 'unanswered' }, { kind: 'unanswered' }, answered('([\'body\'],)'));
		assert.strictEqual(await markup.body(TEXT), ESCAPED);
		assert.strictEqual(await markup.body(TEXT), TEXT);
		assert.deepStrictEqual(asked, ['gdbus', 'dbus-send', 'gdbus']);
	});

	test('asks one question for toasts shown together', async () => {
		const { markup, asked } = service(answered('([\'body-markup\'],)'));
		const bodies = await Promise.all([markup.body('a < b'), markup.body('c & d'), markup.body('e > f')]);
		assert.deepStrictEqual(bodies, ['a &lt; b', 'c &amp; d', 'e &gt; f']);
		assert.deepStrictEqual(asked, ['gdbus']);
	});
});
