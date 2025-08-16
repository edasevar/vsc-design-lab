// Purpose: Create a webview pointing to media/index.html and local assets.
import * as vscode from "vscode";
import * as path from "path";
import * as fs from "fs";

export class WebviewHost {
	constructor(private ctx: vscode.ExtensionContext) {}

	create(
		title: string,
		htmlPath: string,
		opts: { enableScripts: boolean; retainContextWhenHidden: boolean }
	) {
		const panel = vscode.window.createWebviewPanel(
			"designLab",
			title,
			vscode.ViewColumn.Beside,
			{
				enableScripts: opts.enableScripts,
				retainContextWhenHidden: opts.retainContextWhenHidden,
				localResourceRoots: [
					vscode.Uri.file(path.join(this.ctx.extensionPath, "media")),
				],
			}
		);

		panel.webview.html = this.getHtml(panel.webview, htmlPath);
		return panel;
	}

	private getHtml(webview: vscode.Webview, htmlPath: string): string {
		const toUri = (p: string) =>
			webview.asWebviewUri(
				vscode.Uri.file(path.join(this.ctx.extensionPath, p))
			);
		const html = fs.readFileSync(
			path.join(this.ctx.extensionPath, htmlPath),
			"utf8"
		);
		return html
			.replaceAll("@@app_js@@", String(toUri("media/app.js")))
			.replaceAll("@@styles_css@@", String(toUri("media/styles.css")))
			.replaceAll("@@preview_css@@", String(toUri("media/preview.css")))
			.replaceAll(
				"@@colors_template@@",
				String(toUri("media/data/colors-template.json"))
			)
			.replaceAll("@@csp_source@@", webview.cspSource);
	}
}
