import { expect, test } from "@playwright/test";

import { groupArchivalMaterials } from "../../utils/archival-materials";

test("groups physical objects by archive and resolves nested child references", () => {
	const [archive, unknownArchive] = groupArchivalMaterials([
		{
			id: 1,
			name: "Folder",
			archive: { id: 1, name: "Archive" },
			holds_or_supports: [{ id: 2, name: "Envelope" }],
		},
		{
			id: 2,
			name: "Envelope",
			holds_or_supports: [
				{ id: 3, name: "Letter" },
				{ id: 4, name: "Reference only" },
			],
		},
		{ id: 3, name: "Letter", description: "<p>Full description</p>" },
		{ id: 5, name: "Standalone" },
	]);

	expect(archive).toMatchObject({
		name: "Archive",
		children: [
			{
				name: "Folder",
				children: [
					{
						name: "Envelope",
						children: [
							{ name: "Letter", description: "<p>Full description</p>", children: [] },
							{ name: "Reference only", children: [] },
						],
					},
				],
			},
		],
	});
	expect(unknownArchive).toMatchObject({
		name: "Archiv nicht angegeben",
		children: [{ name: "Standalone", children: [] }],
	});
});

test("keeps all objects visible when a cycle has no root", () => {
	const [archive] = groupArchivalMaterials([
		{ id: 1, name: "First", holds_or_supports: [{ id: 2, name: "Second" }] },
		{ id: 2, name: "Second", holds_or_supports: [{ id: 1, name: "First" }] },
	]);

	expect(archive?.children).toMatchObject([
		{ name: "First", children: [{ name: "Second", children: [] }] },
	]);
});
