<template>
  <!-- Delete dialog -->
  <yes-no-dialog
    :model-value="isDeleteConfirmationShown"
    dialog-title="Vorlage löschen?"
    :dialog-text="`Wollen Sie die Vorlage '${selectedBaseData?.name ?? ''}' wirklich löschen?`"
    yes-text="Löschen"
    no-text="Abbrechen"
    yes-color="red"
    @no="hideDeleteConfirmation"
    @yes="deleteTemplate(selectedBaseData)"
  />
  <v-data-table
    :items="storedBaseData"
    :headers="headers as any"
    hide-default-footer
    disable-sort
    density="compact"
    items-per-page="-1"
  >
    <template #no-data>
      <div class="d-flex flex-column align-center pa-6">
        <span class="text-h4 font-weight-bold mb-4">
          Es wurden noch keine Vorlagen angelegt.
        </span>
        <v-btn
          text="+ Neue Vorlage anlegen"
          class="text-none"
          color="green-darken-1"
          variant="flat"
          :to="{ name: RouteNames.DATA }"
          @click="createNewTemplate"
        />
      </div>
    </template>
    <template #top>
      <v-toolbar
        density="compact"
        flat
        class="px-2"
      >
        <template #prepend>
          <p class="text-subtitle-1 font-weight-bold">Bestehende Vorlagen</p>
        </template>
        <v-btn
          text="+ Neue Vorlage anlegen"
          class="text-none"
          color="green-darken-1"
          variant="flat"
          :to="{ name: RouteNames.DATA }"
          @click="createNewTemplate"
        >
        </v-btn>
      </v-toolbar>
    </template>

    <template #header.name="{ column }">
      <div class="d-flex align-center">
        <v-icon
          :icon="mdiFileDocumentMultiple"
          class="mx-1"
        />
        <p>{{ column.title }}</p>
      </div>
    </template>

    <template #header.committeeSize="{ column }">
      <div class="d-flex align-center">
        <v-icon
          :icon="mdiAccountGroup"
          class="mx-1"
        />
        <p>{{ column.title }}</p>
      </div>
    </template>

    <template #header.targetSize="{ column }">
      <div class="d-flex align-center">
        <v-icon
          :icon="mdiAccountSwitch"
          class="mx-1"
        />
        <p>{{ column.title }}</p>
      </div>
    </template>
    <template #item.actions="{ item }">
      <v-tooltip
        text="Vorlage bearbeiten"
        location="top"
      >
        <template #activator="{ props }">
          <v-btn
            v-bind="props"
            :to="{ name: RouteNames.DATA }"
            @click="editCurrentTemplate(item)"
            :icon="mdiPencil"
            aria-label="Vorlage bearbeiten"
            size="small"
            color="black"
            variant="text"
          />
        </template>
      </v-tooltip>
      <v-tooltip
        text="Vorlage teilen"
        location="top"
      >
        <template #activator="{ props }">
          <v-btn
            v-bind="props"
            @click="shareTemplateData(item)"
            aria-label="Vorlage teilen"
            :icon="mdiShare"
            size="small"
            color="blue"
            variant="text"
          />
        </template>
      </v-tooltip>
      <v-tooltip
        text="Vorlage löschen"
        location="top"
      >
        <template #activator="{ props }">
          <v-btn
            v-bind="props"
            @click="showDeleteConfirmation(item)"
            aria-label="Vorlage löschen"
            :icon="mdiDelete"
            size="small"
            color="red"
            variant="text"
          />
        </template>
      </v-tooltip>
    </template>
  </v-data-table>
</template>

<script setup lang="ts">
import type { BaseData } from "@/types/basedata/BaseData.ts";

import {
  mdiAccountGroup,
  mdiAccountSwitch,
  mdiDelete,
  mdiFileDocumentMultiple,
  mdiPencil,
  mdiShare,
} from "@mdi/js";
import { computed, ref } from "vue";

import YesNoDialog from "@/components/common/YesNoDialog.vue";
import { useShareData } from "@/composables/useShareData.ts";
import { useTemplateData } from "@/composables/useTemplateData.ts";
import { RouteNames } from "@/plugins/router.ts";
import { useSnackbarStore } from "@/stores/snackbar.ts";
import { useTemplateDataStore } from "@/stores/templatedata.ts";
import { isValidBaseData } from "@/utility/validation.ts";

const headers = computed(() => [
  {
    title: "Vorlagenname",
    key: "name",
    width: 400,
  },
  {
    title: "Größe des Hauptorgans",
    key: "committeeSize",
    width: 200,
  },
  {
    title: "Ausschussgröße",
    key: "targetSize",
    width: 200,
  },
  { title: "Aktionen", key: "actions", align: "center", width: 300 },
]);

const { storedBaseData, selectedBaseData, currentBaseData, isEditMode } =
  useTemplateData();

const snackbar = useSnackbarStore();
const store = useTemplateDataStore();

const isDeleteConfirmationShown = ref(false);

function showDeleteConfirmation(baseData: BaseData) {
  selectedBaseData.value = baseData;
  isDeleteConfirmationShown.value = true;
}
function hideDeleteConfirmation() {
  isDeleteConfirmationShown.value = false;
}

function deleteTemplate(baseData: BaseData | null) {
  if (baseData != null) {
    hideDeleteConfirmation();
    store.deleteBaseData(baseData.name);
    selectedBaseData.value = null;
    snackbar.showMessage({
      message: `Die Vorlage '${baseData.name}' wurde gelöscht.`,
    });
  }
}

function shareTemplateData(baseData: BaseData) {
  selectedBaseData.value = null;
  isEditMode.value = false;
  selectedBaseData.value = baseData;
  share();
}

function editCurrentTemplate(baseData: BaseData) {
  selectedBaseData.value = baseData;
  isEditMode.value = true;
}

function createNewTemplate() {
  isEditMode.value = false;
  selectedBaseData.value = null;
}

const { share } = useShareData<BaseData>(
  true,
  selectedBaseData,
  isValidBaseData,
  currentBaseData,
  "Die Daten wurden aus dem Link übertragen. ACHTUNG: Erst nach dem Klick auf 'Anlegen' werden diese permanent gespeichert.",
  false
);
</script>
