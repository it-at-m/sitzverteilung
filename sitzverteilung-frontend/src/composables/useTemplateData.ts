import type { BaseData } from "@/types/basedata/BaseData.ts";

import { computed, ref, useTemplateRef, watch } from "vue";

import BaseDataForm from "@/components/basedata/BaseDataForm.vue";
import { useTemplateDataStore } from "@/stores/templatedata.ts";

export function useTemplateData() {
  const store = useTemplateDataStore();
  const storedBaseData = computed(() => store.baseDatas);

  const selectedBaseData = computed({
    get: () => store.selectedBaseData,
    set: (val) => store.updateSelectedBaseData(val),
  });

  const baseDataNames = computed(() =>
    storedBaseData.value.map((baseData) => baseData.name)
  );

  const currentBaseData = ref<BaseData>(getEmptyBaseData());
  const isValid = ref<boolean | null>(null);

  const isEditMode = computed({
    get: () => store.isEditMode,
    set: (val) => store.updateEditMode(val),
  });

  function updateIsValid(newIsValid: boolean | null) {
    if (newIsValid !== null) {
      isValid.value = newIsValid;
    }
  }

  const isBaseDataSelected = computed(() => !!selectedBaseData.value);

  const dirty = computed(
    () =>
      isBaseDataSelected.value &&
      JSON.stringify(currentBaseData.value) !==
        JSON.stringify(selectedBaseData.value)
  );

  const isDataEntered = computed(
    () =>
      dirty.value ||
      (!isBaseDataSelected.value &&
        JSON.stringify(currentBaseData.value) !==
          JSON.stringify(getEmptyBaseData()))
  );

  function getEmptyBaseData(): BaseData {
    return {
      name: "",
      committeeSize: undefined,
      targetSize: undefined,
      groups: [],
      unions: [],
    };
  }

  const baseDataFormRef =
    useTemplateRef<typeof BaseDataForm>("baseDataFormRef");

  watch(
    selectedBaseData,
    (newBaseData) => {
      if (!newBaseData) {
        reset();
      } else {
        currentBaseData.value = JSON.parse(JSON.stringify(newBaseData));
      }
    },
    { immediate: true }
  );

  function reset() {
    updateIsValid(false);
    baseDataFormRef.value?.reset();
    currentBaseData.value = getEmptyBaseData();
  }

  return {
    getEmptyBaseData,
    storedBaseData,
    selectedBaseData,
    baseDataNames,
    currentBaseData,
    isValid,
    updateIsValid,
    isBaseDataSelected,
    dirty,
    isDataEntered,
    baseDataFormRef,
    isEditMode,
    reset,
  };
}
