/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/

import { IUpdateInfoFeature } from './updateInfoParser.js';

/*
 * Nxgyle: the release notes Nxgyle Code shows, written for it and shipped inside it.
 *
 * Upstream downloads its release notes from code.visualstudio.com (`v1_141.md` for the release
 * notes editor, `v1_141_update.md` for the post-update tooltip), so after an update this fork
 * opened Visual Studio Code's notes. Nxgyle Code's are kept here instead, one entry per VS Code
 * base (the `major.minor` of the product version), and open without a network connection.
 *
 * A release on a new VS Code base needs a new entry; without one, Help > Show Release Notes and
 * the page shown after an update fall back to opening `releaseNotesUrl` in the browser. A patch
 * release on the same base updates its base's entry.
 */

interface INxgyleRelease {
	/** The page heading. */
	readonly title: string;
	/** Markdown between the heading and the release highlights. */
	readonly intro: string;
	/**
	 * The release highlights: listed at the top of the release notes and shown in the post-update
	 * tooltip, which shows at most five. Plain text, as the tooltip renders no `kb()` keybindings.
	 */
	readonly highlights: readonly IUpdateInfoFeature[];
	/** Markdown after the release highlights. */
	readonly details: string;
}

const releases = new Map<string, INxgyleRelease>([
	['1.151', {
		title: 'Nxgyle Code 1.151',
		intro: `Release date: December 2026

Nxgyle Code 1.151 is built on Visual Studio Code 1.151 and ships with version 3.6.187 of the Nxgyle Code agent. These notes cover what has changed since Nxgyle Code 1.149.

Coming from a version older than 1.149.9? The company behind Nxgyle Code is now Nxgyle, at [nxgyle.ai](https://nxgyle.ai). The editor and the agent keep their settings in new folders under the new name, so this version starts like a fresh install: sign in, enter your licence key and add your AI providers again.`,
		highlights: [
			{ icon: 'versions', title: 'Built on Visual Studio Code 1.151', description: 'The editor moves from the Visual Studio Code 1.149 base to 1.151 and picks up the diff, source control, Git and theme improvements made in between.' },
			{ icon: 'diff', title: 'Faster diffs', description: 'Diffs are now computed by a WebAssembly build of the diff algorithm, in the diff editor and in the change markers beside your code.' },
			{ icon: 'diff-multiple', title: 'Multi-file diffs as cards', description: 'Reviewing several changed files at once shows each file as a compact card of its own.' },
			{ icon: 'git-commit', title: 'SHA-256 Git repositories', description: 'Source Control reads repositories that use SHA-256 object IDs, as well as the usual SHA-1 ones.' },
			{ icon: 'symbol-file', title: 'Modern file icons', description: 'Two new file icon themes, VS Code Modern Icons and VS Code Modern Color Icons, can be picked with Preferences: File Icon Theme.' },
		],
		details: `## Nxgyle Code IDE

**Built on Visual Studio Code 1.151.** The editor moves from the Visual Studio Code 1.149 base to 1.151. Visual Studio Code's own AI features, including its Agents window and remote agent sessions, stay switched off: all AI in Nxgyle Code comes from the Nxgyle Code agent.

**Faster diffs.** The diff editor and the change markers in the editor's gutter now use the WebAssembly build of the diff algorithm by default, which was an experiment in 1.149. Set \`diffEditor.diffAlgorithm\` to \`advanced\` to go back in the diff editor.

**Multi-file diffs as cards.** When you review several changed files at once, for example all changes of a commit, each file shows as a compact card. \`multiDiffEditor.experimental.variant\` set to \`noCards\` keeps the compact layout without cards.

**SHA-256 Git repositories.** Source Control works in repositories created with SHA-256 object IDs, whose commit IDs are 64 characters long.

**Modern file icons.** Two new file icon themes, **VS Code Modern Icons** and its colored variant, give the JavaScript, TypeScript and configuration file icons a consistent look, and their folder icons follow the theme's text color. Pick one with **Preferences: File Icon Theme**.

**Supported systems.** macOS Ventura and Sonoma are no longer supported: use macOS Sequoia (15) or later. 32-bit ARM Linux is no longer supported either; Linux builds are for 64-bit Intel and ARM.

## Nxgyle Code agent 3.6.187

**Migrations.** The new **Migrations** view in the activity bar takes a legacy system to new code and proves the new code against the old system's recorded behaviour. A migration runs like a Threads project: you connect the old code (a repository, or library exports from z/OS or SAP), its databases and platforms, and the target for the new code. Nxgyle reads them, cuts the system into slices and records the old system at work as cases. Slice threads then write the new code, twelve gates prove each slice against the recordings, every difference is triaged and the data is reconciled, and the sign-offs end in a sealed evidence pack you export. Switching users and production data over stays with your release team. Turn the view off with the \`nxgyle-code.migrations.enabled\` setting.

**Migrations prove more.** A slice's tester is now asked to test the inputs where wrong new code used to pass every gate, such as HIGH-VALUES and zero bytes in numbers, Japanese characters cut in half, files cut off in the middle, counters that start again at 0, a run stopped halfway and a lost database session, and a limit has to be tried on the limit itself. What the recordings leave open is named: files and CICS queues the old programs write that no recorded case holds, which the evidence pack lists too, table columns no old field maps to, and a service never seen to start by itself. A slice that changes shared code is also tried on the slices merged after it began, and a recorded case copied into the new code fails the security gate instead of reaching the new repository.

**Migration gates run sooner.** Replaying recorded cases is far faster while other threads work, a gate no longer waits up to half an hour for tests that hang on broken code, and test commands may take three times as long as the longest so far, so a growing migration no longer fails right code after 30 minutes. After the owner signs, only the last gate runs again. **Run the gates** shows at once that the run has started, and **Stop** works from then on. Testers hear back in about half the time and are sent back less often over right tests, and builds and tests clean up after themselves, so commands no longer slow down after some days of work.

**Cortex runs on NxGraph 2.14.3.** RPG on IBM i and mainframe members without a file extension are read, COBOL programs on CICS are linked by transaction id, copybooks that end in \`.inc\` or \`.dcl\` and copybooks in Shift_JIS are found, Spring routes written in Groovy and Groovy's getters and setters are linked, and Gradle composite builds and a JavaScript or TypeScript monorepo in a folder of a larger repository are read as one. Large TypeScript and JavaScript projects index faster, without holding up the editor when indexing starts. Rebuild each project's index once with **Build Cortex Index**: until then the agent knows the index is out of date.

**Claude Opus 5.6 and Sonnet 5.6.** Both can be picked on Anthropic, Amazon Bedrock, Google Vertex AI, OpenRouter and the Vercel AI Gateway. A provider you have not picked a model for now starts on the one that suits coding best: Claude Sonnet 5.6 on Anthropic, Vertex and the gateways, Claude Sonnet 5.5 on Bedrock (which serves it in more regions), Gemini Helium on Gemini, Grok 4.7 on xAI, GLM-5.4 on Z.ai and GPT-6.2 Sol on OpenAI. Also new: Gemini Helium, Mistral 5 Flash and Nano, MiniMax M3.1 Flash and M4, Qwen4 Max and DeepSeek V4.1 Flash 1214. Claude 4.7 and later models are now called with the settings Anthropic requires, also through Bedrock, Vertex and the gateways, and Bedrock sends them the effort you choose.

**Attaching files.** A large file you drop on the chat now crosses in 512 KB slices, so the editor holds far less memory, and a large HAR or JSON file no longer holds it up. When a long chat is condensed automatically, the files you just sent stay with it. Editing your first message keeps its pictures and files, AVIF pictures go to models that see pictures, a browser tab drops without holding Shift, credentials spoken in a recording are masked in its transcript, and a program with no extension, or one the list does not name, asks before it opens. A file type your organization's policy turns off stays off inside ZIP archives and e-mails, and pictures count toward a message's 20 files. Attachments are easier to use from the keyboard and with a screen reader: the focus returns to the message box after the file picker or a removed chip, a greyed chip says why, and high contrast outlines every attachment area.

**Steadier runs.** A tool call that keeps repeating itself, such as a file written as near-copies of the same lines, is stopped after about 100,000 characters, and a command that grows a little each time it runs now counts as a loop too. A long file the model writes no longer keeps the editor busy, rewriting a file with the content it already held is reported as no change, and DeepSeek, LiteLLM, Requesty, Unbound, Vercel AI Gateway and Mistral keep a reply cut off at its output limit as far as it got.

**Models on your own computer.** Ollama, LM Studio and other local servers now wait as long as the API request timeout setting says, also past five minutes. Ollama refuses a request larger than the model's window, and says where to set a larger one, instead of silently dropping its beginning, and a chat's title no longer holds up the first answer.

**The sandbox and the command line.** In a confined command, .NET works right after an SDK update, and with the network blocked .NET, Go and Gradle build from the packages already on your computer. \`nxgyle -p\` runs a task nobody watches with a much smaller prompt, a command that runs past five minutes carries on in the background, and a command hidden inside a shell expansion is refused with a reason instead of waiting for ever.

**Threads.** **Resume all** starts with the thread that has waited longest and lets a thread without room for its worktree wait its turn, **Merge when ready** no longer starts a test run while another thread is finishing its pull request, and a thread now starts even when the threads it waits for conflict, merging what conflicts itself. A deep research report says how sure it is of each claim, and a screenshot a report delivers reaches the project's Library. Auto mode's reviewer now sees which lines an edit changes, and who made what a command would delete.

**Threads check further before they finish.** A thread that changes a package now also runs the tests of the packages and repositories that use it, the latter in a copy it throws away, and reports what will break there before you merge. When several threads build one feature, the last one uses the whole of it from its first step to its last, and the project chat says the parts fit together only once someone has seen it. When a merged pull request of one of the project's threads breaks a test, the project chat starts the repair by itself. A finished thread's card no longer says "Not yet verified" of tests that passed before it formatted its files, and **Merge when ready** has a conflict repaired once, after the last pull request of a shared test run is merged.

**Lighter with many threads.** With several long threads at work, the extension host no longer ends after about 45 minutes, a chat resumed after a reload no longer sits in memory twice, and every git command is started by a small helper process, so the window stands still less often. While less than 10 GB of disk is free, the build and test caches of resting threads are cleared, those resting longest first, and the warning about a low disk comes at once instead of up to an hour later. On a very busy computer, a window no longer stops its work with "Cannot read properties of undefined (reading 'updateTimeout')".

**Fewer false passes and false stops.** A type check, lint or test run that was cut short no longer counts as passed, a command that repeats one long part of itself on a line is stopped early, a provider's bot check is waited out instead of ending the task, and a broken picture no longer ends a conversation. The check for secrets no longer takes ordinary code for a password, and a protected file stays protected however a command spells its name. In auto mode, listing a \`.env\` file or asking whether it is there, and a thread pushing its own branch in another repository of the project with \`git -C\`, no longer wait for you, and when auto mode holds a command over a word such as \`eval\` in a loop's list, the thread is told at once which word it was.

**DeepSeek and OpenRouter.** DeepSeek's V4 models get Nxgyle's instructions as a system message and think as hard as you ask, its newer Flash models are sampled as their model cards recommend, and OpenRouter counts what a request costs once instead of twice. On the command line, \`nxgyle -p --tries\` tries a task several times and keeps the best attempt, and on Linux a confined command that fills the memory is stopped before the editor is.

Everything else in the agent is under **Earlier in Nxgyle Code 1.149** below.

## Earlier in Nxgyle Code 1.149

Coming from Nxgyle Code 1.149 or older? The 1.149 builds moved Nxgyle Code from the Visual Studio Code 1.145 base to 1.149 and brought:

- **A new name**: the editor, its installers and the agent are named Nxgyle Code, and links point to nxgyle.ai. The agent is now the \`nxgyle.nxgyle-code\` extension, reads a project's agent files from \`.nxgyle/\`, \`.nxgylerules\`, \`.nxgylemodes\` and \`.nxgyleignore\`, and its command-line tool is \`nxgyle\`.
- **A PDF viewer**: PDF files open in a read-only viewer with find, an outline, zoom and text selection, and a changed PDF opens side by side in Source Control.
- **Markdown tables and sections**: tables stay rendered in the Markdown editor, and \`<details>\` blocks open and close.
- **Attach any file**: PDFs, Word and Excel files, slides, e-mails, ZIP archives, logs, videos, audio and pictures go with a message, with credentials removed.
- **A check for secrets before sending**: what goes to an AI provider is checked on your machine for keys, tokens and passwords first.
- **Pull requests beyond GitHub**: the agent works with pull requests and issues on GitLab, Azure DevOps and Bitbucket, and asks before anything it posts or merges.
- **The sandbox on Windows**, **an advisor when the agent gets stuck**, **requirements kept in step with the code**, **Test-First**, **review findings in the editor**, **find in chat** and **deep research**.
`,
	}],
	['1.149', {
		title: 'Nxgyle Code 1.149',
		intro: `Release date: December 2026

Nxgyle Code 1.149 is built on Visual Studio Code 1.149 and ships with version 3.6.184 of the Nxgyle Code agent. These notes cover what has changed since Nxgyle Code 1.145.

The company behind Nxgyle Code is now Nxgyle, at [nxgyle.ai](https://nxgyle.ai). The editor and the agent keep their settings in new folders under the new name, so this version starts like a fresh install: sign in, enter your licence key and add your AI providers again.`,
		highlights: [
			{ icon: 'versions', title: 'Built on Visual Studio Code 1.149', description: 'The editor moves from the Visual Studio Code 1.145 base to 1.149 and picks up the editor, Markdown, browser and performance improvements made in between.' },
			{ icon: 'file-pdf', title: 'A PDF viewer', description: 'PDF files open in a read-only viewer with find, an outline, zoom and text selection, and a changed PDF opens side by side in Source Control.' },
			{ icon: 'attach', title: 'Attach any file', description: 'PDFs, Word and Excel files, slides, e-mails, ZIP archives, logs, videos, audio and pictures go with a message, with credentials removed.' },
			{ icon: 'git-pull-request', title: 'Pull requests beyond GitHub', description: 'The agent reads, opens, comments on and merges pull requests and issues on GitLab, Azure DevOps and Bitbucket, and asks before anything it posts or merges.' },
			{ icon: 'shield', title: 'A check for secrets before sending', description: 'What goes to an AI provider is checked on your machine for keys, tokens and passwords, and when one is found nothing is sent until you choose what goes.' },
		],
		details: `## Nxgyle Code IDE

**A new name.** The editor, its installers and the app on disk are named Nxgyle Code, and links point to nxgyle.ai. Settings, extensions and recent folders are kept in a new data folder, so they start empty.

**Built on Visual Studio Code 1.149.** The editor moves from the Visual Studio Code 1.145 base to 1.149. Visual Studio Code's own AI features, including its Agents window and the new title bar button that opens it, stay switched off: all AI in Nxgyle Code comes from the Nxgyle Code agent.

**A PDF viewer.** PDF files now open inside Nxgyle Code in a read-only viewer with find, the document's outline, zoom and text selection. A PDF that changed opens side by side in Source Control.

**Markdown editor.** Tables stay rendered in the Markdown editor, so you edit one cell at a time instead of lining up pipes and separator rows. \`<details>\` and \`<summary>\` blocks show as sections that open and close; one marked \`open\` starts open.

**Integrated Browser.** Right-click a tab and choose **Duplicate Tab** to open the same page again. Sites that ask for a user name and password with HTTP Basic sign-in now work, \`workbench.browser.userAgent\` sets the user agent the browser reports, \`workbench.externalUriOpeners\` can send links you choose to the Integrated Browser, and \`workbench.browser.dimOnOverlay\` keeps a page from dimming under hovers. The Integrated Browser is for your own browsing; the Nxgyle Code agent keeps its own browser.

**The agent's alerts, from the IDE.** Nxgyle Code now shows the agent's desktop notifications itself, under its own name and icon, also from a remote window (SSH, WSL, a container), where there were none. Each alert stays until it is answered, clicked or seen, so clicking one leaves the alerts of your other conversations in place.

**Menus in full.** The **...** menu of a Source Control, Outline or Timeline pane, submenus and the terminal's **Launch Profile** list are no longer cut off or hidden in the Nxgyle themes.

**Performance.** Nxgyle Code uses much less CPU while idle, and memory leaks in tasks, source control, the Problems view and test results are fixed.

**Linux.** On Wayland, keyboard shortcuts follow the keyboard layout the compositor reports, so they run the right commands on non-US layouts. Set \`keyboard.waylandKeymap\` to \`false\` and restart to go back. Desktop notifications show their text as written, \`<\` and \`&\` included.

**To try (experimental).** Drawing the editor with the GPU (\`editor.experimentalGpuAcceleration\`), faster syntax highlighting built with WebAssembly (\`editor.textMateWebAssembly\`, then **Developer: Reload Window**), a faster diff algorithm (\`diffEditor.diffAlgorithm\` set to \`advanced-wasm\`), a **+** button in the tab bar for a new file (\`workbench.editor.newTabButton\`), and rounder, roomier panels (\`workbench.sizeCustomizations\`).

**Supported systems.** Running Nxgyle Code on macOS Ventura and Sonoma, and on 32-bit ARM Linux, is deprecated.

## Nxgyle Code agent 3.6.184

**A new name.** The agent is now the \`nxgyle.nxgyle-code\` extension, so its API keys, profiles, chat history and settings start empty. A project's agent files are read from \`.nxgyle/\`, \`.nxgylerules\`, \`.nxgylemodes\` and \`.nxgyleignore\`, the command-line tool is \`nxgyle\`, and its environment variables start with \`NXGYLE_\`. Rename a project's existing agent folder and files to these names to keep its rules, specs and memory. Your licence key keeps working.

**Attach any file.** The paperclip under the chat box, a drop or a paste attaches PDFs, Word documents, spreadsheets, slides, e-mails, ZIP archives, logs, HAR captures, videos, audio and pictures. Each file is copied into the chat's own storage, never into your project, and the model gets its text with credentials removed; a video goes as key frames with a transcript. **Files in this chat** in the chat's menu lists them all, and a forked chat keeps copies of its own.

**A check for secrets before sending.** Your message, the files you mention, tool results and the agent's instructions are checked on your machine for API keys, tokens, passwords and private keys. When something is found, nothing is sent until you choose **Mask and send**, **Leave out and send** or **Don't send**. Email addresses, phone numbers, payment cards, IBANs and national ID numbers can be turned on in Settings. Detection is best effort, so keep secrets out of files the agent reads where you can.

**The sandbox on Windows.** With the sandbox on, each command the agent runs on Windows can now write only to the workspace and the writable folders you add, and **Block network access** blocks its connections, as on macOS and Linux. Windows 11 24H2 and later use Windows process containers; on earlier Windows and on Windows Server, an administrator sets it up once with **Set up** on the Windows row of **Settings > Sandbox**. Until Windows is ready, that row says why, and commands are refused rather than run unconfined. Git, npm and the other Node tools work in a confined command, also in a folder opened below a repository's top, while credentials such as \`.ssh\` and \`.npmrc\` stay out of reach. **Nxgyle Code: Test the Sandbox** checks it in a throwaway folder. The sandbox stays off by default.

**An advisor when the agent gets stuck.** Pick one of your saved profiles under **Settings > Providers > Model routing**, and after repeated mistakes or the same failing test Nxgyle asks that model for advice and hands it back to the agent in the same task. You can also ask with \`/advisor\`. With no advisor chosen nothing changes.

**Requirements kept in step with the code.** Approve a spec's requirements, and Nxgyle keeps each acceptance criterion's status (Satisfied, Missing, Contradicted or Not yet verified) current as the code changes, in the **Requirement Status** panel and on the criteria themselves. **Check Spec Against Code** checks a spec on demand and shows the lines behind each answer.

**Are the changed lines tested?** With **Changed-line coverage** on (it is off by default), a finished task shows which of the lines it changed no test runs, and **Write tests for these** has the agent cover exactly those.

**A failing test first.** Turn on **Settings > Agent Workflow > Test-First** (off by default), and in new chats the agent cannot change production code until a test that shows the problem has run and failed; the same test must then pass after the fix. The chat shows red, then green, and **Prove the test** checks that the test fails without the fix. **Test Integrity Check**, also off by default, lists the tests a task deleted, skipped or loosened.

**Review findings in the editor.** What \`/review\` and \`/security-review\` find shows as comments on the lines concerned, each with **Fix this**, **Ask in chat** and **Dismiss**, and exports as Markdown or SARIF. A review with findings ends by asking what to fix, and a comment turns Fixed once the fix you asked for changes its lines, and opens again if you undo it.

**Find in chat.** **Ctrl+F** (**⌘F** on a Mac) searches the whole conversation, folded parts included, in the chat, the Agent Manager and Threads. History can search inside your chats, and a message's menu has **Copy link**.

**Deep research.** \`/deep-research\` and a question sends researchers through the web, your code and public repositories in the background and brings a cited report back into the chat. A card shows the scope and the token budget before anything runs.

**Screens that look designed.** In a project with screen files, the agent follows your own design tokens and keeps text readable and buttons tappable. \`/critique\` reviews a screen, \`/polish\` fixes its spacing and contrast, and **Nxgyle Code: Design Debt Report** counts the values written in place of a token. A design command's scope holds for the whole task: \`/polish pages/pricing.html spacing only\` changes spacing alone, and what it finds outside that waits under **Seen, not changed** for you to pick.

**Disk space in view.** **Settings > Storage** shows what Nxgyle keeps on this computer and cleans it up. Repository caches unused for 30 days and browser captures older than 60 days are removed automatically, never one a chat is using; each limit can be changed or turned off there.

**New models.** Claude Fable 5.2 is offered with Anthropic, Amazon Bedrock, Google Vertex, OpenRouter and Vercel AI Gateway; GPT-6.3 Astra, GPT-6.2 Sol and Astra and GPT-6.1 Terra with OpenAI and Codex; Gemini 4 Hydrogen, Neon and Carbon with the Gemini API and Vertex; Kimi K3.1 Pro with Moonshot, Fireworks and Baseten, and its faster Highspeed variant with Moonshot; GLM-5.4 with Z.ai and Baseten; and MiniMax M4. The reasoning effort picked for GLM now reaches Z.ai. Providers whose default model is no longer served now start on a current one (OpenAI and Codex on GPT-6.2 Sol, Moonshot on Kimi K3.1 Pro, MiniMax on MiniMax M4), and retired models are marked deprecated. The VS Code Language Model API provider is removed, since no extension in Nxgyle Code offers it models; a profile that used it asks you to pick another provider. Claude Opus 5.5 now runs at medium effort by default, as Anthropic advises for it, so it thinks less and finishes sooner; a profile with an effort saved keeps it.

**Cortex runs on NxGraph 2.13.1.** Pascal and Delphi, Scala, Ruby, Solidity, COBOL, PowerShell, Metal, Java and C# are now read and linked the way their own compilers resolve them, C and C++ calls land on the right overload, SQL files are read statement by statement, and Kotlin, Dart, Groovy, ABAP, R, Luau, Nix, Objective-C, Erlang, Elixir, Go, Bash and Terraform resolve far more calls, fields and types. Upstream CodeGraph's resolution, indexing and file-watcher fixes through December 5, 2026 are merged in, more Zig, Perl and Luau calls are linked, and a sensitive folder such as \`~/.ssh\` can no longer be reached as a project from a path inside it. Rebuild each project's index once with **Build Cortex Index**: until then the agent knows the index is out of date and falls back to reading files where a link is missing.

**Pull requests and issues on GitLab, Azure DevOps and Bitbucket.** The agent reads a pull request, its diff or an issue, and opens, edits, comments on or merges a pull request on GitLab (gitlab.com and your own server), Azure DevOps (Services and Server) and Bitbucket (Cloud and Data Center), as it does on GitHub. Anything that posts or merges asks first, with the host, the repository, the number and the very text it would post. **Nxgyle Code: Sign in to a Code Host** keeps the sign-in, \`/review\` and \`/security-review\` read pull requests on every host, Threads work with them, and Greenfield builds on GitLab and Azure DevOps.

**Cortex keeps out of the way.** The Cortex panel's heavy tabs (Subsystems, Unreferenced, Codemaps, Hotspots and Checks) are worked out on a thread of their own, so they no longer hold up the chat on a big repository. While an agent edits files, the index waits and takes its edits in afterwards, so the agent's next step no longer waits for a re-index, and the flows Cortex traces run within a memory and a time limit.

**Reply to a message.** Hover over a message in the chat, the Agent Manager, Threads or Greenfield and choose **Reply**, or select words in an answer to reply to just those (**Ctrl+Alt+M**, **⌥⌘M** on a Mac), even while it is still being written. The quote shows at the top of your message, and a click on it brings the original into view.

**Copy any message.** Every message has a Copy icon, your own and the agent's, in the chat, the Agent Manager, Threads and Greenfield. A reply is copied as the Markdown it was written in, so a list, a table or a code block pastes as one.

**Threads you can follow.** A thread's pane says what it is doing now with a live clock and shows its tokens, context and cost, Claude's thinking shows live in threads and in the chat, and each queued message has **Send now**.

**Import a conversation.** **Import Conversations** continues a chat from another AI tool in a new Nxgyle chat: ChatGPT and claude.ai data exports, ChatGPT and Gemini share links, Claude Code sessions, GitHub Copilot Chat and Kiro exports, Markdown, plain text or pasted text. Nothing in the other tool changes.

**Desktop notifications.** When a task is ready to review or waits for your answer or approval while its chat is not in front of you, Nxgyle Code shows a desktop notification saying what waits ("Approve: create hello.txt"); clicking it opens that conversation, and it is taken back once answered. Turn it off, or send a test notification, in **Settings > Notifications**.

**An audit log on your machine.** Each step of the agent's work, from your request to model calls, tool calls, file changes, commands and approvals, is recorded in a local log whose lines are chained, so an edited or missing line shows. Each line names the machine, never a person, and nothing is sent anywhere; **Nxgyle Code: Export Audit Trail** exports it, and \`nxgyle-code.audit.enabled\` turns it off.

**Search and steadier agents.** A search now covers hidden files such as \`.github\`, can show lines around each match, says when it was cut short, and no longer answers "0 results" for a search that did not run. The agent is stopped sooner when it repeats a read or an edit, and on Claude it needs fewer and smaller model requests to edit, check and finish a task. A chat's cost now counts every request made for it, Claude's output tokens included. On a large indexed repository each step starts about half a second sooner, since Cortex's facts are read once per task, and auto mode's checks cost less on Claude, review a long write's parts at once and skip a check command that checks nothing.

## Earlier in Nxgyle Code 1.145

Coming from Nxgyle Code 1.145? Its builds moved Nxgyle Code from the Visual Studio Code 1.141 base to 1.145:

- **A Markdown editor**: Reopen Editor With... > Markdown Editor edits a Markdown file as rendered text, with images pasted straight in and F2 renaming a file link everywhere it appears.
- **A new issue reporter**: Help > Report Issue opens a single-page reporter that can attach a screenshot or a screen recording.
- **Every problem in a big file**: up to 5,000 errors and warnings underlined in a file instead of 500.
- **Terminal sign-in prompts in front** on Windows, and **a reminder to update** once a build is two months old.
`,
	}],
	['1.145', {
		title: 'Nxgyle Code 1.145',
		intro: `Release date: November 2026

Nxgyle Code 1.145 is built on Visual Studio Code 1.145 and ships with version 3.6.174 of the Nxgyle Code agent. These notes cover what has changed since Nxgyle Code 1.141.`,
		highlights: [
			{ icon: 'versions', title: 'Built on Visual Studio Code 1.145', description: 'The editor moves from the Visual Studio Code 1.141 base to 1.145 and picks up the editor, terminal, source control and issue reporting improvements made in between.' },
			{ icon: 'markdown', title: 'A Markdown editor', description: 'Reopen Editor With... > Markdown Editor edits a Markdown file as rendered text, with images pasted straight in and F2 renaming a file link everywhere it appears.' },
			{ icon: 'report', title: 'A new issue reporter', description: 'Help > Report Issue opens a single-page reporter that can attach a screenshot or a screen recording to the report.' },
			{ icon: 'warning', title: 'Every problem in a big file', description: 'The editor now underlines up to 5,000 errors and warnings in a file instead of 500, and the status bar says when a file has more.' },
			{ icon: 'terminal', title: 'Terminal sign-in prompts in front', description: 'On Windows, a dialog that a command in the terminal opens, such as a sign-in prompt, now appears in front of Nxgyle Code instead of behind it.' },
		],
		details: `## Nxgyle Code IDE

**Built on Visual Studio Code 1.145.** The editor moves from the Visual Studio Code 1.141 base to 1.145. Visual Studio Code's own AI features stay switched off, including the new GitHub Copilot CLI page in Visual Studio Code's Windows installer and its \`copilot\` command, which Nxgyle Code does not install: all AI in Nxgyle Code comes from the Nxgyle Code agent.

**A Markdown editor.** **Reopen Editor With...** on a Markdown file now offers **Markdown Editor**, which shows the document as rendered text you edit in place, each source line on its own line while you edit. Paste an image, such as a screenshot, straight into the document, press F2 on a file link to rename it everywhere it appears, and follow the document's headings in the Outline view and the breadcrumbs. Code blocks get a copy button. Open Preview still opens Nxgyle Code's preview.

**A new issue reporter.** **Help > Report Issue** now opens a single-page reporter. It can capture a screenshot or record the screen and attach it to the report, and files can be pasted or dropped in. Turn \`issueReporter.wizard.enabled\` off to go back to the classic reporter.

**Editor.** A file with more than 500 errors and warnings now has up to 5,000 of them underlined, and the language status item in the status bar says when a file has more than that. \`editor.occurrencesHighlightFromAllProviders\` merges the highlights of every language feature that marks a symbol's other uses, instead of showing only one.

**Source control.** \`multiDiffEditor.experimental.fileList\` (experimental) adds a list of the changed files beside the multi-file diff editor, with each file's status letter, as a list or a tree, on the left or the right.

**Terminal.** On Windows, a dialog that a console program in the terminal opens, such as a sign-in prompt, now appears in front of Nxgyle Code instead of behind it (\`terminal.integrated.windowsReparentConsoleWindow\`).

**An update reminder.** Once a build of Nxgyle Code is two months old, a banner says so, at most once a month, with **Open Download Page**. Turn it off with \`update.showOutdatedBuildReminder\`.

## Earlier in Nxgyle Code 1.141

Coming from Nxgyle Code 1.141? Its builds moved Nxgyle Code from the Visual Studio Code 1.123 base to 1.141 and brought the Nxgyle Code agent up to 3.6.174:

- **One Markdown preview**: Open Preview opens Nxgyle Code's preview, where any part of a document can be selected, commented on and rewritten by the AI.
- **Greenfield** builds a new app from a description in one chat: an interview, a spec you approve, a build in parallel, and the app run on your computer.
- **Threads** runs a project's work as threads, each an agent in a git worktree of its own, with a coordinator that starts them.
- **The agent's browser**, **Memory**, **Inline edit**, **Commit messages**, **Plan mode**, **Spec mode** and **Auto mode**.
- **Offline security checks** on every file the agent writes and every file you save, and \`/security-review\`.
- **Cortex** on NxGraph 2.10.0, reading a repository as services.
- **Nxgyle Code release notes** that ship with the product, and Nxgyle's own app icons and installer messages.
`,
	}],
	['1.141', {
		title: 'Nxgyle Code 1.141',
		intro: `Release date: October 2026

Nxgyle Code 1.141 is built on Visual Studio Code 1.141 and ships with version 3.6.174 of the Nxgyle Code agent. These notes cover what has changed since Nxgyle Code 1.123.`,
		highlights: [
			{ icon: 'preview', title: 'One Markdown preview', description: 'Open Preview now opens Nxgyle Code\'s preview, where you can select any part of a document, comment on it and have the AI rewrite that part.' },
			{ icon: 'rocket', title: 'Greenfield', description: 'Describe a new app and Greenfield builds it in one chat: it interviews you, has you approve a spec, builds the work in parallel and runs the app, deploying only when you ask.' },
			{ icon: 'comment-discussion', title: 'Threads', description: 'Give a project its work in one chat: a coordinator starts a thread for each task, each in a git worktree of its own by default, that runs in auto mode and waits on you only to ask a question.' },
			{ icon: 'shield', title: 'Offline security checks', description: 'Files the agent writes and files you save are scanned on your machine, /security-review reviews your changes, and Security mode starts from what the scanners found.' },
			{ icon: 'type-hierarchy', title: 'Cortex on NxGraph', description: 'Cortex now runs on NxGraph 2.10.0 and reads your repository as services: each says what it does, calls are followed from one service into the next, and Salesforce projects are indexed too.' },
		],
		details: `## Nxgyle Code IDE

**Built on Visual Studio Code 1.141.** The editor moves from the Visual Studio Code 1.123 base to 1.141 and picks up the editor, terminal, source control and debugging improvements made in between. For example, text copied from a column (box) selection now pastes as a block on successive lines from a single cursor. Visual Studio Code's own AI features stay switched off: all AI in Nxgyle Code comes from the Nxgyle Code agent. The Integrated Browser stays for your own browsing, with its agent tools switched off, so the agent's **Browser** panel is the only browser an agent uses.

**One Markdown preview.** Open Preview on a Markdown file now opens Nxgyle Code's preview, the same screen plans open in. Select any part of the document, or point at a line and choose **+**, and write what should change: each comment sits beside its lines until you choose **Review** and **Submit**, and the model you use in Nxgyle Code then carries them out one at a time, each rewriting only its part. **Undo** takes back one edit at a time. **Edit file** changes the document by hand in the preview, and the preview picks up changes made to the file in the editor.

Every way into the preview opens it: the preview button in the editor title bar, **Open Preview** in the Explorer and editor tab context menus, \`kb(markdown.togglePreview)\`, \`kb(markdown.showPreviewToSide)\` and the **Markdown: Open Preview** commands. Untitled documents, and every document until a licence key is entered, still open in the built-in preview, which also stays available from **Reopen Editor With...**.

**Nxgyle Code release notes.** **Help > Show Release Notes**, and the page that opens after an update, now show these notes instead of Visual Studio Code's. They ship with Nxgyle Code, so they open without a network connection. Clear **Show release notes after an update** at the top of this page to stop them from opening.

**Branding.** The macOS and Linux app icons and the publisher named on the binaries are Nxgyle Code's, and the Windows installer names Nxgyle Code instead of VS Code in its messages.

## Nxgyle Code agent 3.6.174

**Faster to open.** Nxgyle Code now starts once the editor has finished starting, instead of on the first file you open, so it no longer holds up the editor's own extensions. Cortex opens its index a few seconds after start-up, never while a chat is opening, or at once when a chat or the Cortex panel needs it. The extension's code and Cortex's engine load from compiled copies saved after their first start, and the chat panel loads its diagram and graph code only when a diagram or the graph is shown. The chat now arrives with everything it needs to draw itself, its first page is smaller, and settings, history, math and file icons load once it is on screen. In a new window the chat's page starts loading while the agent itself is still loading, so the chat is on screen about two and a half seconds after the window appears, instead of 6 to 11. Clicking Nxgyle Code shows the chat in about a second once the agent is running, and a very long reply no longer slows the editor while it streams.

**A new look.** Replies in the chat read as a document, each run of tool calls opens to a card per call, and a batch of sub-agents is a table of their tasks, status and time. The home screen's actions are a row of suggestions under a smaller greeting, every screen uses the panel's full width, and on a wide panel Settings opens as a floating window with a search bar across it and a full-screen button.

**Greenfield.** The new **Greenfield** view in the activity bar builds a new app from a description, in one chat of cards you answer with a click. It interviews you the way a business analyst would, Short, Quick, Standard or Thorough, asking one to five questions at a time about what your answers leave open, and every question also takes **Decide for me**. A simple app is asked far fewer questions, and what your attached documents clearly say is followed instead of asked about. **Here is what I understood** then shows the requirements it took from your answers, for you to change, and a guess about sign-in, money, privacy or another high-impact topic waits for your **Confirm**. Greenfield draws no mock-ups and does not ask how the app should look: the design's look and feel sets how every screen looks and works, and a UI Designer chat shows you a screen before it is built. Each part of the spec opens in the preview for your comments, and its **Approve** waits until they are carried out. A task list that leaves out an approved requirement goes back to be written again before you can approve it. The Tool check card says what each missing tool needs, and **Build without Docker** rewrites the design and tasks so the app needs no Docker. Greenfield then opens one issue per task in a GitHub repository you give it with **Use my repo**, building on a branch of its own when the repository already has commits, and builds the issues in parallel waves, each coded, checked, reviewed, tested and merged. The Build card is a checklist of **Running now**, **Still to build** and **Completed**, with each task's wave and pull request; a build agent waiting on your approval or a question is answered right on it, a failure caused only by your computer, such as a stopped Docker or a full disk, costs a task none of its tries, a provider that refuses every request, out of credit or with a bad key, pauses the build on a card, and **Resume** after a pause or a reload carries on each stopped agent's work instead of starting it over. The **Running now** panel beside the project chat shows each agent's work live, and a change you type once the issues exist goes into the spec and the tasks not yet built, for you to approve, instead of only being answered. A website, web app or server is then run on your computer and its local address shown, and the app is deployed only when you choose **Deploy**. Until the issues are created, editing or deleting one of your messages takes the project back to just before it. The interview and the summaries of the requirements, design and tasks are in the language you describe the app in, and Arabic or Hebrew reads right to left in Greenfield and in the chat. Greenfield uses the provider and model you set in Nxgyle Code. It needs Git, and the GitHub CLI signed in unless you choose **Local only**. Greenfield opens as a full-window tab like the chat's full view (**Move Greenfield to Sidebar** puts it back), and the chat, Greenfield, the Agent Manager and agent tabs now share that one full window instead of splitting the screen. Greenfield no longer pops up "needs you" while you are already looking at the agent that waits, and reopening the chat, Greenfield or the Agent Manager after a window reload no longer leaves two tabs of it. A finished app carries on in Threads with **Continue in Threads**.

**Threads.** The new **Threads** view in the activity bar runs a project's work as threads, each an agent working, by default, in a git worktree and branch of its own. A project has its folders, instructions and memory, and a chat with its coordinator, which answers a quick question itself, starts a thread for each new task, sends a follow-up to the thread already working in that area, and for a big ask first posts a plan card, the threads in order and which one waits for which, starting nothing until you choose **Start**. Each thread is a card that changes from Working to Waiting on you to Ready for review, takes one change across several of the project's repositories with a worktree in each and linked pull requests, and reports its result first: the files it changed, the checks it ran, its pull request and its screenshots. A project's threads run in auto mode by default: auto mode's reviewer checks each action that would otherwise ask you, what it will not approve is refused and named in the thread's report, and a thread waits on you only for a question, which only you answer, from its card or its row in the Overview. Turn that off in **Project settings > Thread approvals** and threads ask you as before. Words typed in a working thread's box steer it at its next step, **Review changes** shows its diff beside its steps for comments line by line, and **Rewind to here** takes a thread back to just before one of its messages. **How threads land their work**, in Project settings, has a thread open a pull request, open one only when you ask, or push its branch without one; a pull request's card offers **Fix CI**, **Address comments** and **Merge it**, and a thread merges only on your click or once checks and reviews pass with **Merge when ready** switched on, never force-pushing or pushing to your default branch. Ask the coordinator to try a task 2 to 4 ways and compare the attempts side by side, to give a thread a budget in dollars, or to schedule work such as "every weekday at 9, check the dependency audit", which can also run on a GitHub event such as a new pull request or a finished CI run. \`/btw\` asks about the project in a side pane without starting a thread, **Continue This Chat as a Project** turns a chat into a project, and after VS Code reopens **Resume all** carries on the threads that stopped. A thread starts only in a folder you trust and never calls a remote agent. Turn Threads off with the \`nxgyle-code.threads.enabled\` setting.

**The agent's browser.** The agent now drives a real browser with built-in tools, with no Playwright server to install: it opens pages, reads them, clicks, types, fills forms, uploads files, checks what a page shows, takes screenshots and reads the console and network requests. It uses Chrome, Edge or Chromium already on your computer, and asks before downloading Chromium when there is none. When a task opens a page, the **Browser** panel shows it live beside the chat with a rail of the agent's steps: **Take over** to click and type yourself, then **Give back**, or **Pause** and **Step** through the agent's actions one at a time. **Open window** moves the session into a visible browser window, and the agent asks you to take over when a step needs a person, such as a one-time code or a CAPTCHA. **Annotate** marks up a picture of the page and sends it to the chat, a sign-in can be saved per environment in your system keychain, the agent can record a session as a GIF or a video, and Playwright traces replay in an editor tab. Every page and request is checked against **Settings > Browser > Sites**, a site no list names waits for you to allow it, and test-account passwords are typed into the page by name and never shown to the model. Tester mode saves each user journey it checks as a Playwright test under \`e2e/\` and reruns the saved journeys against each environment your team names.

Every browser result ends with the page's health: its console and page errors, its failed and blocked requests and how fast it loaded. A screen that throws an error, or whose request to the app fails, fails its test, and the Tester shows a screen's error, empty and offline states by answering its requests itself. A session can be a real phone or tablet, and saved journeys rerun on each device, and in Firefox and WebKit when Playwright has them installed. The agent checks a page for accessibility problems against WCAG 2.2 without going online, a journey can compare a screen with its saved picture and show the difference with **Open diff**, and a passing journey keeps a trace and a recording, with **Watch** and **Open trace** on the Tester's card and a thread's report. After the Code, Debug, Dev or UI Designer mode changes a page, the agent opens it on the app running on your computer and says what it saw; **Settings > Browser > Check UI changes in the browser** turns that off. Turn the browser off with **Settings > Browser > Let the agent use a browser**.

**Memory.** The agent now saves what it learns as it works, and each memory it saves shows in the chat with **Undo**. Turn automatic saving off in **Settings > Memory**. \`/memory\` lists your memories, opens one and forgets one, a project's memories follow its git repository across clones and worktrees, and facts about you are kept once for every project. A memory that has not been confirmed for a long time, or that names files that are gone, is marked stale and counts for less.

**Inline edit.** Select some lines, press Ctrl+I (Cmd+I on macOS) and say what should change: the rewrite appears in place in the editor, with **Accept**, **Reject**, **Follow-up** and **Show diff** above it, and Reject puts the original lines back exactly. With nothing selected, the same keys write new code at the cursor. It works in remote windows and untitled editors too, and you choose its model under **Settings > Prompts > Inline Edit**. Nothing is sent from a file \`.nxgyleignore\` covers or a file that looks like a secret.

**Commit messages.** **Generate Commit Message** in the Source Control view writes a message for your staged changes, or the unstaged ones when nothing is staged, into the commit box, following the repository's own style. Nothing is committed, staged or pushed for you, and ignored and sensitive files are sent by name only.

**Plan mode.** Architect mode is now Plan mode, reached with \`/plan\`, and anything saved under the old name keeps working. A finished plan opens in a preview beside the chat: select any part of it and comment, and each comment sits in the margin level with its text. **Review** sends all your comments at once and the agent presents the revised plan in the same tab. Nothing is implemented until you choose **Proceed**, at every autonomy level: a plan is never approved on your behalf. Plans are saved in the project's own folder, \`~/.nxgyle/projects/<project>/plans\`, instead of in the repository.

**Spec mode.** Spec mode writes a change down before it is built: requirements, design and tasks in \`.nxgyle/specs/<name>/\`, each reviewed with you in the plan preview before the next is written. The tasks run one at a time or in parallel through \`/batch\`, each checked with the command it names, and the correctness properties a design states become property-based tests whose failures come back with their smallest counterexample.

**Auto mode.** An opt-in reviewer can stand in for you on the approvals left once your settings, rules and hooks have decided: a second model, on a profile you choose, approves what fits what you asked for and blocks what does not. When it cannot decide, or its check fails, the prompt stays with you, and a fixed list of actions, such as deleting a critical folder, \`sudo\`, \`git push\` or deploying, always waits for you. Turn it on in **Settings > Auto-Approve > Auto mode**.

**Edit review and going back.** The agent now edits files in the background, with no tab opening and nothing taking focus, and each change still shows as a diff in the chat; turn on **Settings > UI > Show file edits live in the editor** to watch each edit being written. With **Settings > Checkpoints > Edit review** (off by default) you look at the agent's edits after they are written, put any file back, and can stop after each turn to accept or reject every change. **Restore Conversation Only** rewinds the chat and leaves your files as they are, and **Summarize up to here** and **Summarize from here** on a message free context while keeping the rest word for word.

**Offline security checks.** Every file the agent writes is scanned before the agent carries on: a high or critical finding goes back to the agent the way a compile error does, so it fixes what it just introduced, and everything else appears in the Problems panel. Files you save are scanned too, **Nxgyle Code: Scan Workspace for Security Problems** scans every indexed folder, and Security mode starts from what the scanners found. \`/security-review\` reviews your changes, staged, unpushed or on a branch, with the same scanners and a reading of the diff, and fixes only when you ask. The checks use NxGraph's security rules and taint analysis, plus Opengrep, ast-grep, Betterleaks, OSV-Scanner, actionlint and zizmor from the Nxgyle Security Pack extension. The scanners run with their network features switched off, and nothing is downloaded while they run.

**Safer with a cloned repository.** A repository's MCP servers start only after you approve them in **Review MCP servers**, a repository can no longer replace a built-in slash command such as \`/review\`, and a settings file can no longer approve a repository's hooks. Front matter in a repository's commands, skills and agents can no longer run code, text the agent reads, such as a file or a command's output, can no longer act as your message, and one click approves only the request it was shown on. The agent's file tools refuse to write inside a \`.git\` folder, and a shell command that writes a protected file or deletes the root, your home folder or the workspace always waits for you, however its path is written and whatever your auto-approval settings say. \`@problems\` and the diagnostics the agent is given leave out files \`.nxgyleignore\` covers, and images in the chat load only from Nxgyle Code and from the message itself, never from a website.

**Cortex runs on NxGraph.** Cortex's engine is now NxGraph 2.10.0. It reads a repository as services, apps and libraries, each service says what it does, and every Cortex tab names the service of its rows and can narrow to one service. It follows HTTP calls, gRPC calls, messages and background jobs from one service into the next, through gateways, Dapr and sagas, so explore, impact and flows cross service boundaries. Each entry's flows lead with the journeys that do real work, changes before lookups, and a click in a React or Blazor page is followed through its handlers to the request it sends. The flows are recomputed on a background thread after an edit, so the editor no longer stalls while they are traced. A new **Codemaps** tab answers a question about the code with a map of where it happens, in the order the code runs. HTML pages and templates are indexed too, and so are Salesforce projects: Apex, the org's objects and fields, Lightning Web Components, Aura, Visualforce, Flows and OmniStudio, with each query and write linked to the fields it reads and writes, and a record write followed to the triggers and flows it runs. Each project's index is built again the first time the project opens after this update, and Cortex settings start from their defaults once, so set them again in **Settings > Cortex**. The Cortex commands keep their titles but have new IDs, so a keybinding made for one of them needs to be set again. Every /batch task worktree can have a Cortex index of its own, and codebase search works in those worktrees too.

**Work that survives a reload.** Parallel subtasks and Agent Teams now survive a window reload: open the parent task from history and choose **Continue**, and every child resumes. Delegated sub-agents can work in git worktrees of their own, never touching your folder, and their changes are applied to your folder as uncommitted changes when the last one reports; a conflict waits for you. Commands left running in the background get a process id the agent can list, read and stop, and \`monitor\` tells the agent when a command it watches prints what it is waiting for. Workflow scripts can start child tasks, wait for them and combine their results in code, and a task can carry read scopes beside its write scopes.

**Skills.** A skill whose front matter says \`context: fork\` runs as a sub-agent of its own, as in Claude Code. A skill can also approve or refuse tools, switch the model and effort for the turn, and carry hooks that run for the rest of the task; a project skill's tool grants and hooks always wait for you to approve them.

**Sub-agents.** The agent can hand a question about the codebase to a built-in read-only Explore helper that answers with file and line citations, run a sub-agent in the background while it keeps working, start a sub-agent from the conversation so far, and send a sub-agent a follow-up after it has reported. A sub-agent approves exactly what the chat that started it approves and nothing more, sub-agents stop starting sub-agents three levels below your chat, and settings cap how many start per call and how many run at once. A custom agent can name the tools it may and may not use, its turn limit, effort and skills. In Agent Teams an item on the shared task list can wait for other items and is not started until they are done, the team can start from a plan of items the orchestrator gives it, and hooks can run when a teammate goes idle or an item is added or completed. After a reload while a sub-agent was working, the chat names the sub-agent it was waiting on and runs it on from where it stopped instead of starting the work over. With the \`nxgyle-code.subagents.remoteAgents\` setting on (off by default), an agent file that says \`kind: remote\` and names an Agent Card hands work to a remote agent over the A2A protocol, and a remote agent a repository defines always asks you first.

**Notebooks and fast context.** The agent reads and edits Jupyter notebooks cell by cell, keeping every other cell's outputs, and runs a cell only when you turn on **Settings > Terminal > Let the agent run notebook cells**, asking each time. With **Settings > Providers > Model routing**, a "where is this code?" question can go to a fast, inexpensive model that returns file and line locations, and condensing and Cortex Ask can run on a cheaper profile too. With **Settings > MCP > Load tools when needed**, MCP servers' tools and the browser tools are left out of each request until the model loads the ones it needs, so requests stay small with many tools connected.

**Your other tools' setup.** Rules, skills, commands, agents and MCP servers kept for Claude Code, Cursor, Kiro and Windsurf are read from those tools' own files, and \`/import\` copies them into \`.nxgyle/\`. Their MCP servers start only after you approve each one, and nothing in those files grants a permission. Rules can now say when they apply, such as only when the agent reaches a matching file or when you type \`/<name>\`, and a nested \`AGENTS.md\` arrives when the agent reaches its folder.

**Plugin bundles and hooks.** Install skills, slash commands, custom agents, MCP servers and hooks together from a GitHub repository, a git URL, a folder or a catalog, in **Settings > Plugins > Bundles** or with \`nxgyle plugin install\`; a Claude Code plugin installs unchanged. Hooks can run for each file the agent creates, saves or deletes, can ask a model or give the agent an instruction without a command, and hooks written in Claude Code's format run as they are. A Stop hook now runs whenever the agent is about to hand the turn back to you, a verifier hook can search and read the workspace before it answers, and a hook can send the event to a web address or call a tool on one of your MCP servers instead of running a command.

**JetBrains and Zed.** \`nxgyle acp\` runs the full Nxgyle agent in the chat of JetBrains IDEs and Zed over the Agent Client Protocol, asking the IDE before every command and file write.

**Problems.** **Send Problems to Nxgyle** in the Problems view hands the workspace's errors and warnings to a new task, and the opt-in **Auto-fix new problems** keeps a task from finishing while files it edited still have errors it introduced.

**UI Designer preview.** Once UI Designer has written a design, a **Preview** button under the conversation opens it rendered in an editor tab, with Mobile, Tablet, Desktop and Fit widths. The design runs in a sandboxed frame that cannot reach the network or the disk.

**Every mode tested end to end.** All 31 built-in modes were reviewed, and every mode with a gap was run end to end against a real model; what that found is fixed. A question whose "yes" would commit, push, open or merge a pull request, deploy, apply a migration or delete data is now always an approval question, and never answers itself.

**Models.** Claude Sonnet 5.5 and Claude Haiku 5.5 can be picked on Anthropic, Amazon Bedrock, Google Vertex AI, OpenRouter and the Vercel AI Gateway, and GPT-6.1 Sol, Gemini 4 Argon and Mistral Large 4 (preview) are available too. Models their providers have retired, such as OpenAI o1, o3-mini and o4-mini, are hidden from the picker, and profiles that use them still load. DeepSeek usage outside DeepSeek's peak hours is costed at its off-peak prices, and long DeepSeek answers are no longer cut off at 8,192 tokens.

**Licence activation.** A licence now runs on one computer at a time. Activate this computer with your licence key, by signing in, or offline. Nxgyle Code checks in about once a day and keeps working for 7 days without a connection, and **Settings > License** shows this computer, with **Check now** and **Deactivate**.

**Removed.** The Translation Hub is removed. Translate mode stays, and **Nxgyle Code: Translate Code** opens a chat in it.

## Earlier in Nxgyle Code 1.123

Coming from an earlier Nxgyle Code 1.123 build? The agent updates it shipped, from 3.6.124 to 3.6.156, are part of this release too:

- **Chat**: a new chat box and home screen; finished tool calls shown one line each, with a Normal and Verbose switch; live subtask cards with Stop; Up and Down for prompt history; /goal, /context and /compact, with one context gauge; auto-approve in the title bar; and Ask mode, renamed Chat.
- **Agents**: /batch runs a large change as parallel agents in git worktrees, Agent Teams let subagents message each other, and the Agent Manager opens as a tab beside the chat, with plans and questions.
- **Cortex** builds its index by itself and catches up when HEAD moves, with Flows, Checks and Unreferenced tabs.
- **Writes**: long files are written whole, cut-off writes are refused, and tasks can carry write scopes that the tools enforce.
- **Models**: Claude Opus 5.5, Claude Fable 5.1, GPT-6 Sol, GPT-6 Luna and GPT-6 Astra, GPT-5.6 Luna on a ChatGPT subscription, and the September 2026 model updates across the other providers.
- **And more**: the Skills Marketplace, speech to text in the chat box, Settings with User and Workspace tabs, a Markdown plan preview, and a fix for API keys that failed to authenticate against a LiteLLM gateway.
`,
	}],
]);

function releaseFor(version: string): INxgyleRelease | undefined {
	const majorMinor = /^(?<majorMinor>\d+\.\d+)\./.exec(version)?.groups?.majorMinor;
	return majorMinor ? releases.get(majorMinor) : undefined;
}

/**
 * The release notes for `version`, in Markdown, or `undefined` when this build has none for its
 * VS Code base.
 */
export function getNxgyleReleaseNotes(version: string): string | undefined {
	const release = releaseFor(version);
	if (!release) {
		return undefined;
	}

	const highlights = release.highlights.map(highlight => `- **${highlight.title}**: ${highlight.description}`).join('\n');
	return `# ${release.title}\n\n${release.intro}\n\n## Release highlights\n\n${highlights}\n\n${release.details}`;
}

/**
 * The post-update tooltip's content for `version`, in the JSON form `parseUpdateInfoInput`
 * reads, or `undefined` when this build has no release notes for its VS Code base.
 */
export function getNxgyleUpdateInfo(version: string): string | undefined {
	const release = releaseFor(version);
	return release && JSON.stringify({ markdown: '', features: release.highlights });
}
