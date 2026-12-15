<template>
  <div class="bg-grey-lighten-3 pa-2">
    <div class="d-flex justify-center">
      <v-btn
        @click="addGroup"
        variant="flat"
        :disabled="disabled"
        color="green-lighten-3"
        size="small"
        class="text-none mx-2"
        text="+ Weitere Parteien/ Gruppierungen/ Einzelmitglieder hinzufügen"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Group } from "@/types/basedata/Group.ts";

import { ref, useTemplateRef, watch } from "vue";

import GroupDataTableRow from "@/components/basedata/groupdata/GroupDataTableRow.vue";

const groupDataTableRowRef = useTemplateRef<typeof GroupDataTableRow>(
  "groupDataTableRowRef"
);

const { disabled = false } = defineProps<{
  disabled?: boolean;
  groupNames: string[];
  limitName: number;
  limitSeats: number;
  limitVotes: number;
}>();

const newGroup = ref<Group>(getEmptyGroup());

const emit = defineEmits<{
  addGroup: [group: Group];
}>();

function addGroup() {
  resetValidation();
  emit("addGroup", newGroup.value);
  newGroup.value = getEmptyGroup();
}

function validateNameField() {
  groupDataTableRowRef.value?.validateNameField();
}

function validateSeatField() {
  groupDataTableRowRef.value?.validateSeatField();
}

function resetValidation() {
  groupDataTableRowRef.value?.resetValidation();
}

watch(
  () => disabled,
  (isDisabled) => {
    if (isDisabled) {
      newGroup.value = getEmptyGroup();
      resetValidation();
    }
  }
);

defineExpose({
  validateNameField,
  validateSeatField,
});

function getEmptyGroup(): Group {
  return {
    name: "Neue Partei",
    seatsOrVotes: undefined,
  };
}
</script>
