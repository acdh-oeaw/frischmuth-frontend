<script setup lang="ts">
import { groupArchivalMaterials, type PhysicalObject } from "~/utils/archival-materials";

const props = defineProps<{
	objects: ReadonlyArray<PhysicalObject>;
	printing: boolean;
}>();

const groups = computed(() => groupArchivalMaterials(props.objects));
</script>

<template>
	<ul :class="['space-y-2 pl-0', printing ? 'hidden print:block' : undefined]">
		<ArchivalMaterialNode
			v-for="group in groups"
			:key="group.key"
			:is-archive="true"
			:node="group"
			:parent-archive="group.name"
			:printing="printing"
		/>
	</ul>
</template>
