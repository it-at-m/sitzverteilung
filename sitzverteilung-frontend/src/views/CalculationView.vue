<template>
  <v-container>
    <detail-dialog
      v-model="showDetailDialog"
      v-if="detailDialogMethod"
      :calculation-method="detailDialogMethod"
      :calculation-result="calculationResult"
      :target-size="currentBaseData.targetSize"
      :committee-size="currentBaseData.committeeSize"
    />
    <v-row>
      <v-col class="d-flex align-center">
        <h1 class="mr-5">Berechnung der Sitze</h1>
        <info-dialog>
          <template #dialog-text>
            <markdown-renderer markdown-file-name="instruction_calculation" />
          </template>
        </info-dialog>
      </v-col>
    </v-row>
    <v-toolbar class="my-4 py-2 px-3 bg-transparent">
      <v-row align="center">
        <v-col class="d-flex align-center">
          <template-data-autocomplete
            v-model="selectedBaseData"
            :limit-name="LimitConfiguration.limitName"
            :base-data-list="storedBaseData"
            variant="underlined"
          />
          <div class="d-flex align-center ml-auto">
          <v-btn
            variant="outlined"
            color="green"
            size="default"
            class="text-capitalize d-flex ml-5"
            :prepend-icon="mdiContentSave"
            :disabled="!isExpanded || !isValid"
            @click="createBaseData"
            text="Anlegen"
          />
          <v-btn
            @click="toggleExpansion()"
            :color="isExpanded ? 'red-darken-2' : 'green-darken-3'"
            variant="outlined"
            size="default"
            class="text-capitalize ml-5"
            :prepend-icon="isExpanded ? mdiClose : mdiContentSaveEdit"
            :text="isExpanded ? 'Schließen' : 'Ändern'"
          />
              <v-btn
                variant="outlined"
                color="light-blue-darken-3"
                size="default"
                class="text-capitalize mx-3"
                :prepend-icon="mdiShare"
                :disabled="!hasValidCalculationData"
                @click="share"
                text="Ergebnisse teilen"
              />
            <v-menu
                open-on-hover
            >
              <template v-slot:activator="{ props }">
                <v-btn
                    v-bind="props"
                    variant="flat"
                    color="light-blue-darken-3"
                    size="default"
                    class="text-capitalize mx-1"
                    :prepend-icon="mdiDownload"
                    :disabled="!hasValidCalculationData"
                    text="Download"
                />
              </template>
              <v-list>
                <v-list-item
                    v-for="(download, index) in downloads"
                    :key="index"
                    :value="index"
                    :prepend-icon="mdiDownload"
                    @click="handleDownload(index)"
                >
                  <v-list-item-title>{{ download }}</v-list-item-title>
                </v-list-item>
              </v-list>
            </v-menu>
          </div>
        </v-col>
      </v-row>
    </v-toolbar>
    <v-row v-if="isDataEntered && selectedBaseData">
      <v-col>
        <v-alert
          text="Die ursprünglichen Daten aus der gewählten Vorlage wurden verändert. Die Berechnung und das Teilen per Link basiert auf den geänderten Daten."
          type="info"
          variant="tonal"
        />
      </v-col>
    </v-row>
    <base-data-form
      class="mt-3"
      v-show="isExpanded"
      ref="baseDataFormRef"
      v-model="currentBaseData"
      @valid-changed="updateIsValid"
      :limit-name="LimitConfiguration.limitName"
      :limit-groups="LimitConfiguration.limitGroups"
      :limit-committee-size="LimitConfiguration.limitCommitteeSize"
      :limit-votes="LimitConfiguration.limitVotes"
      :selected-base-data-name="selectedBaseData?.name"
      :base-data-names="baseDataNames"
      :show-name-column="false"
      are-fields-required
    />
      <div class="d-flex align-center ga-2">
            <span class ="font-weight-bold px-4">
              Ausschussgröße:
            </span>
        <span>
              {{ currentBaseData.targetSize }}
            </span>
      </div>
    <result-table
      class="mt-2"
      :calculation-result="calculationResult"
      :show-seats="isCommitteeSizeEntered"
      @clicked-calculation-method="openDetailDialog"
      @clicked-download-result-pdf="downloadResultPdf"
      @clicked-download-all-pdfs="downloadAllPdfs"
    />
  </v-container>
</template>

<script setup lang="ts">
import type { BaseData } from "@/types/basedata/BaseData.ts";

import {
  mdiClose,
  mdiContentSave,
  mdiContentSaveEdit, mdiDownload,
  mdiShare,
} from "@mdi/js";
import { useToggle } from "@vueuse/core";
import { computed, nextTick, onMounted, ref, watch } from "vue";

import BaseDataForm from "@/components/basedata/BaseDataForm.vue";
import TemplateDataAutocomplete from "@/components/basedata/TemplateDataAutocomplete.vue";
import InfoDialog from "@/components/common/InfoDialog.vue";
import MarkdownRenderer from "@/components/common/MarkdownRenderer.vue";
import DetailDialog from "@/components/result/DetailDialog.vue";
import ResultTable from "@/components/result/ResultTable.vue";
import { useShareData } from "@/composables/useShareData.ts";
import { useTemplateData } from "@/composables/useTemplateData.ts";
import { useTemplateDataStore } from "@/stores/templatedata.ts";
import {
  AVAILABLE_METHODS,
  CalculationMethod,
} from "@/types/calculation/CalculationMethod.ts";
import { calculate } from "@/utility/calculator.ts";
import {
  generateAllPdfs,
  generateCalculationViewPDF,
} from "@/utility/pdfGeneration.ts";
import {
  isValidCalculationData,
  LimitConfiguration,
} from "@/utility/validation.ts";

const [isExpanded, toggleExpansion] = useToggle();

const {
  storedBaseData,
  selectedBaseData,
  baseDataNames,
  currentBaseData,
  updateIsValid,
  isDataEntered,
  isValid,
  baseDataFormRef,
} = useTemplateData();

const { share } = useShareData<BaseData>(
  false,
  currentBaseData,
  isValidCalculationData,
  currentBaseData,
  "Die Daten wurden erfolgreich aus dem Link übertragen."
);

const isAtLeastTwoGroups = computed(
  () => (currentBaseData.value?.groups?.length ?? 0) >= 2
);

const downloads = ["Übersicht-PDF", "Detail-PDFs"]

const hasValidCalculationData = computed(() => {
  return (
    isValid.value &&
    isAtLeastTwoGroups.value &&
    !!currentBaseData.value.targetSize
  );
});

const calculationResult = computed(() => {
  if (!hasValidCalculationData.value) {
    return undefined;
  }
  return calculate(currentBaseData.value);
});

const isCommitteeSizeEntered = computed(
  () => !!currentBaseData.value.committeeSize
);

onMounted(() => {
  baseDataFormRef?.value?.validateAllInputs();
});

watch(hasValidCalculationData, (isCalculationValid) => {
  if (isValid.value !== null && !isCalculationValid) {
    if (!isExpanded.value) {
      toggleExpansion();
    }
    nextTick(() => {
      baseDataFormRef?.value?.validateAllInputs();
    });
  }
});

const showDetailDialog = ref(false);
const detailDialogMethod = ref<CalculationMethod | null>(null);

function openDetailDialog(calculationMethod: CalculationMethod) {
  detailDialogMethod.value = calculationMethod;
  showDetailDialog.value = true;
}
watch(showDetailDialog, (isShown) => {
  if (!isShown) {
    detailDialogMethod.value = null;
  }
});

function downloadResultPdf() {
  if (calculationResult.value) {
    generateCalculationViewPDF(
      currentBaseData.value.targetSize,
      currentBaseData.value.committeeSize,
      calculationResult.value
    );
  }
}

function downloadAllPdfs() {
  if (calculationResult.value) {
    generateAllPdfs(
      currentBaseData.value.targetSize,
      currentBaseData.value.committeeSize,
      calculationResult.value,
      AVAILABLE_METHODS
    );
  }
}

const store = useTemplateDataStore();

function createBaseData() {
  if (!currentBaseData.value) {
    return;
  }

  const originalName = currentBaseData.value.name;
  const existingNames = new Set(
    storedBaseData.value.map((baseData) => baseData.name)
  );

  let copyName = `${originalName}`;

  while (existingNames.has(copyName)) {
    copyName = `${originalName} (Kopie)`;
  }

  const copy: BaseData = JSON.parse(
    JSON.stringify({
      ...currentBaseData.value,
      name: copyName,
    })
  );

  store.addBaseData(copy);
  selectedBaseData.value = copy;
}

const handleDownload = (index: number) => {
  if (index === 0) {
    downloadResultPdf();
  } else if (index === 1) {
        downloadAllPdfs();
    }
}
</script>
