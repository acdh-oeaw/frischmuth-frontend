import type { z } from "zod";

import type { schemas } from "~/lib/api";

export type PhysicalObject = z.infer<typeof schemas.PhysicalObjectData>;

export interface ArchivalMaterial {
	key: string;
	name: string;
	description?: string;
	archive?: string;
	children: Array<ArchivalMaterial>;
}

function nonBlank(value: string | undefined) {
	const text = value?.trim();
	if (text) return text;
	return undefined;
}

export function groupArchivalMaterials(objects: ReadonlyArray<PhysicalObject>) {
	const byId = new Map<number, PhysicalObject>();
	const childIds = new Set<number>();
	for (const object of objects) {
		if (object.id != null) byId.set(object.id, object);
		for (const child of object.holds_or_supports ?? []) childIds.add(child.id);
	}

	const groups = new Map<string, ArchivalMaterial>();
	const visited = new Set<PhysicalObject>();
	const ancestors = new Set<PhysicalObject>();

	function buildNode(
		object: PhysicalObject,
		key: string,
		referenceName?: string,
	): ArchivalMaterial {
		visited.add(object);
		ancestors.add(object);

		const children: Array<ArchivalMaterial> = [];
		const seenChildIds = new Set<number>();
		for (const child of object.holds_or_supports ?? []) {
			if (seenChildIds.has(child.id)) continue;
			seenChildIds.add(child.id);
			const record = byId.get(child.id);
			const childKey = `${key}/${String(child.id)}`;
			if (record && !ancestors.has(record)) {
				children.push(buildNode(record, childKey, child.name));
			} else if (!record && child.name.trim()) {
				children.push({ key: childKey, name: child.name.trim(), children: [] });
			}
		}

		ancestors.delete(object);
		return {
			key,
			name: nonBlank(object.name) ?? nonBlank(referenceName) ?? "Archivobjekt",
			description: nonBlank(object.description),
			archive: nonBlank(object.archive?.name),
			children,
		};
	}

	function addRoot(object: PhysicalObject, index: number) {
		const archive = nonBlank(object.archive?.name);
		const key =
			object.archive?.id == null ? `name:${archive ?? ""}` : `id:${String(object.archive.id)}`;
		let group = groups.get(key);
		if (!group) {
			group = { key, name: archive ?? "Archiv nicht angegeben", children: [] };
			groups.set(key, group);
		}
		group.children.push(buildNode(object, `${key}/root-${String(index)}`));
	}

	for (const [index, object] of objects.entries()) {
		if (object.id == null || !childIds.has(object.id)) addRoot(object, index);
	}
	// A cycle can leave an entire group of objects without a root.
	for (const [index, object] of objects.entries()) {
		if (!visited.has(object)) addRoot(object, index);
	}

	return Array.from(groups.values());
}
