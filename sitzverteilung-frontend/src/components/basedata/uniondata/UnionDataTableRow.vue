<template>
  <tr>
    <td>
      <v-text-field
        v-model.trim="union.name"
        ref="nameInputField"
        :rules="[
          FieldValidationRules.Required,
          FieldValidationRules.IsUnique(unionNames),
          FieldValidationRules.MaxLength(limitName),
        ]"
        hide-details="auto"
        validate-on="input"
        :error-messages="unionConstellationValidationError"
        :prefix="UNION_TYPE_PREFIXES[unionType]"
        @input="editedName"
        variant="underlined"
        density="compact"
        class="py-3"
      />
    </td>

    <td>
      <v-select
        v-model="union.groups"
        :items="groupOptions"
        :rules="twoGroupsSelected"
        no-data-text="Keine Einträge vorhanden"
        item-title="title"
        item-value="value"
        label="Einträge auswählen"
        placeholder="Einträge auswählen"
        multiple
        chips
        closable-chips
        hide-details="auto"
        variant="underlined"
        density="compact"
        class="py-3"
      />
    </td>

    <td>
      <div class="d-flex justify-center">
        <v-btn
          @click="deleteUnion"
          :icon="mdiDelete"
          size="small"
          color="red"
          variant="text"
          aria-label="Zeile löschen"
        />
      </div>
    </td>
  </tr>
</template>

<script setup lang="ts">
import type { Union } from "@/types/basedata/Union.ts";
import type { VTextField } from "vuetify/components";

import { mdiDelete } from "@mdi/js";
import { computed, useTemplateRef } from "vue";

import { UNION_TYPE_PREFIXES, UnionType } from "@/types/basedata/Union.ts";
import { FieldValidationRules } from "@/utility/validation.ts";

const { unions, groupNames, limitName, unionType } = defineProps<{
  unions: Union[];
  unionType: UnionType;
  groupNames: string[];
  limitName: number;
}>();

const union = defineModel<Union>({ required: true });

const nameInputField = useTemplateRef<VTextField>("nameInputField");

const emit = defineEmits<{
  editedName: [];
  delete: [];
}>();

const groupOptions = computed(() => {
  const selected = new Set(union.value.groups);
  const used = new Set(unions.flatMap((item) => item.groups));

  return groupNames
    .map((name, index) => ({
      title: name,
      value: index,
    }))
    .filter((option) => selected.has(option.value) || !used.has(option.value));
});

const unionNames = computed(() => unions.map((union) => union.name));

function editedName() {
  emit("editedName");
}

function deleteUnion() {
  emit("delete");
}

const isUniqueConstellation = computed(() => {
  const currentGroups = [...union.value.groups].sort((a, b) => a - b);

  if (currentGroups.length === 0) {
    return true;
  }

  const matchingUnions = unions.filter((candidate) => {
    const candidateGroups = [...candidate.groups].sort((a, b) => a - b);

    return (
      candidateGroups.length === currentGroups.length &&
      candidateGroups.every((group, index) => group === currentGroups[index])
    );
  });

  return matchingUnions.length < 2;
});

const unionConstellationValidationError = computed(() => {
  return !isUniqueConstellation.value
    ? "Es existiert bereits ein Eintrag mit identischer Konstellation."
    : "";
});

function validateNameField() {
  nameInputField.value?.validate();
}

function focusNameField() {
  nameInputField.value?.focus();
}

function resetValidation() {
  nameInputField.value?.resetValidation();
}

const twoGroupsSelected = [
  (groups: unknown) =>
    (Array.isArray(groups) && groups.length >= 2) ||
    "Mind. 2 Einträge auswählen",
];

defineExpose({
  validateNameField,
  focusNameField,
  resetValidation,
});
</script>
