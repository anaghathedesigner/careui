import React from "react";

import { DentalChartTemplate } from "./dental-chart";
import { EncounterListTemplate } from "./encounter-list";
import { EncounterUpdatesTemplate } from "./encounter-updates";
import { MedicationRequestTemplate } from "./medication-request";
import { PatientUpdatesTemplate } from "./patient-updates";

export interface TemplateDef {
  /** Stable id used as the URL hash, e.g. `template-medication-request`. */
  id: string;
  title: string;
  description: string;
  /** Title is still used by the sidebar and breadcrumb; this only hides the page heading. */
  showTitle?: boolean;
  showDescription?: boolean;
  showSource?: boolean;
  /** Render edge-to-edge below the app header, without the centred padded wrapper. */
  fullBleed?: boolean;
  /** Path to the source file in the repo. */
  source: string;
  component: React.ComponentType;
}

export const TEMPLATES: TemplateDef[] = [
  {
    id: "template-encounter-list",
    title: "Encounter List",
    description:
      "A standalone Encounter page copy with static fixture data, local search behavior, and no backend or authentication dependencies.",
    showDescription: false,
    showSource: false,
    source: "src/components/templates/encounter-list.tsx",
    component: EncounterListTemplate,
  },
  {
    id: "template-encounter-updates",
    title: "Encounter Updates",
    description:
      "A standalone copy of the Encounter → Updates page with static fixture data: patient header, encounter history rail, quick actions, clinical lists and the summary side panel.",
    showDescription: false,
    showSource: false,
    source: "src/components/templates/encounter-updates.tsx",
    component: EncounterUpdatesTemplate,
  },
  {
    id: "template-patient-updates",
    title: "Patient Updates",
    description:
      "A standalone copy of the Patient → Updates page with static fixture data: patient header, tab strip, questionnaire response cards and the actions side panel.",
    showTitle: false,
    showDescription: false,
    showSource: false,
    fullBleed: true,
    source: "src/components/templates/patient-updates.tsx",
    component: PatientUpdatesTemplate,
  },
  {
    id: "template-dental-chart",
    title: "Dental Chart",
    description:
      "An interactive odontogram for recording tooth and surface findings across visits, dentitions, and treatment statuses.",
    source: "src/components/templates/dental-chart.tsx",
    component: DentalChartTemplate,
  },
  {
    id: "template-medication-request",
    title: "Medication Request",
    description:
      "An editable prescription grid built on the Data Table organism. Supports tapering doses, per-row notes, instructions, templates, and medication history.",
    source: "src/components/templates/medication-request.tsx",
    component: MedicationRequestTemplate,
  },
];

export function getTemplateById(id: string) {
  return TEMPLATES.find((template) => template.id === id);
}
