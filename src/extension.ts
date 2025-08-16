// Purpose: Activate the extension, host the webview, wire UI messages, and apply live preview.
import * as vscode from "vscode";
import { WebviewHost } from "./WebviewHost";
import {
	applyPreview,
	PreviewState,
	readCurrentPreview,
} from "./preview/applyPreview";
import { importFromDialog } from "./io/importers";
import { exportCssVars, exportJson, exportVsixFolder } from "./io/exporters";

let state: PreviewState | null = null;

export function activate(context: vscode.ExtensionContext) {
	const host = new WebviewHost(context);

	const open = vscode.commands.registerCommand("designLab.open", async () => {
		if (!state) state = await readCurrentPreview();
		const panel = host.create("Theme Lab", "media/index.html", {
			enableScripts: true,
			retainContextWhenHidden: true,
		});

		// Hydrate UI immediately
		panel.webview.postMessage({ type: "state", payload: state });

		panel.webview.onDidReceiveMessage(
			async (msg) => {
				const applyToWorkspace = vscode.workspace
					.getConfiguration()
					.get<boolean>("designLab.preview.applyToWorkspace", false);
				const scope = applyToWorkspace ? "workspace" : ("user" as const);

				switch (msg.type) {
					case "useCurrent": {
						state = await readCurrentPreview();
						panel.webview.postMessage({ type: "state", payload: state });
						return;
					}
					case "startBlank": {
						state = {
							name: "Untitled",
							type: "dark",
							colors: {},
							tokens: [],
							semantic: {},
						};
						await applyPreview(state, scope);
						panel.webview.postMessage({ type: "state", payload: state });
						return;
					}
					case "patch": {
						if (!state)
							state = {
								name: "Theme",
								type: "dark",
								colors: {},
								tokens: [],
								semantic: {},
							};
						if (msg.payload?.colors)
							state.colors = { ...state.colors, ...msg.payload.colors };
						if (msg.payload?.tokens) state.tokens = msg.payload.tokens;
						if (msg.payload?.semantic)
							state.semantic = { ...state.semantic, ...msg.payload.semantic };
						await applyPreview(state, scope);
						return;
					}
					case "import.request": {
						const imported = await importFromDialog();
						if (imported) {
							state = imported;
							await applyPreview(state, scope);
							panel.webview.postMessage({ type: "state", payload: state });
						}
						return;
					}
					case "export.json":
						return state && exportJson(state);
					case "export.css":
						return state && exportCssVars(state);
					case "export.vsix":
						return state && exportVsixFolder(state, context);
				}
			},
			undefined,
			context.subscriptions
		);
	});

	context.subscriptions.push(open);
}

export function deactivate() {}
