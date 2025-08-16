// Purpose: Import current theme from files: JSON/JSONC or VSIX (extract themes/*.json).
import * as vscode from "vscode";
import { parse } from "jsonc-parser";
import * as JSZip from "jszip";
import {
	PreviewState,
	TokenRule,
	SemanticRules,
} from "../preview/applyPreview";

export async function importFromDialog(): Promise<PreviewState | undefined> {
	const pick = await vscode.window.showOpenDialog({
		canSelectMany: false,
		filters: { All: ["json", "jsonc", "vsix"] },
		title: "Import Theme (JSON/JSONC/VSIX)",
	});
	if (!pick?.[0]) return;

	const uri = pick[0];
	const buf = await vscode.workspace.fs.readFile(uri);
	if (uri.fsPath.toLowerCase().endsWith(".vsix")) {
		const zip = await JSZip.loadAsync(buf);
		const file = Object.values(zip.files).find((f) =>
			/themes\/.+\.json$/i.test(f.name)
		);
		if (!file) {
			vscode.window.showErrorMessage("No theme JSON found in VSIX.");
			return;
		}
		const text = await (file as any).async("string");
		return normalizeTheme(parse(text));
	} else {
		const text = new TextDecoder("utf-8").decode(buf);
		return normalizeTheme(parse(text));
	}
}

function normalizeTheme(doc: any): PreviewState {
	const colors = doc.colors ?? doc.workbench?.colorCustomizations ?? {};
	const tokens: TokenRule[] =
		doc.tokenColors ??
		doc.editor?.tokenColorCustomizations?.textMateRules ??
		[];
	const semantic: SemanticRules = doc.semanticHighlighting
		? doc.semanticTokenColors ?? {}
		: doc.editor?.semanticTokenColorCustomizations?.rules ?? {};
	const name = doc.name ?? "Imported Theme";
	const type = doc.type ?? "dark";
	return { name, type, colors, tokens, semantic };
}
