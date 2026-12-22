<script setup lang="ts">
import { ChevronRightIcon, FileIcon, FolderIcon } from "lucide-vue-next";
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from "reka-ui";

import type { ArchivalMaterial } from "~/utils/archival-materials";

const props = defineProps<{
	node: ArchivalMaterial;
	printing: boolean;
	isArchive?: boolean;
	parentArchive: string;
}>();

const hasChildren = computed(() => props.node.children.length > 0);
const ownArchive = computed(() => {
	if (!props.isArchive && props.node.archive !== props.parentArchive) return props.node.archive;
	return undefined;
});
</script>

<template>
	<li class="min-w-0">
		<CollapsibleRoot :default-open="isArchive" :open="printing ? true : undefined">
			<strong v-if="printing && isArchive" class="break-words">{{ node.name }}</strong>
			<div v-else class="flex items-start">
				<CollapsibleTrigger v-if="isArchive" as-child>
					<Button
						class="group h-auto min-h-9 w-full justify-start gap-2 whitespace-normal px-2 text-left font-semibold"
						type="button"
						variant="ghost"
					>
						<ChevronRightIcon
							aria-hidden="true"
							class="size-4 shrink-0 group-data-[state=open]:rotate-90"
						/>
						<FolderIcon aria-hidden="true" class="size-4 shrink-0" />
						<span class="min-w-0 break-words">{{ node.name }}</span>
					</Button>
				</CollapsibleTrigger>
				<template v-else>
					<CollapsibleTrigger v-if="hasChildren && !printing" as-child>
						<Button
							:aria-label="`Inhalt von ${node.name}`"
							class="group shrink-0"
							size="icon"
							type="button"
							variant="ghost"
						>
							<ChevronRightIcon
								aria-hidden="true"
								class="size-4 group-data-[state=open]:rotate-90"
							/>
						</Button>
					</CollapsibleTrigger>
					<div :class="['flex min-w-0 items-start gap-2', printing ? '' : 'px-2 py-2']">
						<component
							:is="hasChildren ? FolderIcon : FileIcon"
							v-if="!printing"
							aria-hidden="true"
							class="mt-0.5 size-4 shrink-0"
						/>
						<div class="min-w-0 break-words text-sm">
							<!-- eslint-disable-next-line vue/no-v-html -->
							<div v-if="node.description" class="space-y-2" v-html="node.description" />
							<span v-else>{{ node.name }}</span>
							<div v-if="ownArchive" class="text-muted-foreground">{{ ownArchive }}</div>
						</div>
					</div>
				</template>
			</div>
			<CollapsibleContent v-if="hasChildren">
				<ul class="ml-3 border-l pl-2 sm:ml-4 sm:pl-3">
					<ArchivalMaterialNode
						v-for="child in node.children"
						:key="child.key"
						:node="child"
						:parent-archive="node.archive || parentArchive"
						:printing="printing"
					/>
				</ul>
			</CollapsibleContent>
		</CollapsibleRoot>
	</li>
</template>
