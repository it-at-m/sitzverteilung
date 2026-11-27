<template>
  <v-container>
    <v-row>
          <v-col class="d-flex align-center">
            <h1 class="mr-5">Verwaltung der Vorlagen</h1>
            <info-dialog>
              <template #dialog-text>
                <markdown-renderer markdown-file-name="instruction_templates" />
              </template>
            </info-dialog>
      </v-col>
    </v-row>
    <v-row>
      <template-data-table>

      </template-data-table>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">

import InfoDialog from "@/components/common/InfoDialog.vue";
import MarkdownRenderer from "@/components/common/MarkdownRenderer.vue";
import TemplateDataTable from "@/components/basedata/templatedata/TemplateDataTable.vue";
</script>