// Purpose: Read/apply live preview settings to VS Code configuration.
import * as vscode from "vscode";

export type TokenRule = {
	scope: string | string[];
	settings: { foreground?: string; fontStyle?: string };
};
export type SemanticRules = Record<
	string,
	string | { foreground?: string; fontStyle?: string }
>;
export type PreviewState = {
	name: string;
	type: "dark" | "light" | string;
	colors: Record<string, string>;
	tokens: TokenRule[]; // textMate rules (flat array)
	semantic: SemanticRules; // semantic rules (flat map)
};

export async function readCurrentPreview(): Promise<PreviewState> {
	const cfg = vscode.workspace.getConfiguration();
	const colors = (cfg.get("workbench.colorCustomizations") || {}) as Record<
		string,
		string
	>;
	const tksRaw = cfg.get("editor.tokenColorCustomizations") as any;
	const tokens = (tksRaw?.textMateRules ?? []) as TokenRule[];
	const semRaw = cfg.get("editor.semanticTokenColorCustomizations") as any;
	const semantic = (semRaw?.rules ?? {}) as SemanticRules;
	return { name: "Theme Lab", type: "dark", colors, tokens, semantic };
}

export async function applyPreview(
	state: PreviewState,
	scope: "workspace" | "user" = "user"
) {
	const cfg = vscode.workspace.getConfiguration();
	const target =
		scope === "workspace"
			? vscode.ConfigurationTarget.Workspace
			: vscode.ConfigurationTarget.Global;

	await cfg.update("workbench.colorCustomizations", state.colors, target);
	const tokenPayload = { textMateRules: state.tokens };
	await cfg.update("editor.tokenColorCustomizations", tokenPayload, target);
	const semanticPayload = { enabled: true, rules: state.semantic };
	await cfg.update(
		"editor.semanticTokenColorCustomizations",
		semanticPayload,
		target
	);
}
