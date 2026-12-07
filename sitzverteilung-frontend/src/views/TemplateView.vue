<template>
  <v-container>
    <!-- SaveLeave dialog -->
    <yes-no-dialog
      :model-value="saveLeave.saveLeaveDialog.value"
      :dialog-title="saveLeave.saveLeaveDialogTitle.value"
      :dialog-text="saveLeave.saveLeaveDialogText.value"
      @no="saveLeave.cancel()"
      @yes="saveLeave.leave()"
    />
    <v-row>
      <v-col class="d-flex align-center">
        <h1 class="mr-5">
          {{ isEditMode ? "Vorlage bearbeiten" : "Neuanlage" }}
        </h1>
        <info-dialog>
          <template #dialog-text>
            <markdown-renderer markdown-file-name="instruction_templates" />
          </template>
        </info-dialog>
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        <base-data-form
          ref="baseDataFormRef"
          v-model="currentBaseData"
          @valid-changed="updateIsValid"
          :limit-name="LimitConfiguration.limitName"
          :limit-groups="LimitConfiguration.limitGroups"
          :limit-committee-size="LimitConfiguration.limitCommitteeSize"
          :limit-votes="LimitConfiguration.limitVotes"
          :selected-base-data-name="
            isEditMode ? selectedBaseData?.name : undefined
          "
          :base-data-names="baseDataNames"
          :show-name-column="true"
        />
      </v-col>
    </v-row>
    <v-row justify="end">
      <v-btn
        size="default"
        variant="text"
        class="text-capitalize mx-2"
        :to="RouteNames.TEMPLATES"
      >
        {{ displayCancelButtonText }}
      </v-btn>
      <v-btn
        @click="updateOrCreateBaseData"
        size="default"
        :disabled="((!selectedBaseData || !dirty) && isEditMode) || !isValid"
        color="green-darken-2"
        variant="flat"
        class="text-capitalize mx-2"
      >
        {{ displayConfirmButtonText }}
      </v-btn>
    </v-row>
  </v-container>
</template>
<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";

import BaseDataForm from "@/components/basedata/BaseDataForm.vue";
import InfoDialog from "@/components/common/InfoDialog.vue";
import MarkdownRenderer from "@/components/common/MarkdownRenderer.vue";
import YesNoDialog from "@/components/common/YesNoDialog.vue";
import { useSaveLeave } from "@/composables/useSaveLeave.ts";
import { useTemplateData } from "@/composables/useTemplateData.ts";
import { RouteNames } from "@/plugins/router.ts";
import { useSnackbarStore } from "@/stores/snackbar.ts";
import { useTemplateDataStore } from "@/stores/templatedata.ts";
import { LimitConfiguration } from "@/utility/validation.ts";

const store = useTemplateDataStore();
const snackbar = useSnackbarStore();

const {
  selectedBaseData,
  baseDataNames,
  currentBaseData,
  updateIsValid,
  isDataEntered,
  baseDataFormRef,
  dirty,
  isValid,
  isEditMode,
} = useTemplateData();

const saveLeave = useSaveLeave(isDataEntered);

function updateBaseData() {
  if (currentBaseData.value && selectedBaseData.value) {
    const copy = JSON.parse(JSON.stringify(currentBaseData.value));
    store.updateBaseData(selectedBaseData.value.name, copy);
    snackbar.showMessage({
      message: `Die Vorlage '${selectedBaseData.value.name}' wurde aktualisiert.`,
    });
    selectedBaseData.value = copy;
  }
}

const router = useRouter();

function createBaseData(): boolean {
  const copy = JSON.parse(JSON.stringify(currentBaseData.value));

  if (store.baseDatas.some((data) => data.name === copy.name)) {
    snackbar.showMessage({
      message: `Die Vorlage '${copy.name}' existiert bereits.`,
    });
    return false;
  }

  store.addBaseData(copy);
  snackbar.showMessage({
    message: `Die Vorlage '${copy.name}' wurde angelegt.`,
  });
  selectedBaseData.value = copy;
  return true;
}

function updateOrCreateBaseData() {
  if (!isValid.value) return;

  if (isEditMode.value) {
    if (!selectedBaseData.value || !dirty.value) return;
    updateBaseData();
    void router.push({ name: RouteNames.DATA });
  } else if (createBaseData()) {
    void router.push({ name: RouteNames.TEMPLATES });
  }
}

const displayConfirmButtonText = computed(() =>
  isEditMode.value ? "Änderung speichern" : "Vorlage anlegen"
);

const displayCancelButtonText = computed(() =>
  isEditMode.value ? "Änderung abbrechen" : "Anlage abbrechen"
);
</script>
