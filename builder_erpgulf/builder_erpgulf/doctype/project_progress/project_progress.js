// Copyright (c) 2026, ERPGulf and contributors
// For license information, please see license.txt

frappe.ui.form.on("Project Progress", {
	refresh(frm) {
		frm.toggle_display("add_photos", frm.doc.docstatus === 0);
		render_photos(frm);
	},

	add_photos(frm) {
		if (frm.is_new()) {
			frappe.msgprint(__("Please save the document before adding photos."));
			return;
		}

		new frappe.ui.FileUploader({
			doctype: frm.doctype,
			docname: frm.docname,
			folder: "Home/Attachments",
			allow_multiple: true,
			restrictions: { allowed_file_types: ["image/*"] },
			on_success(file) {
				frm.add_child("site_photos", { image: file.file_url });
				frm.refresh_field("site_photos");
				render_photos(frm);
				frappe.show_alert({
					message: __("Photo added. Tap Save when all uploads finish."),
					indicator: "blue",
				});
			},
		});
	},
});

frappe.ui.form.on("Project Progress Photo", {
	site_photos_remove(frm) {
		render_photos(frm);
	},
	image(frm) {
		render_photos(frm);
	},
	area(frm) {
		render_photos(frm);
	},
});

function render_photos(frm) {
	const field = frm.get_field("photo_preview");
	if (!field) return;

	const esc = frappe.utils.escape_html;
	const html = (frm.doc.site_photos || [])
		.filter((row) => row.image)
		.map((row) => {
			const url = esc(encodeURI(row.image));
			return `
				<div class="col-4 col-md-3" style="margin-bottom:10px">
					<a href="${url}" target="_blank" rel="noopener">
						<img src="${url}" loading="lazy"
							style="width:100%;height:100px;object-fit:cover;border-radius:6px;border:1px solid var(--border-color)">
					</a>
					<div class="small text-muted">${esc(row.area || "")}</div>
				</div>`;
		})
		.join("");

	field.$wrapper.html(`<div class="row">${html}</div>`);
}
