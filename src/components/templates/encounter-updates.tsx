import {
  ArrowLeft,
  BadgeCheck,
  BedDouble,
  Building2,
  Calendar,
  ChartLine,
  Check,
  CheckIcon,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  ClipboardList,
  Eye,
  File,
  FileCheck,
  FileText,
  Filter,
  Folder,
  GitPullRequestArrow,
  HeartPulse,
  History,
  HistoryIcon,
  Home,
  LayoutDashboard,
  ListChecks,
  ListFilter,
  LoaderCircle,
  MapPin,
  MessageCircle,
  Microscope,
  Monitor,
  MoreVertical,
  NotebookPen,
  NotepadText,
  PanelsTopLeft,
  Pill,
  Scissors,
  Search,
  SquarePen,
  Stethoscope,
  Syringe,
  Tags,
  Users,
  Wheat,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { format } from "date-fns";
import { useMemo, useState } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Kbd } from "@/components/ui/kbd";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

type BadgeVariant = React.ComponentProps<typeof Badge>["variant"];

type EncounterStatus =
  | "planned"
  | "in_progress"
  | "on_hold"
  | "discharged"
  | "completed"
  | "cancelled";
type EncounterClass = "imp" | "amb" | "emer" | "obsenc";
type EncounterPriority = "routine" | "urgent" | "stat" | "elective";

interface CareTeamMember {
  id: string;
  name: string;
  role: string;
}

interface Tag {
  id: string;
  display: string;
  parent?: string;
  color: BadgeVariant;
}

interface Encounter {
  id: string;
  encounterClass: EncounterClass;
  status: EncounterStatus;
  priority: EncounterPriority;
  facility: string;
  location?: string;
  locationPath?: string[];
  periodStart: string;
  periodEnd?: string;
  careTeam: CareTeamMember[];
  tags: Tag[];
  organizations: string[];
  statusHistory: { status: EncounterStatus; movedAt: string }[];
  hospitalization?: {
    admitSource: string;
    dietPreference: string;
    reAdmission: boolean;
  };
  dischargeSummaryAdvice?: string;
  account?: {
    name: string;
    billingStatus: "open" | "closed";
    isPrimary: boolean;
  };
  createdBy: string;
  createdAt: string;
  updatedBy: string;
  updatedAt: string;
}

interface Allergy {
  id: string;
  allergen: string;
  category: "food" | "medication" | "environment" | "biologic";
  clinicalStatus: "active" | "inactive" | "resolved";
  criticality: "low" | "high" | "unable_to_assess";
  verification: "confirmed" | "unconfirmed" | "presumed" | "refuted";
  note?: string;
  reportedBy: string;
}

interface Symptom {
  id: string;
  symptom: string;
  severity: "mild" | "moderate" | "severe";
  status: "active" | "recurrence" | "resolved";
  onset: string;
  note?: string;
  reportedBy: string;
}

interface Diagnosis {
  id: string;
  diagnosis: string;
  status: "active" | "recurrence" | "resolved";
  verification: "confirmed" | "provisional" | "differential";
  onset: string;
  note?: string;
  reportedBy: string;
}

interface VitalRow {
  recordedAt: string;
  values: Record<string, string>;
}

interface QuestionnaireResponse {
  id: string;
  title: string;
  filedBy: string;
  filedAt: string;
  groups: { title: string; items: { question: string; answer: string }[] }[];
}

/* -------------------------------------------------------------------------- */
/*                               Display maps                                 */
/* -------------------------------------------------------------------------- */

const ENCOUNTER_STATUS_LABEL: Record<EncounterStatus, string> = {
  planned: "Planned",
  in_progress: "In Progress",
  on_hold: "On Hold",
  discharged: "Discharged",
  completed: "Completed",
  cancelled: "Cancelled",
};

const ENCOUNTER_STATUS_COLORS: Record<EncounterStatus, BadgeVariant> = {
  planned: "blue",
  in_progress: "yellow",
  on_hold: "orange",
  discharged: "primary",
  completed: "green",
  cancelled: "destructive",
};

const ENCOUNTER_STATUS_ICONS: Record<EncounterStatus, LucideIcon> = {
  planned: Calendar,
  in_progress: LoaderCircle,
  on_hold: History,
  discharged: Home,
  completed: BadgeCheck,
  cancelled: History,
};

const ENCOUNTER_CLASS_LABEL: Record<EncounterClass, string> = {
  imp: "Inpatient (IP)",
  amb: "Outpatient (OP)",
  emer: "Emergency",
  obsenc: "Observation",
};

const ENCOUNTER_PRIORITY_LABEL: Record<EncounterPriority, string> = {
  routine: "Routine",
  urgent: "Urgent",
  stat: "Stat",
  elective: "Elective",
};

const ENCOUNTER_PRIORITY_COLORS: Record<EncounterPriority, BadgeVariant> = {
  routine: "blue",
  urgent: "orange",
  stat: "destructive",
  elective: "indigo",
};

const CLINICAL_STATUS_COLORS: Record<string, BadgeVariant> = {
  active: "green",
  inactive: "neutral",
  resolved: "blue",
  recurrence: "orange",
};

const CRITICALITY_COLORS: Record<string, BadgeVariant> = {
  low: "yellow",
  high: "destructive",
  unable_to_assess: "neutral",
};

const VERIFICATION_COLORS: Record<string, BadgeVariant> = {
  confirmed: "green",
  unconfirmed: "yellow",
  presumed: "orange",
  refuted: "destructive",
  provisional: "yellow",
  differential: "indigo",
};

const SEVERITY_COLORS: Record<string, BadgeVariant> = {
  mild: "yellow",
  moderate: "orange",
  severe: "destructive",
};

const humanize = (value: string) =>
  value.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

/* -------------------------------------------------------------------------- */
/*                                  Fixtures                                  */
/* -------------------------------------------------------------------------- */

const PATIENT = {
  id: "fa902767-314c-4ee3-b59f-6234c1b1d413",
  name: "Harikrishnan Padmanabhan Nair",
  age: "54 years",
  gender: "Male",
  phone: "+91 98470 12345",
  bloodGroup: "B Positive",
  bloodGroupShort: "B+",
  identifiers: [
    { label: "CARE ID", value: "ADM-004311" },
    { label: "ABHA", value: "91-2345-6789-0123" },
    { label: "MRN", value: "MRN-2024-08817" },
    { label: "Aadhaar", value: "XXXX-XXXX-4521" },
    { label: "Passport", value: "N8204517" },
    { label: "Insurance", value: "INS-7731-0092" },
    { label: "Ration card", value: "KL-TVM-554132" },
  ],
  tags: [
    { id: "pt1", display: "Chronic", color: "purple" as BadgeVariant },
    {
      id: "pt2",
      display: "Diabetic",
      parent: "Chronic",
      color: "pink" as BadgeVariant,
    },
    { id: "pt3", display: "Fall risk", color: "orange" as BadgeVariant },
  ],
  address: "Kanjirappally, Kottayam, Kerala",
};

const DR_MEERA: CareTeamMember = {
  id: "u1",
  name: "Dr. Meera Krishnan",
  role: "Attending Physician",
};
const DR_ARJUN: CareTeamMember = {
  id: "u2",
  name: "Dr. Arjun Menon",
  role: "Resident Doctor",
};
const NURSE_LIJA: CareTeamMember = {
  id: "u3",
  name: "Lija Thomas",
  role: "Staff Nurse",
};
const NURSE_ANU: CareTeamMember = {
  id: "u4",
  name: "Anu George",
  role: "Staff Nurse",
};
const DR_SANJAY: CareTeamMember = {
  id: "u5",
  name: "Dr. Sanjay Pillai",
  role: "Consultant Cardiologist",
};

const PRIMARY_ENCOUNTER: Encounter = {
  id: "4311890e-7afd-4d91-a08f-6e0b6986bccd",
  encounterClass: "imp",
  status: "in_progress",
  priority: "urgent",
  facility: "Ohc Medical Centre",
  location: "Bed 12",
  locationPath: ["Main Block", "Ward 3B", "Bed 12"],
  periodStart: "2026-11-18T09:20:00",
  careTeam: [DR_MEERA, DR_ARJUN, NURSE_LIJA, NURSE_ANU],
  tags: [
    { id: "et1", display: "Post-op", color: "indigo" },
    {
      id: "et2",
      display: "Isolation",
      parent: "Infection control",
      color: "red",
    },
  ],
  organizations: ["General Medicine", "Cardiology"],
  statusHistory: [
    { status: "planned", movedAt: "2026-11-17T16:40:00" },
    { status: "in_progress", movedAt: "2026-11-18T09:20:00" },
  ],
  hospitalization: {
    admitSource: "Emergency department",
    dietPreference: "Diabetic",
    reAdmission: true,
  },
  account: {
    name: "Harikrishnan – IP Account",
    billingStatus: "open",
    isPrimary: true,
  },
  createdBy: "Dr. Arjun Menon",
  createdAt: "2026-11-17T16:40:00",
  updatedBy: "Lija Thomas",
  updatedAt: "2026-11-25T18:05:00",
};

const PAST_ENCOUNTERS: Encounter[] = [
  {
    id: "enc-2026-02",
    encounterClass: "amb",
    status: "completed",
    priority: "routine",
    facility: "Ohc Medical Centre",
    location: "OPD Room 4",
    locationPath: ["Main Block", "OPD", "Room 4"],
    periodStart: "2026-09-02T10:15:00",
    periodEnd: "2026-09-02T11:00:00",
    careTeam: [DR_SANJAY],
    tags: [{ id: "et3", display: "Follow-up", color: "blue" }],
    organizations: ["Cardiology"],
    statusHistory: [
      { status: "planned", movedAt: "2026-08-28T12:00:00" },
      { status: "in_progress", movedAt: "2026-09-02T10:15:00" },
      { status: "completed", movedAt: "2026-09-02T11:00:00" },
    ],
    account: {
      name: "Harikrishnan – OP Account",
      billingStatus: "closed",
      isPrimary: false,
    },
    createdBy: "Front Desk",
    createdAt: "2026-08-28T12:00:00",
    updatedBy: "Dr. Sanjay Pillai",
    updatedAt: "2026-09-02T11:00:00",
  },
  {
    id: "enc-2026-01",
    encounterClass: "emer",
    status: "discharged",
    priority: "stat",
    facility: "Ohc Medical Centre",
    location: "ER Bay 2",
    locationPath: ["Main Block", "Emergency", "Bay 2"],
    periodStart: "2026-03-14T22:10:00",
    periodEnd: "2026-03-16T13:30:00",
    careTeam: [DR_MEERA, NURSE_ANU],
    tags: [],
    organizations: ["Emergency Medicine"],
    statusHistory: [
      { status: "in_progress", movedAt: "2026-03-14T22:10:00" },
      { status: "discharged", movedAt: "2026-03-16T13:30:00" },
    ],
    dischargeSummaryAdvice:
      "Continue Metformin 500 mg twice daily.\nReview in Cardiology OPD after two weeks.\nReport immediately if chest pain or breathlessness recurs.",
    createdBy: "Dr. Meera Krishnan",
    createdAt: "2026-03-14T22:10:00",
    updatedBy: "Dr. Meera Krishnan",
    updatedAt: "2026-03-16T13:30:00",
  },
  {
    id: "enc-2025-01",
    encounterClass: "amb",
    status: "completed",
    priority: "routine",
    facility: "District Hospital, Kottayam",
    periodStart: "2025-07-21T09:00:00",
    periodEnd: "2025-07-21T09:40:00",
    careTeam: [],
    tags: [],
    organizations: ["General Medicine"],
    statusHistory: [{ status: "completed", movedAt: "2025-07-21T09:40:00" }],
    createdBy: "Dr. Rekha Nair",
    createdAt: "2025-07-21T09:00:00",
    updatedBy: "Dr. Rekha Nair",
    updatedAt: "2025-07-21T09:40:00",
  },
];

const ALL_ENCOUNTERS = [PRIMARY_ENCOUNTER, ...PAST_ENCOUNTERS];

const ALLERGIES: Allergy[] = [
  {
    id: "a1",
    allergen: "Penicillin",
    category: "medication",
    clinicalStatus: "active",
    criticality: "high",
    verification: "confirmed",
    note: "Developed generalised urticaria and facial swelling within 20 minutes of first dose in 2019.",
    reportedBy: "Dr. Meera Krishnan",
  },
  {
    id: "a2",
    allergen: "Shellfish",
    category: "food",
    clinicalStatus: "active",
    criticality: "low",
    verification: "confirmed",
    reportedBy: "Lija Thomas",
  },
  {
    id: "a3",
    allergen: "House dust mite",
    category: "environment",
    clinicalStatus: "inactive",
    criticality: "unable_to_assess",
    verification: "unconfirmed",
    reportedBy: "Dr. Arjun Menon",
  },
];

const SYMPTOMS: Symptom[] = [
  {
    id: "s1",
    symptom: "Chest pain",
    severity: "severe",
    status: "active",
    onset: "2026-11-17",
    note: "Retrosternal, radiating to left arm. Worsens on exertion.",
    reportedBy: "Dr. Arjun Menon",
  },
  {
    id: "s2",
    symptom: "Shortness of breath",
    severity: "moderate",
    status: "active",
    onset: "2026-11-17",
    reportedBy: "Dr. Arjun Menon",
  },
  {
    id: "s3",
    symptom: "Fever",
    severity: "mild",
    status: "resolved",
    onset: "2026-11-19",
    reportedBy: "Lija Thomas",
  },
];

const DIAGNOSES: Diagnosis[] = [
  {
    id: "d1",
    diagnosis: "Acute coronary syndrome, unspecified",
    status: "active",
    verification: "confirmed",
    onset: "2026-11-18",
    reportedBy: "Dr. Meera Krishnan",
  },
  {
    id: "d2",
    diagnosis: "Type 2 diabetes mellitus with hyperglycaemia",
    status: "active",
    verification: "confirmed",
    onset: "2021-04-02",
    note: "HbA1c 8.9% on admission.",
    reportedBy: "Dr. Meera Krishnan",
  },
  {
    id: "d3",
    diagnosis: "Community-acquired pneumonia",
    status: "active",
    verification: "provisional",
    onset: "2026-11-19",
    reportedBy: "Dr. Arjun Menon",
  },
];

const VITAL_CODES = [
  "Temperature",
  "Pulse",
  "Resp. rate",
  "SpO₂",
  "BP (sys/dia)",
];

const VITALS: VitalRow[] = [
  {
    recordedAt: "2026-11-25T18:00:00",
    values: {
      Temperature: "98.4 °F",
      Pulse: "88 bpm",
      "Resp. rate": "18 /min",
      "SpO₂": "96 %",
      "BP (sys/dia)": "132 / 84",
    },
  },
  {
    recordedAt: "2026-11-25T12:00:00",
    values: {
      Temperature: "98.9 °F",
      Pulse: "94 bpm",
      "Resp. rate": "20 /min",
      "SpO₂": "95 %",
      "BP (sys/dia)": "138 / 88",
    },
  },
  {
    recordedAt: "2026-11-25T06:00:00",
    values: {
      Temperature: "99.6 °F",
      Pulse: "102 bpm",
      "Resp. rate": "22 /min",
      "SpO₂": "93 %",
      "BP (sys/dia)": "146 / 92",
    },
  },
  {
    recordedAt: "2026-11-24T22:00:00",
    values: {
      Temperature: "100.2 °F",
      Pulse: "108 bpm",
      "Resp. rate": "24 /min",
      "SpO₂": "92 %",
      "BP (sys/dia)": "150 / 94",
    },
  },
];

const QUESTIONNAIRE_RESPONSES: QuestionnaireResponse[] = [
  {
    id: "q1",
    title: "Nursing Assessment",
    filedBy: "Lija Thomas",
    filedAt: "2026-11-25T18:05:00",
    groups: [
      {
        title: "General",
        items: [
          { question: "Level of consciousness", answer: "Alert and oriented" },
          { question: "Pain score (0–10)", answer: "3" },
          { question: "Mobility", answer: "Ambulant with support" },
        ],
      },
      {
        title: "Skin & Lines",
        items: [
          {
            question: "Pressure injury risk (Braden)",
            answer: "17 – Mild risk",
          },
          { question: "IV cannula site", answer: "Left forearm, no phlebitis" },
        ],
      },
    ],
  },
  {
    id: "q2",
    title: "Daily Progress Note",
    filedBy: "Dr. Arjun Menon",
    filedAt: "2026-11-25T09:30:00",
    groups: [
      {
        title: "Assessment",
        items: [
          {
            question: "Subjective",
            answer: "Chest pain reduced. Slept well. Mild cough persists.",
          },
          {
            question: "Objective",
            answer:
              "Afebrile since morning. Chest – bilateral basal crepitations.",
          },
          {
            question: "Plan",
            answer:
              "Continue IV antibiotics. Repeat ECG and troponin. Cardiology review today.",
          },
        ],
      },
    ],
  },
  {
    id: "q3",
    title: "Admission Questionnaire",
    filedBy: "Dr. Arjun Menon",
    filedAt: "2026-11-18T09:45:00",
    groups: [
      {
        title: "History",
        items: [
          {
            question: "Presenting complaint",
            answer: "Chest pain and breathlessness since previous night",
          },
          {
            question: "Past medical history",
            answer: "Type 2 DM (5 yrs), Hypertension (3 yrs)",
          },
          { question: "Smoking", answer: "Ex-smoker, quit 2018" },
        ],
      },
    ],
  },
];

const FAVOURITE_FORMS = [
  "Nursing Assessment",
  "Daily Progress Note",
  "Fluid Balance Chart",
  "Pain Assessment",
];

const DISCHARGE_TEMPLATES = [
  "Discharge Summary – IP",
  "Death Summary",
  "Transfer Summary",
];

interface Procedure {
  id: string;
  procedure: string;
  status: "completed" | "in_progress" | "preparation";
  performedOn: string;
  performedBy: string;
  note?: string;
}

const PROCEDURES: Procedure[] = [
  {
    id: "p1",
    procedure: "Coronary angiography",
    status: "completed",
    performedOn: "2026-11-19T11:30:00",
    performedBy: "Dr. Sanjay Pillai",
    note: "Right radial access. Single-vessel disease, 80% proximal LAD stenosis.",
  },
  {
    id: "p2",
    procedure: "Central venous catheter insertion",
    status: "completed",
    performedOn: "2026-11-18T10:05:00",
    performedBy: "Dr. Arjun Menon",
  },
];

const PROCEDURE_STATUS_COLORS: Record<Procedure["status"], BadgeVariant> = {
  completed: "green",
  in_progress: "yellow",
  preparation: "blue",
};

interface EncounterTabDef {
  key: string;
  label: string;
  icon: LucideIcon;
  shortcut?: string;
}

const ENCOUNTER_TABS: EncounterTabDef[] = [
  { key: "updates", label: "Updates", icon: PanelsTopLeft },
  { key: "responses", label: "Responses", icon: MessageCircle },
  { key: "observations", label: "Observations", icon: Eye },
  { key: "medications", label: "Medications", icon: Pill },
  { key: "immunizations", label: "Immunizations", icon: Syringe },
  { key: "referrals", label: "Referrals", icon: GitPullRequestArrow },
  { key: "service_requests", label: "Service Requests", icon: ListChecks },
  { key: "diagnostic_reports", label: "Diagnostic Reports", icon: FileText },
  { key: "plots", label: "Plots", icon: ChartLine },
  { key: "files", label: "Files", icon: Folder },
  { key: "notes", label: "Notes", icon: File },
  { key: "devices", label: "Devices", icon: Monitor },
  { key: "consents", label: "Consents", icon: FileCheck },
];

type EncounterTabKey = (typeof ENCOUNTER_TABS)[number]["key"];

const WORKSPACES = [
  {
    id: "standard",
    name: "Standard",
    description: "The default encounter screens.",
  },
  {
    id: "icu",
    name: "ICU round",
    description: "Vitals, observations and medications first.",
  },
  {
    id: "opd",
    name: "OPD quick view",
    description: "Lean layout for outpatient visits.",
  },
];

/* -------------------------------------------------------------------------- */
/*                              Shared primitives                             */
/* -------------------------------------------------------------------------- */

function TagBadge({
  tag,
  hierarchy = false,
}: {
  tag: Tag;
  hierarchy?: boolean;
}) {
  return (
    <Badge variant={tag.color} size="sm" className="capitalize">
      {hierarchy && tag.parent ? `${tag.parent} › ${tag.display}` : tag.display}
    </Badge>
  );
}

function UserAvatar({
  name,
  className,
  shape = "circle",
  textClassName = "text-xs",
}: {
  name: string;
  className?: string;
  shape?: React.ComponentProps<typeof Avatar>["shape"];
  textClassName?: string;
}) {
  return (
    <Avatar className={className} shape={shape}>
      <AvatarFallback
        color="primary"
        className={cn("font-semibold", textClassName)}
      >
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}

function PeriodLabel({
  encounter,
  year = false,
}: {
  encounter: Encounter;
  year?: boolean;
}) {
  const fmt = year ? "dd MMM yyyy" : "dd MMM";
  return (
    <span className="whitespace-nowrap">
      {format(new Date(encounter.periodStart), fmt)}
      {encounter.periodEnd
        ? ` - ${format(new Date(encounter.periodEnd), fmt)}`
        : " - Ongoing"}
    </span>
  );
}

function StatusBadge({ encounter }: { encounter: Encounter }) {
  const Icon = ENCOUNTER_STATUS_ICONS[encounter.status];
  return (
    <Popover>
      <PopoverTrigger asChild nativeButton={false}>
        <Badge
          variant={ENCOUNTER_STATUS_COLORS[encounter.status]}
          size="sm"
          className="cursor-pointer"
        >
          <Icon />
          {ENCOUNTER_STATUS_LABEL[encounter.status]}
          <ChevronDown className="opacity-50" />
        </Badge>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-2">
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Status history</h4>
          {encounter.statusHistory.map((entry) => (
            <div
              key={entry.movedAt}
              className="flex items-center gap-2 text-sm"
            >
              <span className="text-gray-500">
                {format(new Date(entry.movedAt), "dd MMM yyyy, hh:mm a")}
              </span>
              <span className="font-medium">
                {ENCOUNTER_STATUS_LABEL[entry.status]}
              </span>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function SummaryEmptyState({ message }: { message: string }) {
  return (
    <Empty className="gap-1 p-3">
      <EmptyHeader className="gap-1">
        <EmptyMedia className="mb-0 text-gray-500">
          <ListFilter className="size-4" />
        </EmptyMedia>
        <EmptyTitle className="text-sm font-normal text-gray-500">
          {message}
        </EmptyTitle>
      </EmptyHeader>
    </Empty>
  );
}

/** Upstream "panel" header: short uppercase title with optional trailing actions. */
function PanelHeader({
  title,
  action,
  className,
}: {
  title: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-11 items-center justify-between gap-2 border-b border-gray-200 px-3 py-1",
        className
      )}
    >
      <span className="min-w-0 text-sm font-bold tracking-wide [overflow-wrap:anywhere] text-gray-600 uppercase">
        {title}
      </span>
      {action && <div className="flex shrink-0">{action}</div>}
    </div>
  );
}

/** White panel card used throughout the summary panel (matches the live page). */
function SummaryCard({
  title,
  action,
  children,
  footer,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className="w-full min-w-0 rounded-sm border border-gray-200 bg-white"
    >
      <PanelHeader title={title} action={action} />
      <div className="p-3">{children}</div>
      {footer && <div className="px-3 pb-3">{footer}</div>}
    </section>
  );
}

function EditIconButton({ label }: { label: string }) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      className="no-underline"
    >
      <SquarePen className="text-gray-950" strokeWidth={1.5} />
    </Button>
  );
}

/* -------------------------------------------------------------------------- */
/*                               Patient header                               */
/* -------------------------------------------------------------------------- */

function PatientInfoPopover() {
  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex items-center gap-3">
        <UserAvatar
          name={PATIENT.name}
          className="size-12"
          shape="squircle"
          textClassName="text-lg"
        />
        <div className="min-w-0">
          <div className="truncate text-base font-semibold">{PATIENT.name}</div>
          <div className="text-gray-700">
            {PATIENT.age}, {PATIENT.gender}
          </div>
        </div>
      </div>
      <Separator />
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
        <dt className="text-gray-600">Phone</dt>
        <dd className="font-medium">{PATIENT.phone}</dd>
        <dt className="text-gray-600">Blood group</dt>
        <dd className="font-medium">{PATIENT.bloodGroup}</dd>
        <dt className="text-gray-600">Address</dt>
        <dd className="font-medium">{PATIENT.address}</dd>
        {PATIENT.identifiers.map((identifier) => (
          <div key={identifier.label} className="contents">
            <dt className="text-gray-600">{identifier.label}</dt>
            <dd className="font-medium">{identifier.value}</dd>
          </div>
        ))}
      </dl>
      <Button variant="outline" size="sm" className="w-full">
        View patient profile
      </Button>
    </div>
  );
}

function Dot() {
  return (
    <span aria-hidden="true" className="text-gray-300">
      ·
    </span>
  );
}

const VISIBLE_IDENTIFIER_COUNT = 3;

/** Mirrors upstream PatientHeader variant="encounter". */
function PatientHeader() {
  const visibleIdentifiers = PATIENT.identifiers.slice(
    0,
    VISIBLE_IDENTIFIER_COUNT,
  );
  const hiddenIdentifiers = PATIENT.identifiers.slice(
    VISIBLE_IDENTIFIER_COUNT,
  );

  return (
    <div className="min-w-0 flex-1">
      <div className="flex min-w-0 items-start gap-3">
        <UserAvatar
          name={PATIENT.name}
          className="size-[50px]"
          shape="squircle"
          textClassName="text-base"
        />
        <div className="min-w-0 flex-1">
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="hover:bg-soft-background active:bg-soft-background focus-visible:ring-ring flex max-w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-sm text-left focus-visible:ring-2 focus-visible:outline-none"
              >
                <span className="text-foreground text-base font-semibold wrap-anywhere underline underline-offset-2">
                  {PATIENT.name}
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className="text-muted-foreground size-4 shrink-0"
                />
              </button>
            </PopoverTrigger>
            <PopoverContent side="bottom" align="start" className="w-96 p-4">
              <PatientInfoPopover />
            </PopoverContent>
          </Popover>
          <div className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-600">
            <span>{PATIENT.age}</span>
            <Dot />
            <span>{PATIENT.gender}</span>
            <Dot />
            <Badge
              variant="neutral"
              title={`Blood group: ${PATIENT.bloodGroup}`}
              className="rounded-xs border-0 bg-transparent px-0.5 py-0 font-mono leading-4 font-normal whitespace-nowrap"
            >
              {PATIENT.bloodGroupShort}
            </Badge>
          </div>
        </div>
      </div>
      <dl className="mt-4 flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-1 text-xs">
        {visibleIdentifiers.map((identifier) => (
          <div
            key={identifier.label}
            className="flex min-w-0 flex-wrap items-baseline gap-x-1"
          >
            <dt className="text-gray-500">{identifier.label}:</dt>
            <dd className="font-medium wrap-anywhere text-gray-700">
              {identifier.value}
            </dd>
          </div>
        ))}
        {hiddenIdentifiers.length > 0 && (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="link"
                size="sm"
                className="h-auto px-0 text-sm font-semibold text-gray-950 underline underline-offset-2 hover:text-gray-700 md:h-auto"
              >
                +{hiddenIdentifiers.length} more
              </Button>
            </PopoverTrigger>
            <PopoverContent
              side="bottom"
              align="start"
              className="w-auto rounded-sm p-4"
            >
              <dl className="flex flex-col gap-4 text-xs">
                {hiddenIdentifiers.map((identifier) => (
                  <div
                    key={identifier.label}
                    className="flex items-baseline gap-x-1"
                  >
                    <dt className="text-gray-500">{identifier.label}:</dt>
                    <dd className="font-medium wrap-anywhere text-gray-700">
                      {identifier.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </PopoverContent>
          </Popover>
        )}
      </dl>
    </div>
  );
}

function PatientTagsRow() {
  return (
    <div className="flex min-w-0 flex-row flex-wrap items-baseline gap-x-2 gap-y-1">
      <span className="shrink-0 text-xs font-normal text-gray-500">
        Patient tags:
      </span>
      <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
        {PATIENT.tags.map((tag) => (
          <TagBadge key={tag.id} tag={tag} hierarchy />
        ))}
      </div>
    </div>
  );
}

const ENCOUNTER_ACTIONS = [
  {
    group: "Clinical",
    items: [
      "Add allergy",
      "Add symptom",
      "Add diagnosis",
      "Add medication",
      "Request service",
      "Fill a form",
    ],
  },
  {
    group: "Encounter",
    items: [
      "Update encounter",
      "Update location",
      "Manage care team",
      "Update department",
      "Manage consents",
      "Mark as completed",
    ],
  },
  {
    group: "Navigate",
    items: [
      "Patient home",
      "Clinical history",
      "Print prescription",
      "Discharge summary",
    ],
  },
];

function EncounterActionsButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        size="sm"
        className="h-auto min-h-11 min-w-0 flex-1 rounded-lg px-3 text-sm font-medium whitespace-normal shadow-none @min-[28rem]/encounter-header:min-h-9 @min-[28rem]/encounter-header:flex-none"
        onClick={() => setOpen(true)}
      >
        Encounter Actions
        <Kbd variant="primary" className="ml-1 hidden sm:inline-flex">
          ⌘K
        </Kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Encounter actions"
        description="Search actions"
      >
        <CommandInput placeholder="Type an action or search…" />
        <CommandList>
          <CommandEmpty>No actions found.</CommandEmpty>
          {ENCOUNTER_ACTIONS.map((group) => (
            <CommandGroup key={group.group} heading={group.group}>
              {group.items.map((item) => (
                <CommandItem key={item} onSelect={() => setOpen(false)}>
                  {item}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                 Top bar: back + workspace picker (upstream)                */
/* -------------------------------------------------------------------------- */

function WorkspacePicker() {
  const [open, setOpen] = useState(false);
  const [workspaceId, setWorkspaceId] = useState("standard");
  const current = WORKSPACES.find((w) => w.id === workspaceId) ?? WORKSPACES[0];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="xs"
          title={current.name}
          className="min-h-11 max-w-full min-w-0 shrink justify-start gap-2 rounded-lg border-gray-200 bg-white pr-2 pl-1.5 text-sm font-normal tracking-normal text-gray-700 shadow-none md:min-h-8"
        >
          <span
            aria-hidden="true"
            className="bg-primary-50 text-primary-700 grid size-6 shrink-0 place-items-center rounded-md md:size-5"
          >
            <LayoutDashboard className="size-3.5" />
          </span>
          <span className="min-w-0 truncate font-semibold text-gray-900">
            {current.name}
          </span>
          <ChevronsUpDown
            aria-hidden="true"
            className="size-3.5 shrink-0 text-gray-400"
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-80 max-w-[calc(100vw-2rem)] gap-0 overflow-hidden p-0"
      >
        <div className="flex items-start gap-2.5 border-b bg-gray-50/70 px-3 py-3">
          <span
            aria-hidden="true"
            className="bg-primary-100 text-primary-700 grid size-8 shrink-0 place-items-center rounded-lg"
          >
            <LayoutDashboard className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-500">
              Encounter workspace
            </p>
            <h2 className="mt-0.5 text-sm font-semibold break-words text-gray-900">
              {current.name}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Applies to all encounters you open.
            </p>
          </div>
        </div>
        <Command>
          <CommandInput placeholder="Search workspaces…" />
          <CommandList>
            <CommandEmpty>No workspaces found.</CommandEmpty>
            <CommandGroup>
              {WORKSPACES.map((workspace) => (
                <CommandItem
                  key={workspace.id}
                  value={workspace.id}
                  keywords={[workspace.name, workspace.description]}
                  onSelect={() => {
                    setWorkspaceId(workspace.id);
                    setOpen(false);
                  }}
                  className="items-start gap-2 px-3 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium break-words">
                      {workspace.name}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs break-words text-gray-600">
                      {workspace.description}
                    </p>
                  </div>
                  {workspace.id === workspaceId && (
                    <Check className="text-primary-600 mt-0.5 size-4" />
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

/* -------------------------------------------------------------------------- */
/*               Encounter details strip (upstream EncounterDetailsHeader)    */
/* -------------------------------------------------------------------------- */

function EncounterDetailsStrip({
  encounter,
  isHistorical,
  onReturnToCurrent,
}: {
  encounter: Encounter;
  isHistorical: boolean;
  onReturnToCurrent: () => void;
}) {
  const showFacility =
    isHistorical || encounter.facility !== PRIMARY_ENCOUNTER.facility;
  const periodLabel = [
    format(new Date(encounter.periodStart), "dd MMM"),
    encounter.periodEnd
      ? format(new Date(encounter.periodEnd), "dd MMM")
      : "Ongoing",
  ].join(" – ");

  return (
    <section
      aria-label="Encounter"
      className={cn(
        "rounded-sm border px-3 py-2",
        isHistorical
          ? "border-amber-300 bg-amber-50"
          : "border-gray-200 bg-white"
      )}
    >
      {isHistorical && (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-2">
          <span
            role="status"
            className="flex items-center gap-2 text-sm font-semibold text-amber-900"
          >
            <History aria-hidden="true" className="size-4 shrink-0" />
            Viewing another encounter
          </span>
          <Button
            type="button"
            variant="outline"
            size="xs"
            className="h-8 border-amber-300 bg-white px-2.5 text-xs text-amber-950 shadow-xs hover:border-amber-400 hover:bg-amber-100"
            onClick={onReturnToCurrent}
          >
            <ArrowLeft aria-hidden="true" />
            Back to current encounter
          </Button>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-base font-semibold text-gray-950">
          {ENCOUNTER_CLASS_LABEL[encounter.encounterClass]}
        </span>
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[15px] text-gray-600">
          {showFacility && (
            <span className="wrap-anywhere">{encounter.facility}</span>
          )}
          {encounter.location && (
            <>
              {showFacility && <Dot />}
              <span className="wrap-anywhere">{encounter.location}</span>
            </>
          )}
          {(showFacility || encounter.location) && (
            <span aria-hidden="true" className="h-5 w-px bg-gray-300" />
          )}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                type="button"
                size="xs"
                className="h-auto rounded-sm p-0 text-left text-[15px] font-normal tracking-normal text-gray-600 no-underline underline-offset-4 hover:bg-transparent hover:underline"
              >
                {periodLabel}
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              className="w-auto max-w-[calc(100vw-2rem)]"
            >
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-gray-500">Start date</dt>
                  <dd className="font-medium text-gray-950">
                    {format(
                      new Date(encounter.periodStart),
                      "dd MMM yyyy, hh:mm a"
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-gray-500">End date</dt>
                  <dd className="font-medium text-gray-950">
                    {encounter.periodEnd
                      ? format(
                          new Date(encounter.periodEnd),
                          "dd MMM yyyy, hh:mm a"
                        )
                      : "Ongoing"}
                  </dd>
                </div>
              </dl>
            </PopoverContent>
          </Popover>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge encounter={encounter} />
          <Badge
            variant={ENCOUNTER_PRIORITY_COLORS[encounter.priority]}
            className="min-h-7 px-2"
          >
            {ENCOUNTER_PRIORITY_LABEL[encounter.priority]}
          </Badge>
        </div>
        <Button
          variant="outline"
          size="xs"
          className="ml-auto h-8 shrink-0 rounded-lg border-gray-300 bg-white px-3 text-gray-950 shadow-none hover:bg-gray-50"
        >
          <SquarePen aria-hidden="true" className="size-4" strokeWidth={1.75} />
          Edit
        </Button>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                          Encounter history (rail)                          */
/* -------------------------------------------------------------------------- */

function EncounterDetailsHoverCard({ encounter }: { encounter: Encounter }) {
  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between border-b border-gray-100 p-4">
        <div className="flex flex-col gap-1">
          <span className="text-base font-semibold">
            {ENCOUNTER_CLASS_LABEL[encounter.encounterClass]}
          </span>
          <Badge variant={ENCOUNTER_STATUS_COLORS[encounter.status]} size="sm">
            {ENCOUNTER_STATUS_LABEL[encounter.status]}
          </Badge>
        </div>
        <div className="flex items-center gap-1 text-sm text-gray-600">
          <Calendar className="size-4" />
          <PeriodLabel encounter={encounter} year />
        </div>
      </div>
      <div className="space-y-3 p-4">
        <div className="flex items-start gap-2">
          <Building2 className="mt-0.5 size-4 text-gray-500" />
          <div className="flex flex-col">
            <span className="text-xs font-medium text-gray-500">Facility</span>
            <span className="text-sm text-gray-800">{encounter.facility}</span>
          </div>
        </div>
        {encounter.location && (
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 text-gray-500" />
            <div className="flex flex-col">
              <span className="text-xs font-medium text-gray-500">
                Location
              </span>
              <span className="text-sm text-gray-800">
                {encounter.location}
              </span>
            </div>
          </div>
        )}
        <div className="flex items-start gap-2">
          <div className="size-4" />
          <div className="flex flex-col">
            <span className="text-xs font-medium text-gray-500">Priority</span>
            <span className="text-sm text-gray-800">
              {ENCOUNTER_PRIORITY_LABEL[encounter.priority]}
            </span>
          </div>
        </div>
        {encounter.careTeam.length > 0 && (
          <div className="flex items-start gap-2">
            <Users className="mt-0.5 size-4 text-gray-500" />
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-gray-500">
                Care team
              </span>
              {encounter.careTeam.map((member) => (
                <div key={member.id} className="flex items-center gap-2">
                  <span className="text-sm text-gray-800">{member.name}</span>
                  <span className="text-xs text-gray-500">({member.role})</span>
                </div>
              ))}
            </div>
          </div>
        )}
        {encounter.tags.length > 0 && (
          <div className="flex items-start gap-2">
            <Tags className="mt-0.5 size-4 text-gray-500" />
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-gray-500">Tags</span>
              <div className="flex flex-wrap gap-1">
                {encounter.tags.map((tag) => (
                  <TagBadge key={tag.id} tag={tag} hierarchy />
                ))}
              </div>
            </div>
          </div>
        )}
        {encounter.organizations.length > 0 && (
          <div className="flex items-start gap-2">
            <div className="size-4" />
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-gray-500">
                Departments
              </span>
              <div className="flex flex-wrap gap-1">
                {encounter.organizations.map((org) => (
                  <Badge key={org} variant="neutral" size="sm">
                    {org}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function EncounterCard({
  encounter,
  isSelected,
  onSelect,
}: {
  encounter: Encounter;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const isSameFacility = encounter.facility === PRIMARY_ENCOUNTER.facility;
  const additional = encounter.careTeam.length - 1;

  const card = (
    <Card
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      className={cn(
        "relative w-full cursor-pointer rounded-md py-0 transition-colors lg:w-80",
        isSelected
          ? "border-primary-600 bg-white shadow-md"
          : "border-transparent bg-gray-100 shadow-none hover:bg-gray-200/60"
      )}
    >
      {isSelected && (
        <div className="bg-primary-600 absolute inset-y-1/2 right-0 h-8 w-1 -translate-y-1/2 rounded-l" />
      )}
      <CardContent className="flex flex-col gap-2 px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-base font-semibold">
              {ENCOUNTER_CLASS_LABEL[encounter.encounterClass]}
            </span>
            <span className="block truncate text-sm font-medium text-gray-700">
              {isSameFacility && encounter.careTeam.length > 0 ? (
                <span className="flex items-center gap-1">
                  <span className="truncate">{encounter.careTeam[0].name}</span>
                  {additional > 0 && (
                    <span className="shrink-0 text-xs text-gray-500">
                      +{additional}
                    </span>
                  )}
                </span>
              ) : (
                encounter.facility
              )}
            </span>
            {encounter.tags.length > 0 && (
              <div className="hidden items-center gap-2 py-1 pr-1 md:flex">
                <Tags className="size-4 text-gray-700" />
                <span className="text-sm font-medium text-gray-700">
                  {encounter.tags.length}{" "}
                  {encounter.tags.length === 1 ? "tag" : "tags"}
                </span>
              </div>
            )}
          </div>
          <div className="flex flex-col items-end gap-1 pt-0.5">
            <span className="text-sm text-gray-600">
              <PeriodLabel encounter={encounter} />
            </span>
            <Badge
              variant={ENCOUNTER_STATUS_COLORS[encounter.status]}
              size="sm"
            >
              {ENCOUNTER_STATUS_LABEL[encounter.status]}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <HoverCard>
      <HoverCardTrigger asChild>{card}</HoverCardTrigger>
      <HoverCardContent
        side="right"
        align="start"
        className="w-96 rounded-lg border border-gray-200 p-0 shadow-lg"
      >
        <EncounterDetailsHoverCard encounter={encounter} />
      </HoverCardContent>
    </HoverCard>
  );
}

function EncounterHistoryList({
  selectedId,
  onSelect,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const grouped = useMemo(() => {
    const byYear = new Map<number, Encounter[]>();
    for (const encounter of PAST_ENCOUNTERS) {
      const year = new Date(encounter.periodStart).getFullYear();
      byYear.set(year, [...(byYear.get(year) ?? []), encounter]);
    }
    return [...byYear.entries()].sort((a, b) => b[0] - a[0]);
  }, []);

  return (
    <div className="space-y-4 pt-2">
      <div>
        <h2 className="mb-2 text-xs font-medium text-gray-600 uppercase">
          Chosen encounter
        </h2>
        <EncounterCard
          encounter={PRIMARY_ENCOUNTER}
          isSelected={selectedId === PRIMARY_ENCOUNTER.id}
          onSelect={() => onSelect(PRIMARY_ENCOUNTER.id)}
        />
      </div>

      <Separator className="my-4" />

      <div>
        <div className="mb-4">
          <h2 className="mb-3 text-xs font-medium text-gray-600 uppercase">
            Other encounters
          </h2>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Filter className="size-4" />
            Filter
          </Button>
        </div>

        <div className="flex flex-col gap-2">
          {grouped.map(([year, encounters]) => (
            <div key={year} className="contents">
              <div className="-mb-1 text-sm font-medium text-indigo-700">
                {year}
              </div>
              {encounters.map((encounter) => (
                <EncounterCard
                  key={encounter.id}
                  encounter={encounter}
                  isSelected={encounter.id === selectedId}
                  onSelect={() => onSelect(encounter.id)}
                />
              ))}
            </div>
          ))}
          <div className="border-b border-gray-300 pb-2" />
        </div>
      </div>
    </div>
  );
}

/** Upstream EncounterHistorySelector: a button with a count that opens the list. */
function EncounterHistorySelector({
  selectedId,
  onSelect,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="h-11 w-full justify-between gap-2 rounded-[10px] border-gray-200 bg-white px-3 text-[15px] font-semibold text-gray-950 shadow-none"
        >
          <span>Encounter history</span>
          <span className="flex items-center gap-2">
            <span className="flex h-5.5 min-w-5.5 items-center justify-center rounded-full bg-gray-100 px-1 text-sm font-semibold text-gray-700 tabular-nums">
              {ALL_ENCOUNTERS.length}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={cn(
                "size-4 text-gray-500 transition-transform",
                open && "rotate-180"
              )}
            />
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={8}
        className="max-h-[min(36rem,var(--available-height))] w-96 max-w-[calc(100vw-2rem)] overflow-y-auto p-4"
      >
        <EncounterHistoryList
          selectedId={selectedId}
          onSelect={(id) => {
            onSelect(id);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

/* -------------------------------------------------------------------------- */
/*                 Section navigation (upstream EncounterNavigation)          */
/* -------------------------------------------------------------------------- */

/** Mobile: drawer-based section picker. */
function SectionPicker({
  current,
  onChange,
}: {
  current: EncounterTabKey;
  onChange: (key: EncounterTabKey) => void;
}) {
  const [open, setOpen] = useState(false);
  const currentTab =
    ENCOUNTER_TABS.find((t) => t.key === current) ?? ENCOUNTER_TABS[0];
  const CurrentIcon = currentTab.icon;
  return (
    <div className="lg:hidden">
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>
          <Button
            variant="outline"
            className="h-auto min-h-14 w-full justify-start gap-3 px-3 py-2 text-left whitespace-normal shadow-none"
          >
            <CurrentIcon
              aria-hidden="true"
              className="text-muted-foreground size-5"
              strokeWidth={1.75}
            />
            <span className="min-w-0 flex-1">
              <span className="text-muted-foreground block text-xs leading-4 font-normal">
                Section
              </span>
              <span className="text-foreground block text-sm leading-5 font-semibold break-words">
                {currentTab.label}
              </span>
            </span>
            <ChevronDown aria-hidden="true" className="size-4" />
          </Button>
        </DrawerTrigger>
        <DrawerContent className="p-1.5">
          <DrawerHeader className="border-b shadow-2xs">
            <DrawerTitle className="pl-2 text-lg font-semibold">
              Encounter sections
            </DrawerTitle>
          </DrawerHeader>
          <DrawerBody className="p-0">
            <nav
              aria-label="Encounter sections"
              className="flex min-w-0 flex-col gap-1"
            >
              {ENCOUNTER_TABS.map(({ key, label, icon: Icon }) => {
                const selected = key === current;
                return (
                  <DrawerClose key={key} asChild>
                    <Button
                      variant="ghost"
                      aria-current={selected ? "page" : undefined}
                      className={cn(
                        "h-auto min-h-12 w-full justify-start gap-3 px-3 py-3 text-left text-sm whitespace-normal no-underline",
                        selected && "bg-muted text-primary"
                      )}
                      onClick={() => onChange(key)}
                    >
                      <Icon
                        aria-hidden="true"
                        className="text-muted-foreground size-5"
                        strokeWidth={1.75}
                      />
                      <span className="min-w-0 flex-1 break-words">
                        {label}
                      </span>
                      {selected && (
                        <Check aria-hidden="true" className="size-4" />
                      )}
                    </Button>
                  </DrawerClose>
                );
              })}
            </nav>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

/** Desktop: vertical list of sections (library Tabs, vertical orientation). */
function SectionTabsList() {
  return (
    <TabsList
      aria-label="Encounter navigation"
      variant="line"
      className="hidden h-auto w-full flex-col items-stretch justify-start gap-1 rounded-none bg-transparent p-0 ring-0 lg:flex"
    >
      {ENCOUNTER_TABS.map(({ key, label, icon: Icon }) => (
        <TabsTrigger
          key={key}
          value={key}
          className="group text-muted-foreground hover:bg-muted hover:text-foreground data-active:border-border data-active:bg-muted data-active:text-foreground data-active:hover:bg-muted relative h-auto min-h-9 w-full flex-none justify-start gap-2 overflow-hidden rounded-[10px] border border-transparent px-3 py-1.5 text-left text-[15px] font-medium whitespace-normal after:hidden data-active:font-semibold data-active:shadow-none"
        >
          <Icon
            aria-hidden="true"
            className="text-muted-foreground group-data-active:text-foreground size-4"
            strokeWidth={1.75}
          />
          <span className="min-w-0 flex-1 break-words">{label}</span>
        </TabsTrigger>
      ))}
    </TabsList>
  );
}

/* -------------------------------------------------------------------------- */
/*                          Updates tab – main column                         */
/* -------------------------------------------------------------------------- */

function QuickAction({
  icon,
  title,
  shortcut,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  shortcut: string;
  onClick?: () => void;
}) {
  // Upstream "compact" quick action: outline tile with icon, label and shortcut key.
  return (
    <Button
      type="button"
      variant="outline"
      onClick={onClick}
      aria-label={title}
      className="focus-visible:ring-primary-600 h-auto min-h-11 w-full min-w-0 justify-start gap-1.5 rounded-lg border-gray-200 bg-white px-2 py-2 text-left font-semibold tracking-normal whitespace-normal text-gray-950 shadow-xs transition-[background-color,border-color,box-shadow] hover:border-gray-300 hover:bg-white hover:shadow-sm focus-visible:ring-2 focus-visible:ring-offset-2 active:bg-gray-50 active:shadow-none [&_svg]:size-6"
    >
      <span
        aria-hidden="true"
        className="flex size-6 shrink-0 items-center justify-center [&_svg]:size-6"
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1 text-sm leading-5 wrap-break-word">
        {title}
      </span>
      <Kbd className="h-5 min-w-5 shrink-0 font-normal">{shortcut}</Kbd>
    </Button>
  );
}

function FormsDialog({ trigger }: { trigger: React.ReactNode }) {
  const [search, setSearch] = useState("");
  const forms = [
    "Nursing Assessment",
    "Daily Progress Note",
    "Fluid Balance Chart",
    "Pain Assessment",
    "Fall Risk Assessment",
    "Glasgow Coma Scale",
    "Admission Questionnaire",
    "Pre-operative Checklist",
  ].filter((form) => form.toLowerCase().includes(search.toLowerCase()));

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Forms</DialogTitle>
          <DialogDescription>
            Choose a form to fill for this encounter.
          </DialogDescription>
        </DialogHeader>
        <InputGroup>
          <InputGroupAddon>
            <Search className="size-4" />
          </InputGroupAddon>
          <InputGroupInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search forms…"
          />
        </InputGroup>
        <div className="grid max-h-80 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
          {forms.map((form) => (
            <Item key={form} asChild variant="outline" size="sm">
              <button type="button">
                <ItemMedia variant="icon">
                  <FileText className="text-gray-500" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{form}</ItemTitle>
                </ItemContent>
              </button>
            </Item>
          ))}
          {forms.length === 0 && (
            <Empty className="col-span-full p-6">
              <EmptyHeader>
                <EmptyTitle className="text-sm font-normal text-gray-500">
                  No forms match “{search}”.
                </EmptyTitle>
              </EmptyHeader>
            </Empty>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function QuickActions() {
  return (
    <div role="region" aria-label="Quick actions" className="@container">
      <div className="grid w-full grid-cols-1 gap-1.5 rounded-sm bg-gray-100 p-1.5 @min-[22rem]:grid-cols-2 @min-[38rem]:grid-cols-4">
        <QuickAction
          icon={<Wheat className="text-amber-700" strokeWidth={1.5} />}
          title="Allergy"
          shortcut="A"
        />
        <QuickAction
          icon={<Microscope className="text-pink-600" strokeWidth={1.5} />}
          title="Service Request"
          shortcut="S"
        />
        <QuickAction
          icon={<Pill className="text-teal-700" strokeWidth={1.5} />}
          title="Medication"
          shortcut="M"
        />
        <FormsDialog
          trigger={
            <QuickAction
              icon={
                <ClipboardList className="text-teal-700" strokeWidth={1.5} />
              }
              title="Forms"
              shortcut="F"
            />
          }
        />
        <QuickAction
          icon={<HeartPulse className="text-orange-700" strokeWidth={1.5} />}
          title="Symptoms"
          shortcut="Y"
        />
        <QuickAction
          icon={<Stethoscope className="text-purple-700" strokeWidth={1.5} />}
          title="Diagnosis"
          shortcut="D"
        />
        <QuickAction
          icon={<Scissors className="text-sky-700" strokeWidth={1.5} />}
          title="Procedures"
          shortcut="P"
        />
        <QuickAction
          icon={
            <GitPullRequestArrow
              className="text-primary-700"
              strokeWidth={1.5}
            />
          }
          title="New referral"
          shortcut="R"
        />
      </div>
    </div>
  );
}

function FavouriteForms() {
  return (
    <div
      role="region"
      aria-label="Favourite forms"
      className="flex min-w-0 flex-wrap gap-2"
    >
      {FAVOURITE_FORMS.map((form) => (
        <Button
          key={form}
          variant="outline"
          size="xs"
          className="h-auto min-h-8 rounded-md px-3 py-1.5 text-sm font-medium tracking-normal text-gray-700 shadow-sm"
        >
          <FileText className="size-3.5 text-gray-500" />
          {form}
        </Button>
      ))}
    </div>
  );
}

/** Upstream ClinicalHistoryOverview is now a single link beside the page title. */
function ClinicalHistoryLink() {
  return (
    <Button
      variant="link"
      size="sm"
      className="h-10 gap-2 px-0 text-sm font-semibold text-gray-950 underline underline-offset-2 hover:text-gray-700"
    >
      <Stethoscope aria-hidden="true" className="size-4" strokeWidth={1.75} />
      Clinical history
      <Kbd className="ml-1">H</Kbd>
    </Button>
  );
}

function Accordion({
  title,
  editable = true,
  summary,
  children,
}: {
  title: string;
  editable?: boolean;
  summary?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  // Upstream EncounterAccordionLayout presentation="panel".
  return (
    <Card className="@container/clinical-panel gap-0 rounded-sm border border-gray-200 bg-white py-0 shadow-none">
      <Collapsible open={open} onOpenChange={setOpen}>
        <div
          className={cn(
            "flex w-full items-center gap-2 px-3 py-1",
            open && "border-b border-gray-200"
          )}
        >
          <div className="flex w-full min-w-0 flex-row flex-wrap items-center gap-x-3 gap-y-1">
            <span className="min-w-0 flex-[1_1_10rem] text-sm font-bold tracking-wide [overflow-wrap:break-word] text-gray-600 uppercase">
              {title}
            </span>
            <div className="ml-auto flex max-w-full shrink-0 flex-wrap items-center justify-end gap-1">
              {summary && (
                <p className="text-soft-foreground mr-1 hidden text-xs whitespace-nowrap tabular-nums @sm/clinical-panel:block">
                  {summary}
                </p>
              )}
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`${title} history`}
                className="text-gray-500 no-underline hover:bg-transparent"
              >
                <History className="size-4" />
              </Button>
              {editable && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Edit ${title}`}
                  className="text-gray-500 no-underline hover:bg-transparent"
                >
                  <SquarePen className="size-4" />
                </Button>
              )}
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={open ? "Collapse" : "Expand"}
                  className="text-gray-500 no-underline hover:bg-transparent"
                >
                  {open ? (
                    <ChevronsDownUp className="size-4" />
                  ) : (
                    <ChevronsUpDown className="size-4" />
                  )}
                </Button>
              </CollapsibleTrigger>
            </div>
          </div>
        </div>
        <CollapsibleContent>
          <CardContent className="p-2">{children}</CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */

function NoteCell({ note, reportedBy }: { note?: string; reportedBy: string }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Details"
          className="relative text-gray-500 no-underline hover:bg-transparent"
        >
          <NotepadText className="size-4" />
          {note && (
            <span className="absolute top-1 right-1 size-2 rounded-full bg-green-600 ring-2 ring-white" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 space-y-2 p-3 text-xs">
        {note && (
          <div>
            <div className="font-semibold text-gray-800">Note</div>
            <p className="mt-1 whitespace-pre-wrap text-gray-700">{note}</p>
          </div>
        )}
        <div
          className={cn(note && "border-t border-dashed border-gray-300 pt-2")}
        >
          <div className="text-gray-500">Reported by:</div>
          <div className="mt-1 flex items-center gap-1.5">
            <UserAvatar name={reportedBy} className="size-5" />
            <span className="font-medium text-gray-900">{reportedBy}</span>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function ClinicalTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: { key: string; cells: React.ReactNode[] }[];
}) {
  const cols = headers.length;
  return (
    <Table className="min-w-xl">
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          {headers.map((header, index) => (
            <TableHead
              key={header || index}
              className={cn(
                "h-8 text-gray-700",
                index !== 0 && "text-center",
                index === cols - 1 && "w-10"
              )}
            >
              {header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.key}>
            {row.cells.map((cell, index) => (
              <TableCell
                key={index}
                className={cn("py-1.5", index !== 0 && "text-center")}
              >
                {cell}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function AllergiesSection() {
  return (
    <Accordion
      title="Allergies"
      summary={`${ALLERGIES.filter((a) => a.clinicalStatus === "active").length} active`}
    >
      <ClinicalTable
        headers={["Allergen", "Status", "Criticality", "Verification", ""]}
        rows={ALLERGIES.map((allergy) => ({
          key: allergy.id,
          cells: [
            <div key="name" className="flex flex-col">
              <span className="text-sm font-semibold text-gray-900">
                {allergy.allergen}
              </span>
              <span className="text-xs text-gray-500 italic">
                {humanize(allergy.category)}
              </span>
            </div>,
            <Badge
              key="status"
              variant={CLINICAL_STATUS_COLORS[allergy.clinicalStatus]}
              size="sm"
            >
              {humanize(allergy.clinicalStatus)}
            </Badge>,
            <Badge
              key="crit"
              variant={CRITICALITY_COLORS[allergy.criticality]}
              size="sm"
            >
              {humanize(allergy.criticality)}
            </Badge>,
            <Badge
              key="ver"
              variant={VERIFICATION_COLORS[allergy.verification]}
              size="sm"
            >
              {humanize(allergy.verification)}
            </Badge>,
            <NoteCell
              key="note"
              note={allergy.note}
              reportedBy={allergy.reportedBy}
            />,
          ],
        }))}
      />
    </Accordion>
  );
}

function SymptomsSection() {
  return (
    <Accordion
      title="Symptoms"
      summary={`${SYMPTOMS.filter((s) => s.status === "active").length} active`}
    >
      <ClinicalTable
        headers={["Symptom", "Severity", "Status", "Onset", ""]}
        rows={SYMPTOMS.map((symptom) => ({
          key: symptom.id,
          cells: [
            <span key="name" className="text-sm font-semibold text-gray-900">
              {symptom.symptom}
            </span>,
            <Badge
              key="sev"
              variant={SEVERITY_COLORS[symptom.severity]}
              size="sm"
            >
              {humanize(symptom.severity)}
            </Badge>,
            <Badge
              key="status"
              variant={CLINICAL_STATUS_COLORS[symptom.status]}
              size="sm"
            >
              {humanize(symptom.status)}
            </Badge>,
            <span
              key="onset"
              className="text-sm whitespace-nowrap text-gray-700"
            >
              {format(new Date(symptom.onset), "dd MMM yyyy")}
            </span>,
            <NoteCell
              key="note"
              note={symptom.note}
              reportedBy={symptom.reportedBy}
            />,
          ],
        }))}
      />
    </Accordion>
  );
}

function DiagnosesSection() {
  return (
    <Accordion title="Diagnoses" summary={`${DIAGNOSES.length} recorded`}>
      <ClinicalTable
        headers={["Diagnosis", "Status", "Verification", "Onset", ""]}
        rows={DIAGNOSES.map((diagnosis) => ({
          key: diagnosis.id,
          cells: [
            <span key="name" className="text-sm font-semibold text-gray-900">
              {diagnosis.diagnosis}
            </span>,
            <Badge
              key="status"
              variant={CLINICAL_STATUS_COLORS[diagnosis.status]}
              size="sm"
            >
              {humanize(diagnosis.status)}
            </Badge>,
            <Badge
              key="ver"
              variant={VERIFICATION_COLORS[diagnosis.verification]}
              size="sm"
            >
              {humanize(diagnosis.verification)}
            </Badge>,
            <span
              key="onset"
              className="text-sm whitespace-nowrap text-gray-700"
            >
              {format(new Date(diagnosis.onset), "dd MMM yyyy")}
            </span>,
            <NoteCell
              key="note"
              note={diagnosis.note}
              reportedBy={diagnosis.reportedBy}
            />,
          ],
        }))}
      />
    </Accordion>
  );
}

function ProceduresSection() {
  return (
    <Accordion title="Procedures" summary={`${PROCEDURES.length} recorded`}>
      <ClinicalTable
        headers={["Procedure", "Status", "Performed on", "Performed by", ""]}
        rows={PROCEDURES.map((procedure) => ({
          key: procedure.id,
          cells: [
            <span key="name" className="text-sm font-semibold text-gray-900">
              {procedure.procedure}
            </span>,
            <Badge
              key="status"
              variant={PROCEDURE_STATUS_COLORS[procedure.status]}
              size="sm"
            >
              {humanize(procedure.status)}
            </Badge>,
            <span key="on" className="text-sm whitespace-nowrap text-gray-700">
              {format(new Date(procedure.performedOn), "dd MMM yyyy, hh:mm a")}
            </span>,
            <span key="by" className="text-sm whitespace-nowrap text-gray-700">
              {procedure.performedBy}
            </span>,
            <NoteCell
              key="note"
              note={procedure.note}
              reportedBy={procedure.performedBy}
            />,
          ],
        }))}
      />
    </Accordion>
  );
}

function VitalsSection() {
  return (
    <Accordion
      title="Vitals"
      editable={false}
      summary={`Last ${format(new Date(VITALS[0].recordedAt), "dd MMM, hh:mm a")}`}
    >
      <Table className="min-w-xl">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-8 text-gray-700">Recorded at</TableHead>
            {VITAL_CODES.map((code) => (
              <TableHead key={code} className="h-8 text-center text-gray-700">
                {code}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {VITALS.map((row) => (
            <TableRow key={row.recordedAt}>
              <TableCell className="py-1.5 text-gray-700">
                {format(new Date(row.recordedAt), "dd MMM, hh:mm a")}
              </TableCell>
              {VITAL_CODES.map((code) => (
                <TableCell
                  key={code}
                  className="py-1.5 text-center font-medium tabular-nums"
                >
                  {row.values[code] ?? "—"}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className="flex justify-center pt-2">
        <Button variant="ghost" size="xs">
          View all
        </Button>
      </div>
    </Accordion>
  );
}

function QuestionnaireResponseCard({
  response,
  defaultOpen,
}: {
  response: QuestionnaireResponse;
  defaultOpen: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  // Upstream response card, presentation="panel".
  return (
    <Card className="@container/response-card min-w-0 gap-0 overflow-hidden rounded-sm border border-gray-200 bg-white py-0 shadow-none">
      <Collapsible open={open} onOpenChange={setOpen}>
        <div
          className={cn(
            "flex items-center gap-2 px-3 py-2",
            open && "border-b border-gray-200"
          )}
        >
          <CollapsibleTrigger asChild>
            <button
              type="button"
              className="flex min-w-0 flex-1 items-center gap-2 text-left"
            >
              <span className="min-w-0 text-sm font-bold tracking-wide break-words text-gray-600 uppercase">
                {response.title}
              </span>
              <ChevronDown
                className={cn(
                  "size-4 shrink-0 text-gray-500 transition-transform",
                  open && "rotate-180"
                )}
              />
            </button>
          </CollapsibleTrigger>
          <div className="ml-auto flex shrink-0 items-center gap-1">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Response actions"
                  className="text-gray-500 no-underline"
                >
                  <MoreVertical className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>Print</DropdownMenuItem>
                <DropdownMenuItem>Print with history</DropdownMenuItem>
                <DropdownMenuItem className="text-red-600">
                  Mark as entered in error
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <CollapsibleContent>
          <CardContent className="px-3 pt-1 pb-2">
            <div className="space-y-2">
              {response.groups.map((group, index) => (
                <section
                  key={group.title}
                  className={cn(
                    "min-w-0 pt-2",
                    index > 0 && "border-t border-gray-100"
                  )}
                >
                  <h3 className="pb-0.5 text-sm font-semibold text-gray-900">
                    {group.title}
                  </h3>
                  <dl>
                    {group.items.map((item) => (
                      <div
                        key={item.question}
                        className="grid gap-x-4 gap-y-0.5 py-1.5 @md/response-card:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
                      >
                        <dt className="text-sm leading-5 break-words text-gray-600">
                          {item.question}
                        </dt>
                        <dd className="min-w-0 text-sm leading-5 font-medium wrap-break-word whitespace-pre-wrap text-gray-900">
                          {item.answer}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))}
            </div>
            <div className="flex flex-col border-t border-gray-100 pt-2 text-xs text-gray-500 md:flex-row md:items-center md:justify-between">
              <span>
                Filed by{" "}
                <span className="font-medium text-gray-700">
                  {response.filedBy}
                </span>
              </span>
              <span>
                at{" "}
                <span className="font-medium text-gray-700">
                  {format(new Date(response.filedAt), "dd MMM yyyy, hh:mm a")}
                </span>
              </span>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

function QuestionnaireResponsesSection() {
  return (
    <section
      aria-label="Questionnaire responses"
      className="w-full min-w-0 rounded-sm border border-gray-200 bg-white"
    >
      <PanelHeader title="Questionnaire responses" />
      <ul className="grid gap-3 p-3">
        {QUESTIONNAIRE_RESPONSES.map((response, index) => (
          <li key={response.id}>
            <QuestionnaireResponseCard
              response={response}
              defaultOpen={index === 0}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                               Summary panel                                */
/* -------------------------------------------------------------------------- */

function LocationTree({ path }: { path: string[] }) {
  return (
    <div className="flex flex-col gap-1 text-sm">
      {path.map((segment, index) => (
        <div
          key={segment}
          className="flex items-center gap-1.5"
          style={{ paddingLeft: index * 12 }}
        >
          {index === path.length - 1 ? (
            <BedDouble className="size-3.5 text-gray-500" />
          ) : (
            <Building2 className="size-3.5 text-gray-400" />
          )}
          <span
            className={cn(
              index === path.length - 1
                ? "font-semibold text-gray-950"
                : "text-gray-600"
            )}
          >
            {segment}
          </span>
        </div>
      ))}
    </div>
  );
}

function CareTeamCard({ encounter }: { encounter: Encounter }) {
  const [showAll, setShowAll] = useState(false);
  const members = showAll ? encounter.careTeam : encounter.careTeam.slice(0, 3);
  return (
    <SummaryCard
      title="Manage care team"
      action={<EditIconButton label="Manage care team" />}
    >
      {encounter.careTeam.length > 0 ? (
        <div className="flex flex-col gap-1">
          {members.map((member, index) => (
            <Item
              key={member.id}
              variant="outline"
              size="xs"
              className="rounded-lg"
            >
              <ItemMedia>
                <UserAvatar
                  name={member.name}
                  className="size-9 border border-white shadow-sm"
                />
              </ItemMedia>
              <ItemContent>
                <ItemTitle className="text-black">{member.name}</ItemTitle>
                <ItemDescription className="text-xs">
                  {member.role}
                </ItemDescription>
              </ItemContent>
              {index === 0 && (
                <ItemActions>
                  <Badge variant="primary" size="sm" className="font-normal">
                    Primary
                  </Badge>
                </ItemActions>
              )}
            </Item>
          ))}
          {encounter.careTeam.length > 3 && (
            <Button
              variant="link"
              size="xs"
              onClick={() => setShowAll((v) => !v)}
              className="w-fit px-1 text-black hover:text-black"
            >
              {showAll
                ? "Show less"
                : `+${encounter.careTeam.length - 3} members`}
            </Button>
          )}
        </div>
      ) : (
        <SummaryEmptyState message="No care team assigned" />
      )}
    </SummaryCard>
  );
}

function SummaryDetailsTab({ encounter }: { encounter: Encounter }) {
  const discharged = encounter.statusHistory.find(
    (s) => s.status === "discharged"
  );
  return (
    <div className="flex flex-col gap-3">
      <SummaryCard
        title="Encounter tags"
        action={<EditIconButton label="Edit tags" />}
      >
        {encounter.tags.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {encounter.tags.map((tag) => (
              <TagBadge key={tag.id} tag={tag} hierarchy />
            ))}
          </div>
        ) : (
          <SummaryEmptyState message="No tags" />
        )}
      </SummaryCard>

      <SummaryCard
        title="Location"
        action={
          <div className="flex">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Location history"
              className="no-underline"
            >
              <HistoryIcon strokeWidth={1.5} />
            </Button>
            <EditIconButton label="Assign location" />
          </div>
        }
      >
        {encounter.locationPath ? (
          <LocationTree path={encounter.locationPath} />
        ) : (
          <SummaryEmptyState message="No location associated" />
        )}
      </SummaryCard>

      <CareTeamCard encounter={encounter} />

      <SummaryCard
        title="Account:"
        action={<EditIconButton label="Edit account" />}
        footer={
          encounter.account && !encounter.account.isPrimary ? (
            <Button
              variant="outline"
              size="xs"
              className="text-muted-foreground w-full font-medium"
            >
              Assign this encounter
            </Button>
          ) : undefined
        }
      >
        {encounter.account ? (
          <div
            className={cn(
              "flex flex-row items-center justify-between rounded-md border border-gray-200 p-2",
              encounter.account.isPrimary ? "bg-green-100" : "bg-red-100"
            )}
          >
            <span className="text-sm font-semibold text-black">
              {encounter.account.name}
            </span>
            <Badge
              variant={
                encounter.account.billingStatus === "open" ? "green" : "neutral"
              }
              size="sm"
            >
              {humanize(encounter.account.billingStatus)}
            </Badge>
          </div>
        ) : (
          <SummaryEmptyState message="No account found" />
        )}
      </SummaryCard>

      <SummaryCard
        title="Departments and teams"
        action={<EditIconButton label="Update departments" />}
      >
        {encounter.organizations.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {encounter.organizations.map((org) => (
              <Badge key={org} variant="blue" size="sm" className="capitalize">
                {org}
              </Badge>
            ))}
          </div>
        ) : (
          <SummaryEmptyState message="No departments or teams" />
        )}
      </SummaryCard>

      {encounter.hospitalization && (
        <SummaryCard
          title="Hospitalisation details"
          action={<EditIconButton label="Edit hospitalisation" />}
        >
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-950">
                Hospitalisation
              </span>
              {encounter.hospitalization.reAdmission && (
                <Badge variant="blue" size="sm">
                  Re-admission
                </Badge>
              )}
            </div>
            <div className="flex flex-row gap-2 rounded-md border border-gray-200 bg-gray-100">
              <div className="flex flex-col p-2">
                <span className="text-sm">Admission source</span>
                <span className="text-sm font-semibold text-black">
                  {encounter.hospitalization.admitSource}
                </span>
              </div>
              <div className="flex flex-col p-2">
                <span className="text-sm">Diet preference</span>
                <span className="text-sm font-semibold text-black">
                  {encounter.hospitalization.dietPreference}
                </span>
              </div>
            </div>
          </div>
        </SummaryCard>
      )}

      <SummaryCard
        title="Discharge details"
        action={<EditIconButton label="Edit discharge" />}
      >
        {discharged && encounter.periodEnd ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-1 text-xs">
                <span className="text-gray-700">Discharge date and time:</span>
                <div className="flex gap-1 font-semibold">
                  <span className="text-gray-950">
                    {format(new Date(encounter.periodEnd), "dd MMM yyyy")},
                  </span>
                  <span className="text-gray-700">
                    {format(new Date(encounter.periodEnd), "hh:mma")}
                  </span>
                </div>
              </div>
              <Badge variant="green" size="sm">
                Discharged
              </Badge>
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Item
                  asChild
                  variant="outline"
                  size="sm"
                  className="cursor-pointer flex-col justify-center gap-1 bg-gray-50"
                >
                  <button type="button">
                    <ItemMedia className="flex size-8 items-center justify-center rounded-md border border-gray-200 bg-white">
                      <NotepadText className="size-4 text-gray-500" />
                    </ItemMedia>
                    <ItemTitle className="text-gray-950 underline">
                      Discharge summary advice
                    </ItemTitle>
                  </button>
                </Item>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Discharge summary advice</DialogTitle>
                </DialogHeader>
                <div className="h-36 overflow-y-auto rounded-md border border-gray-200 p-2">
                  {encounter.dischargeSummaryAdvice ? (
                    encounter.dischargeSummaryAdvice.split("\n").map((line) => (
                      <p key={line} className="text-sm text-gray-950">
                        {line}
                      </p>
                    ))
                  ) : (
                    <span className="text-sm text-gray-600">
                      No discharge summary advice recorded.
                    </span>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        ) : (
          <SummaryEmptyState message="Not discharged" />
        )}
      </SummaryCard>

      <section
        aria-label="Audit information"
        className="min-w-0 rounded-sm border border-gray-200 bg-white p-3 [overflow-wrap:anywhere]"
      >
        <div className="space-y-2">
          <div>
            <p className="text-sm text-gray-500">Last modified by</p>
            <p className="text-sm font-semibold">{encounter.updatedBy}</p>
            <p className="text-xs text-gray-500">
              {format(new Date(encounter.updatedAt), "dd MMM yyyy, hh:mm a")}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Created by</p>
            <p className="text-sm font-semibold">{encounter.createdBy}</p>
            <p className="text-xs text-gray-500">
              {format(new Date(encounter.createdAt), "dd MMM yyyy, hh:mm a")}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function SummaryActionsTab({ encounter }: { encounter: Encounter }) {
  const actions = [
    "Manage consents",
    "Manage care team",
    "Update location",
    "Update department",
    "Dispense",
  ];
  const requiresDischarge =
    encounter.encounterClass === "imp" || encounter.encounterClass === "emer";
  return (
    <section
      aria-label="Actions"
      className="flex min-w-0 flex-col gap-3 rounded-sm border border-gray-200 bg-white p-3"
    >
      <div className="-mx-3 -mt-3 flex border-b border-gray-200 px-3 py-3 @xs:hidden">
        <h3 className="min-w-0 text-sm font-bold tracking-wide text-gray-600 uppercase">
          Actions
        </h3>
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        {actions.map((action) => (
          <Button
            key={action}
            variant="outline"
            size="sm"
            className="h-auto min-h-9 justify-start whitespace-normal shadow-none"
          >
            <NotebookPen />
            {action}
            {action === "Dispense" && <Kbd className="ml-auto">⌥D</Kbd>}
          </Button>
        ))}
      </div>
      <div className="mt-3 flex flex-col gap-2 border-t border-dashed border-gray-300 pt-3">
        <Button
          variant="secondary"
          size="sm"
          className="h-auto min-h-9 justify-start whitespace-normal shadow-none"
        >
          <CheckIcon />
          {requiresDischarge ? "Mark for discharge" : "Mark as completed"}
        </Button>
      </div>
    </section>
  );
}

function SummaryReportsTab() {
  return (
    <section
      aria-label="Reports"
      className="flex min-w-0 flex-col gap-3 rounded-sm border border-gray-200 bg-white p-3"
    >
      <div className="-mx-3 -mt-3 flex border-b border-gray-200 px-3 py-3 @xs:hidden">
        <h3 className="min-w-0 text-sm font-bold tracking-wide text-gray-600 uppercase">
          Reports
        </h3>
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        {DISCHARGE_TEMPLATES.map((template) => (
          <Button
            key={template}
            variant="outline"
            size="sm"
            className="h-auto min-h-9 w-full justify-start whitespace-normal shadow-none"
          >
            <FileText className="size-4 shrink-0" />
            <span className="min-w-0">{template}</span>
          </Button>
        ))}
      </div>
    </section>
  );
}

function SummaryPanel({
  encounter,
  embedded = false,
}: {
  encounter: Encounter;
  embedded?: boolean;
}) {
  const [tab, setTab] = useState("details");
  return (
    <div className="@container">
      <Tabs
        value={tab}
        onValueChange={(v) => setTab(String(v))}
        className="gap-2"
      >
        <TabsList
          className={cn("h-10! w-full flex-row!", !embedded && "sm:w-72")}
        >
          <TabsTrigger value="details" className="w-auto! justify-center!">
            Details
          </TabsTrigger>
          <TabsTrigger value="actions" className="w-auto! justify-center!">
            Actions
          </TabsTrigger>
          <TabsTrigger value="reports" className="w-auto! justify-center!">
            Reports
          </TabsTrigger>
        </TabsList>
        <TabsContent value="details">
          <SummaryDetailsTab encounter={encounter} />
        </TabsContent>
        <TabsContent value="actions">
          <SummaryActionsTab encounter={encounter} />
        </TabsContent>
        <TabsContent value="reports">
          <SummaryReportsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                Page assembly                               */
/* -------------------------------------------------------------------------- */

function UpdatesTab({ encounter }: { encounter: Encounter }) {
  return (
    <div className="flex items-start gap-3">
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex min-h-10 flex-wrap items-center justify-between gap-2">
          <h1 className="text-lg font-semibold tracking-tight text-gray-950">
            Updates
          </h1>
          <ClinicalHistoryLink />
        </div>
        <div className="flex flex-col gap-3">
          <QuickActions />
          <FavouriteForms />
          <div className="xl:hidden">
            <SummaryPanel encounter={encounter} />
          </div>
          <div className="flex flex-col gap-3">
            <AllergiesSection />
            <SymptomsSection />
            <DiagnosesSection />
            <ProceduresSection />
            <VitalsSection />
            <QuestionnaireResponsesSection />
          </div>
        </div>
      </div>
      <aside className="hidden w-72 shrink-0 xl:block">
        <SummaryPanel encounter={encounter} />
      </aside>
    </div>
  );
}

function PlaceholderTab({ tab }: { tab: EncounterTabDef }) {
  const Icon = tab.icon;
  return (
    <div>
      <h1 className="text-foreground mb-3 text-xl font-bold tracking-tight sm:text-2xl">
        {tab.label}
      </h1>
      <Empty className="h-64 border bg-white">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Icon />
          </EmptyMedia>
          <EmptyTitle className="text-sm">{tab.label}</EmptyTitle>
          <EmptyDescription className="text-xs">
            This section is out of scope for the template. Switch back to{" "}
            <span className="font-medium">Updates</span> to see the full layout.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}

export function EncounterUpdatesTemplate() {
  const [selectedId, setSelectedId] = useState(PRIMARY_ENCOUNTER.id);
  const [tab, setTab] = useState<EncounterTabKey>("updates");

  const encounter =
    ALL_ENCOUNTERS.find((e) => e.id === selectedId) ?? PRIMARY_ENCOUNTER;
  const isHistorical = encounter.id !== PRIMARY_ENCOUNTER.id;

  return (
    <div className="-mx-4 rounded-sm bg-gray-50 p-3 md:-mx-8 md:p-4">
      {/* Header: back + workspace, patient card, encounter strip */}
      <div className="@container/encounter-header flex flex-col gap-2">
        <div className="flex min-w-0 items-center justify-between gap-2">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="min-h-11 w-fit text-gray-700 no-underline md:min-h-8"
          >
            <ArrowLeft aria-hidden="true" />
            Back
          </Button>
          <WorkspacePicker />
        </div>

        <Card className="grid gap-x-2 gap-y-4 rounded-sm px-3 py-2 shadow-none @min-[28rem]/encounter-header:grid-cols-[minmax(0,1fr)_auto] @min-[28rem]/encounter-header:items-start">
          <PatientHeader />
          <div className="order-3 flex min-w-0 flex-wrap items-center justify-end gap-2 @min-[28rem]/encounter-header:order-2">
            <EncounterActionsButton />
          </div>
          <div className="order-2 @min-[28rem]/encounter-header:order-3 @min-[28rem]/encounter-header:col-span-2">
            <PatientTagsRow />
          </div>
        </Card>
      </div>

      <div className="mt-2 flex min-w-0 flex-col gap-2">
        <EncounterDetailsStrip
          encounter={encounter}
          isHistorical={isHistorical}
          onReturnToCurrent={() => setSelectedId(PRIMARY_ENCOUNTER.id)}
        />

        {/* Navigation (left) + content (right) */}
        <Tabs
          value={tab}
          onValueChange={(v) => setTab(String(v) as EncounterTabKey)}
          orientation="vertical"
          className="min-w-0 flex-col gap-3 lg:flex-row"
        >
          <div className="min-w-0 shrink-0 space-y-2 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:w-56 lg:self-start lg:overflow-y-auto">
            <EncounterHistorySelector
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
            <SectionPicker current={tab} onChange={setTab} />
            <SectionTabsList />
          </div>
          {ENCOUNTER_TABS.map((def) => (
            <TabsContent
              key={def.key}
              value={def.key}
              className="@container min-w-0"
            >
              {def.key === "updates" ? (
                <UpdatesTab encounter={encounter} />
              ) : (
                <PlaceholderTab tab={def} />
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
