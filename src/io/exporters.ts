// Purpose: Export JSON (theme), CSS variables, and a VSIX-ready folder.
import * as vscode from "vscode";
import * as path from "path";
import { PreviewState } from "../preview/applyPreview";

export async function exportJson(state: PreviewState) {
	const content = JSON.stringify(
		{
			$schema: "vscode://schemas/color-theme",
			name: state.name,
			type: state.type,
			colors: state.colors,
			tokenColors: state.tokens,
			semanticHighlighting: true,
			semanticTokenColors: state.semantic,
		},
		null,
		2
	);
	await writeFile("theme.json", content);
}

export async function exportCssVars(state: PreviewState) {
	const lines = Object.entries(state.colors).map(
		([k, v]) => `  --vscode-${k.replace(/\./g, "-")}: ${v};`
	);
	const css = `:root{\n${lines.join("\n")}\n}\n`;
	await writeFile("theme-vars.css", css);
}

export async function exportVsixFolder(
	state: PreviewState,
	_ctx: vscode.ExtensionContext
) {
	const dir = await pickDir("Select folder to generate VSIX contents");
	if (!dir) return;

	const pkg = {
		name: state.name.toLowerCase().replace(/\s+/g, "-"),
		displayName: state.name,
		version: "0.0.1",
		publisher: "edasevar",
		engines: { vscode: "^1.103.0" },
		categories: ["Themes"],
		contributes: {
			themes: [
				{
					label: state.name,
					uiTheme: state.type === "light" ? "vs" : "vs-dark",
					path: "./themes/theme.json",
				},
			],
		},
	};
	const theme = {
		$schema: "vscode://schemas/color-theme",
		name: state.name,
		type: state.type,
		colors: state.colors,
		tokenColors: state.tokens,
		semanticHighlighting: true,
		semanticTokenColors: state.semantic,
	};

	const pkgPath = vscode.Uri.joinPath(dir, "package.json");
	const themeDir = vscode.Uri.joinPath(dir, "themes");
	const themePath = vscode.Uri.joinPath(themeDir, "theme.json");
	await vscode.workspace.fs.createDirectory(themeDir);
	await vscode.workspace.fs.writeFile(
		pkgPath,
		Buffer.from(JSON.stringify(pkg, null, 2))
	);
	await vscode.workspace.fs.writeFile(
		themePath,
		Buffer.from(JSON.stringify(theme, null, 2))
	);

	vscode.window.showInformationMessage(
		"VSIX folder created. Run “vsce package” in that folder to produce a .vsix."
	);
}

async function writeFile(name: string, content: string) {
	// @ts-ignore
	const uri = await vscode.window.showSaveDialog({
		defaultUri: vscode.Uri.file(path.join(process.cwd(), name)),
		saveLabel: "Save",
	});
	if (!uri) return;
	await vscode.workspace.fs.writeFile(uri, Buffer.from(content, "utf8"));
	vscode.window.showInformationMessage(`Saved: ${uri.fsPath}`);
}

async function pickDir(title: string) {
	const pick = await vscode.window.showOpenDialog({
		canSelectFiles: false,
		canSelectFolders: true,
		canSelectMany: false,
		title,
	});
	return pick?.[0];
}
