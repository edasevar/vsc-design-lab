// Purpose: Frontend logic for tabs, filtering, editors, and messaging.
const vscodeApi = acquireVsCodeApi();
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

let currentState = {
	name: "Theme Lab",
	type: "dark",
	colors: {},
	tokens: [],
	semantic: {},
};
let COLORS = {};

(async function boot() {
	renderTabs();
	try {
		const href = document.querySelector(
			'meta[name="x-colors-template"]'
		)?.content;
		if (href) {
			const res = await fetch(href);
			const grouped = await res.json(); // { colors: { "<Group>": { "<id>": { description } } } }
			COLORS = grouped.colors || {};
		}
	} catch (e) {
		console.warn("Template load failed; continuing without groups", e);
		COLORS = {};
	}
	renderColors(buildGroups(COLORS, currentState.colors), currentState.colors);
	renderTokens();
	renderSemantic();
})();

function renderTabs() {
	const tabs = $$(".tabs .tab");
	tabs.forEach((btn) =>
		btn.addEventListener("click", () => {
			tabs.forEach((b) => b.classList.remove("active"));
			btn.classList.add("active");
			const id = btn.dataset.tab;
			$("#panel-colors").hidden = id !== "colors";
			$("#panel-tokens").hidden = id !== "tokens";
			$("#panel-semantic").hidden = id !== "semantic";
		})
	);
}

function renderColors(groups, values = {}) {
	const root = $("#colors");
	root.innerHTML = "";
	const groupEntries = Object.entries(groups);
	if (!groupEntries.length) {
		root.innerHTML = `<div class="desc" style="opacity:.7;padding:8px;">
      No color template loaded yet. Click <b>Use Current</b> or <b>Import…</b> to populate from your settings/theme.
    </div>`;
		return;
	}
	for (const [groupName, defs] of groupEntries) {
		const groupEl = document.createElement("div");
		groupEl.className = "group";
		const h = document.createElement("h3");
		h.textContent = groupName;
		groupEl.appendChild(h);

		for (const [key, meta] of Object.entries(defs)) {
			const item = document.createElement("div");
			item.className = "item";
			item.dataset.key = key;

			const label = document.createElement("div");
			label.textContent = key;

			const sw = document.createElement("div");
			sw.className = "swatch";
			const color = document.createElement("input");
			color.type = "color";
			const text = document.createElement("input");
			text.type = "text";
			text.placeholder = "#RRGGBBAA";
			const alpha = document.createElement("input");
			alpha.type = "range";
			alpha.min = 0;
			alpha.max = 255;
			alpha.value = 255;
			alpha.title = "Alpha";

			const locate = document.createElement("span");
			locate.className = "locate";
			locate.textContent = "Locate in Preview";
			locate.addEventListener("click", () =>
				vscodeApi.postMessage({ type: "locate", key })
			);

			sw.appendChild(color);
			sw.appendChild(text);
			sw.appendChild(alpha);

			const desc = document.createElement("div");
			desc.className = "desc";
			desc.textContent = meta.description || "";

			item.appendChild(label);
			item.appendChild(sw);
			item.appendChild(locate);
			item.appendChild(desc);
			groupEl.appendChild(item);

			if (values[key]) {
				const { hexNoAlpha, a255 } = splitHex(values[key]);
				text.value = values[key];
				color.value = hexNoAlpha;
				alpha.value = a255;
			}

			const apply = () => {
				const hex = normalizeHexWithAlpha(
					text.value || color.value,
					alpha.value
				);
				vscodeApi.postMessage({
					type: "patch",
					payload: { colors: { [key]: hex } },
				});
				currentState.colors[key] = hex;
			};

			color.addEventListener("input", () => {
				text.value = color.value;
				apply();
			});
			text.addEventListener("change", apply);
			alpha.addEventListener("input", apply);
		}

		root.appendChild(groupEl);
	}

	$("#search").addEventListener("input", (e) => {
		const q = e.target.value.toLowerCase().trim();
		$$("#colors .item").forEach((el) => {
			const hay = (
				el.dataset.key +
				" " +
				$(".desc", el)?.textContent
			).toLowerCase();
			el.style.display = hay.includes(q) ? "" : "none";
		});
	});
}

// Hex helpers
const normalizeHexWithAlpha = (hex, alpha255) => {
	let h = (hex || "").replace("#", "").trim();
	if (h.length === 3)
		h = h
			.split("")
			.map((c) => c + c)
			.join("");
	if (h.length === 6) h += Number(alpha255).toString(16).padStart(2, "0");
	return "#" + (h.length === 8 ? h : h.padEnd(8, "f"));
};
const splitHex = (hex) => {
	let h = (hex || "").replace("#", "").trim();
	if (h.length === 3)
		h = h
			.split("")
			.map((c) => c + c)
			.join("");
	if (h.length === 6) return { hexNoAlpha: "#" + h, a255: 255 };
	if (h.length === 8)
		return {
			hexNoAlpha: "#" + h.slice(0, 6),
			a255: parseInt(h.slice(6, 8), 16),
		};
	return { hexNoAlpha: "#000000", a255: 255 };
};

// Tokens editor (flat)
let tokens = [];
let semantic = {};

$("#add-token").addEventListener("click", () => {
	tokens.push({ scope: "", settings: {} });
	renderTokens();
});
function renderTokens() {
	const root = $("#tokens");
	root.innerHTML = "";
	tokens.forEach((r, i) => {
		const row = document.createElement("div");
		row.className = "item";
		row.innerHTML = `
      <input placeholder="scope (comma list)" value="${
				Array.isArray(r.scope) ? r.scope.join(", ") : r.scope || ""
			}"/>
      <input placeholder="foreground e.g. #ffcc00" value="${
				r.settings.foreground || ""
			}"/>
      <input placeholder="fontStyle (bold italic underline strikethrough)" value="${
				r.settings.fontStyle || ""
			}"/>
    `;
		const [s, f, st] = row.querySelectorAll("input");
		[s, f, st].forEach((input) =>
			input.addEventListener("change", () => {
				tokens[i] = {
					scope: s.value
						.split(",")
						.map((x) => x.trim())
						.filter(Boolean),
					settings: {
						foreground: f.value || undefined,
						fontStyle: st.value || undefined,
					},
				};
				vscodeApi.postMessage({ type: "patch", payload: { tokens } });
			})
		);
		root.appendChild(row);
	});

	$("#search").addEventListener("input", (e) => {
		const q = e.target.value.toLowerCase().trim();
		$$("#tokens .item").forEach((el) => {
			el.style.display = el.textContent.toLowerCase().includes(q) ? "" : "none";
		});
	});
}

// Semantic editor (flat)
$("#add-semantic").addEventListener("click", () => {
	const key = prompt(
		'semantic selector (e.g. "variable", "function.declaration")'
	);
	if (!key) return;
	semantic[key] = { foreground: "#cccccc", fontStyle: "" };
	renderSemantic();
});
function renderSemantic() {
	const root = $("#semantic");
	root.innerHTML = "";
	Object.entries(semantic).forEach(([k, v]) => {
		const row = document.createElement("div");
		row.className = "item";
		row.innerHTML = `
      <div>${k}</div>
      <input placeholder="foreground" value="${
				typeof v === "string" ? v : v.foreground || ""
			}"/>
      <input placeholder="fontStyle" value="${
				typeof v === "string" ? "" : v.fontStyle || ""
			}"/>
    `;
		const [fg, fs] = row.querySelectorAll("input");
		[fg, fs].forEach(() =>
			row.addEventListener("change", () => {
				semantic[k] = {
					foreground: fg.value || undefined,
					fontStyle: fs.value || undefined,
				};
				vscodeApi.postMessage({ type: "patch", payload: { semantic } });
			})
		);
		root.appendChild(row);
	});

	$("#search").addEventListener("input", (e) => {
		const q = e.target.value.toLowerCase().trim();
		$$("#semantic .item").forEach((el) => {
			el.style.display = el.textContent.toLowerCase().includes(q) ? "" : "none";
		});
	});
}

// Navigation pulse in preview (right panel)
window.addEventListener("message", (e) => {
	const msg = e.data;
	if (msg.type === "locate") {
		const el = document.querySelector(`[data-key="${msg.key}"]`);
		if (el) {
			el.scrollIntoView({ block: "center", behavior: "smooth" });
			el.classList.remove("pulse");
			void el.offsetWidth;
			el.classList.add("pulse");
		}
	}
	if (msg.type === "state") {
		currentState = msg.payload || currentState;
		tokens = Array.isArray(currentState.tokens) ? [...currentState.tokens] : [];
		semantic = { ...(currentState.semantic || {}) };
		renderTokens();
		renderSemantic();
		renderColors(buildGroups(COLORS, currentState.colors), currentState.colors);
	}
});

// Actions
document.addEventListener("click", (e) => {
	const act = e.target?.dataset?.action;
	if (!act) return;
	if (act === "useCurrent") vscodeApi.postMessage({ type: "useCurrent" });
	if (act === "startBlank") vscodeApi.postMessage({ type: "startBlank" });
	if (act === "import") vscodeApi.postMessage({ type: "import.request" });
	if (act === "export.json") vscodeApi.postMessage({ type: "export.json" });
	if (act === "export.css") vscodeApi.postMessage({ type: "export.css" });
	if (act === "export.vsix") vscodeApi.postMessage({ type: "export.vsix" });
});

// Build fallback groups when template is missing
function buildGroups(groups, values) {
	if (groups && Object.keys(groups).length) return groups;
	const all = {};
	Object.keys(values || {})
		.sort()
		.forEach((k) => (all[k] = { description: "" }));
	return Object.keys(all).length ? { "All Colors": all } : {};
}
