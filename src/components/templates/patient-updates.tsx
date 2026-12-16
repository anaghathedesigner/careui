import { format, formatDistanceToNow } from "date-fns";
import {
  BanIcon,
  Check,
  ChevronDown,
  MoreVertical,
  Plus,
  Printer,
  Trash2,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  CalendarDays,
  ClipboardList,
  FileText,
  Folder,
  GitPullRequestArrow,
  HeartPulse,
  IdCard,
  NotebookPen,
  Users,
  Wallet,
} from "lucide-react";
import React, { useId, useState } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Command,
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  EyebrowTitle,
  GroupTitle,
  Large,
  Muted,
  SectionTitle,
  Small,
  SubsectionTitle,
} from "@/components/ui/typography";
import { cn } from "@/lib/utils";

/**
 * Standalone copy of the CARE "Patient → Updates" page
 * (`/facility/:facilityId/patient/:patientId/updates`).
 *
 * Mirrors upstream `PatientProfile` (page chrome, header, tab strip and the
 * actions side panel) with the `Updates` tab rendering upstream
 * `QuestionnaireResponsesList` in its default presentation. All data is static
 * fixture data; there is no backend, routing, i18n or permission layer.
 */

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

type BadgeVariant = React.ComponentProps<typeof Badge>["variant"];

interface Tag {
  id: string;
  display: string;
  parent?: string;
  color: BadgeVariant;
}

interface Identifier {
  label: string;
  value: string;
}

interface ResponseItem {
  question: string;
  answer: string;
  unit?: string;
  note?: string;
}

/** A top-level run of questions (no title) or a titled question group. */
interface ResponseSection {
  title?: string;
  items: ResponseItem[];
  subGroups?: { title: string; items: ResponseItem[] }[];
}

interface QuestionnaireResponse {
  id: string;
  title: string;
  filedBy: string;
  filedAt: string;
  enteredInError?: boolean;
  sections: ResponseSection[];
}

type PatientTabKey =
  | "demography"
  | "appointments"
  | "encounters"
  | "updates"
  | "resource_requests"
  | "users"
  | "notes"
  | "files"
  | "accounts"
  | "clinical_history";

interface PatientTabDef {
  key: PatientTabKey;
  label: string;
  icon: LucideIcon;
}

/** Subset of CARE questionnaire question types used by the fixture forms. */
type QuestionDef =
  | { id: string; type: "string"; text: string; placeholder?: string }
  | { id: string; type: "text"; text: string; placeholder?: string }
  | { id: string; type: "date"; text: string }
  | { id: string; type: "number"; text: string; unit?: string }
  | { id: string; type: "choice"; text: string; options: string[] }
  | { id: string; type: "multi_choice"; text: string; options: string[] }
  | { id: string; type: "boolean"; text: string };

interface QuestionnaireDef {
  id: string;
  title: string;
  description: string;
  questions: QuestionDef[];
}

/* -------------------------------------------------------------------------- */
/*                                  Fixtures                                  */
/* -------------------------------------------------------------------------- */

const PATIENT = {
  id: "fa902767-314c-4ee3-b59f-6234c1b1d413",
  name: "Harikrishnan Padmanabhan Nair",
  age: "54 years",
  ageBreakdown: "54 years, 3 months, 12 days",
  gender: "Male",
  phone: "+91 98470 12345",
  yearOfBirth: 1972,
  identifiers: [
    { label: "Patient ID 1", value: "T105690908240017" },
    { label: "Patient ID 2", value: "MRN-2024-08817" },
    { label: "Patient ID 3", value: "E01000021" },
    { label: "Patient ID 4", value: "91-2345-6789-0123" },
    { label: "Patient ID 5", value: "XXXX-XXXX-4521" },
    { label: "Patient ID 6", value: "KL-PLK-2019-33810" },
  ] satisfies Identifier[],
  tags: [
    { id: "pt1", display: "Chronic", color: "purple" },
    { id: "pt2", display: "Diabetic", parent: "Chronic", color: "pink" },
    { id: "pt3", display: "Fall risk", color: "orange" },
    { id: "pt4", display: "Penicillin", parent: "Allergy", color: "red" },
    { id: "pt5", display: "Follow-up due", color: "amber" },
    { id: "pt6", display: "Insured", color: "blue" },
  ] satisfies Tag[],
  deceasedAt: undefined as string | undefined,
  createdBy: "Front Desk – Sreeja Nair",
  createdAt: "2024-08-12T10:14:00",
  updatedBy: "Lija Thomas",
  updatedAt: "2026-11-25T18:05:00",
};

const PATIENT_TABS: PatientTabDef[] = [
  { key: "demography", label: "Demography", icon: IdCard },
  { key: "appointments", label: "Appointments", icon: CalendarDays },
  { key: "encounters", label: "Encounters", icon: HeartPulse },
  { key: "updates", label: "Updates", icon: ClipboardList },
  { key: "resource_requests", label: "Requests", icon: GitPullRequestArrow },
  { key: "users", label: "Users", icon: Users },
  { key: "notes", label: "Notes", icon: NotebookPen },
  { key: "files", label: "Files", icon: Folder },
  { key: "accounts", label: "Accounts", icon: Wallet },
  { key: "clinical_history", label: "Clinical History", icon: FileText },
];

/** Patient-level questionnaires offered when starting a new patient update. */
const QUESTIONNAIRES: QuestionnaireDef[] = [
  {
    id: "social-history",
    title: "Social History",
    description:
      "Occupation, living situation and habits that affect the patient's care.",
    questions: [
      {
        id: "occupation",
        type: "string",
        text: "Occupation",
        placeholder: "e.g. Retired school teacher",
      },
      {
        id: "marital-status",
        type: "choice",
        text: "Marital status",
        options: ["Single", "Married", "Widowed", "Separated"],
      },
      {
        id: "living-arrangement",
        type: "string",
        text: "Living arrangement",
        placeholder: "Who does the patient live with?",
      },
      {
        id: "tobacco",
        type: "choice",
        text: "Tobacco use",
        options: ["Never", "Former", "Current"],
      },
      {
        id: "alcohol",
        type: "choice",
        text: "Alcohol use",
        options: ["None", "Occasional", "Regular"],
      },
      {
        id: "activity",
        type: "text",
        text: "Physical activity",
        placeholder: "Type, frequency and duration",
      },
    ],
  },
  {
    id: "family-history",
    title: "Family History",
    description: "Conditions in first-degree relatives.",
    questions: [
      { id: "father", type: "text", text: "Father" },
      { id: "mother", type: "text", text: "Mother" },
      { id: "siblings", type: "text", text: "Siblings" },
      {
        id: "hereditary",
        type: "multi_choice",
        text: "Known hereditary conditions",
        options: [
          "Diabetes",
          "Hypertension",
          "Heart disease",
          "Cancer",
          "Thalassaemia",
        ],
      },
    ],
  },
  {
    id: "vaccination-record",
    title: "Vaccination Record",
    description: "Record a vaccine dose administered to the patient.",
    questions: [
      {
        id: "vaccine",
        type: "choice",
        text: "Vaccine",
        options: ["COVID-19", "Influenza", "Pneumococcal", "Tetanus", "Other"],
      },
      { id: "dose-date", type: "date", text: "Date administered" },
      { id: "dose-number", type: "number", text: "Dose number" },
      {
        id: "site",
        type: "choice",
        text: "Site",
        options: ["Left deltoid", "Right deltoid", "Oral", "Other"],
      },
      { id: "batch", type: "string", text: "Batch number" },
    ],
  },
  {
    id: "allergies",
    title: "Allergies & Intolerances",
    description: "Known allergies with reaction and severity.",
    questions: [
      {
        id: "allergen",
        type: "string",
        text: "Allergen",
        placeholder: "e.g. Penicillin",
      },
      {
        id: "category",
        type: "choice",
        text: "Category",
        options: ["Medication", "Food", "Environment", "Biologic"],
      },
      {
        id: "severity",
        type: "choice",
        text: "Severity",
        options: ["Mild", "Moderate", "Severe"],
      },
      { id: "reaction", type: "text", text: "Reaction" },
      { id: "verified", type: "boolean", text: "Clinically verified" },
    ],
  },
  {
    id: "height-weight",
    title: "Height and Weight",
    description: "Anthropometric measurements; BMI is derived automatically.",
    questions: [
      { id: "height", type: "number", text: "Height", unit: "cm" },
      { id: "weight", type: "number", text: "Weight", unit: "kg" },
      { id: "measured-on", type: "date", text: "Measured on" },
    ],
  },
  {
    id: "lifestyle",
    title: "Lifestyle & Habits",
    description: "Diet, sleep and exercise patterns.",
    questions: [
      {
        id: "diet",
        type: "choice",
        text: "Diet",
        options: ["Vegetarian", "Non-vegetarian", "Vegan", "Other"],
      },
      { id: "sleep", type: "number", text: "Average sleep", unit: "hours" },
      {
        id: "exercise",
        type: "choice",
        text: "Exercise frequency",
        options: ["None", "1–2 days/week", "3–4 days/week", "Daily"],
      },
      { id: "notes", type: "text", text: "Notes" },
    ],
  },
  {
    id: "insurance-details",
    title: "Insurance Details",
    description: "Policy information used for claims.",
    questions: [
      { id: "insurer", type: "string", text: "Insurer" },
      { id: "policy", type: "string", text: "Policy number" },
      {
        id: "scheme",
        type: "choice",
        text: "Scheme type",
        options: ["Government", "Private", "Employer", "Other"],
      },
      { id: "valid-till", type: "date", text: "Valid till" },
    ],
  },
  {
    id: "emergency-contacts",
    title: "Emergency Contacts",
    description: "Who to reach in an emergency.",
    questions: [
      { id: "contact-name", type: "string", text: "Contact name" },
      {
        id: "relationship",
        type: "choice",
        text: "Relationship",
        options: ["Spouse", "Child", "Parent", "Sibling", "Friend", "Other"],
      },
      { id: "contact-phone", type: "string", text: "Phone number" },
      { id: "primary", type: "boolean", text: "Primary contact" },
    ],
  },
];

const QUESTIONNAIRE_RESPONSES: QuestionnaireResponse[] = [
  {
    id: "qr1",
    title: "Social History",
    filedBy: "Lija Thomas",
    filedAt: "2026-11-25T18:05:00",
    sections: [
      {
        items: [
          { question: "Occupation", answer: "Retired school teacher" },
          { question: "Marital status", answer: "Married" },
          { question: "Living arrangement", answer: "With spouse and son" },
          { question: "Tobacco use", answer: "Former smoker, quit 2015" },
          {
            question: "Alcohol use",
            answer: "Occasional",
            note: "Approximately 1–2 drinks per month at social events. No history of dependence.",
          },
          { question: "Physical activity", answer: "Walks 30 min, 4×/week" },
        ],
      },
    ],
  },
  {
    id: "qr2",
    title: "Vaccination Record",
    filedBy: "Anu George",
    filedAt: "2026-10-03T11:20:00",
    sections: [
      {
        title: "COVID-19",
        items: [
          { question: "Doses received", answer: "3" },
          { question: "Vaccine", answer: "Covishield (ChAdOx1)" },
          { question: "Last dose date", answer: "14/01/2023" },
        ],
      },
      {
        title: "Influenza",
        items: [
          { question: "Received this season", answer: "Yes" },
          { question: "Date administered", answer: "02/10/2026" },
          { question: "Site", answer: "Left deltoid" },
        ],
      },
      {
        title: "Pneumococcal",
        items: [
          { question: "PCV13", answer: "Yes" },
          { question: "PPSV23", answer: "Due" },
        ],
      },
      {
        title: "Tetanus",
        items: [{ question: "Last booster", answer: "2021" }],
      },
    ],
  },
  {
    id: "qr3",
    title: "Family History",
    filedBy: "Dr. Arjun Menon",
    filedAt: "2026-03-14T22:45:00",
    sections: [
      {
        title: "First-degree relatives",
        items: [
          {
            question: "Father",
            answer:
              "Type 2 diabetes mellitus; ischaemic heart disease – myocardial infarction at 61.",
          },
          {
            question: "Mother",
            answer: "Hypertension; osteoarthritis of both knees.",
          },
          { question: "Siblings", answer: "One brother – healthy" },
        ],
        subGroups: [
          {
            title: "Hereditary conditions",
            items: [
              { question: "Thalassaemia trait", answer: "No" },
              { question: "Haemophilia", answer: "No" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "qr4",
    title: "Height and Weight",
    filedBy: "Anu George",
    filedAt: "2025-07-21T09:05:00",
    sections: [
      {
        items: [
          { question: "Height", answer: "171", unit: "cm" },
          { question: "Weight", answer: "82.4", unit: "kg" },
          { question: "BMI", answer: "28.2", unit: "kg/m²" },
        ],
      },
    ],
  },
  {
    id: "qr5",
    title: "Insurance Details",
    filedBy: "Front Desk – Sreeja Nair",
    filedAt: "2024-08-12T10:30:00",
    enteredInError: true,
    sections: [
      {
        items: [
          { question: "Insurer", answer: "Star Health" },
          { question: "Policy number", answer: "P/171/0092" },
        ],
      },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

/** Upstream `formatDateTime()` default: `hh:mm A; DD/MM/YYYY`. */
const formatDateTime = (value: string) =>
  format(new Date(value), "hh:mm a; dd/MM/yyyy");

/* -------------------------------------------------------------------------- */
/*                              Shared primitives                             */
/* -------------------------------------------------------------------------- */

function TagBadge({ tag }: { tag: Tag }) {
  return (
    <Badge variant={tag.color} size="sm" className="capitalize">
      {tag.parent ? `${tag.parent} › ${tag.display}` : tag.display}
    </Badge>
  );
}

function PatientAvatar({ name }: { name: string }) {
  return (
    <Avatar shape="rounded" className="size-12 rounded-md">
      <AvatarFallback color="primary" className="text-base font-semibold">
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}

/** Upstream `PatientAge`: age text with the full breakdown on hover. */
function PatientAge() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="cursor-default">{PATIENT.age}</span>
      </TooltipTrigger>
      <TooltipContent>
        <span>{PATIENT.ageBreakdown}</span>
      </TooltipContent>
    </Tooltip>
  );
}

/** Upstream `RelativeDateTooltip`: relative phrase, absolute date on hover. */
function RelativeDateTooltip({ date }: { date: string }) {
  const dateObj = new Date(date);
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <time dateTime={dateObj.toISOString()}>
          {formatDistanceToNow(dateObj, { addSuffix: true })}
        </time>
      </TooltipTrigger>
      <TooltipContent>{format(dateObj, "PPp")}</TooltipContent>
    </Tooltip>
  );
}

/* -------------------------------------------------------------------------- */
/*                               Patient header                               */
/* -------------------------------------------------------------------------- */

/**
 * Upstream `PatientHeader` (default variant) with the hover card disabled.
 * Layout differs from upstream on purpose: the avatar sits on one row with
 * the single-line name + age/gender; identifiers and patient tags share a
 * second row (identifiers left, tags right).
 */
function PatientHeader() {
  return (
    <Card className="gap-0 rounded-sm bg-white pt-2 pb-2.5 text-base shadow-sm ring-0">
      <CardContent className="flex flex-col gap-3 px-2">
        <div className="flex min-w-0 flex-col gap-4 md:flex-row md:items-center md:gap-8">
          <div
            data-slot="patient-info-hover-card-trigger"
            className="flex max-w-full min-w-0 items-center gap-3 rounded-md text-left"
          >
            <div className="size-12 shrink-0">
              <PatientAvatar name={PATIENT.name} />
            </div>
            <div className="flex min-w-0 flex-col">
              <GroupTitle
                className="min-w-0 font-semibold wrap-break-word md:truncate"
                title={PATIENT.name}
              >
                {PATIENT.name}
              </GroupTitle>
              <Muted className="flex text-base leading-6 whitespace-nowrap">
                <PatientAge />, {PATIENT.gender}
              </Muted>
            </div>
          </div>
        </div>
        <PatientMetaRow />
      </CardContent>
    </Card>
  );
}

/** Items shown inline before the rest collapse behind a "+N More" button. */
const VISIBLE_IDENTIFIERS = 3;
const VISIBLE_TAGS = 3;

function IdentifierItem({ identifier }: { identifier: Identifier }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt>
        <Muted className="text-xs text-gray-500">{identifier.label}:</Muted>
      </dt>
      <dd className="flex h-5 items-center">
        <Small className="font-semibold text-gray-900">
          {identifier.value}
        </Small>
      </dd>
    </div>
  );
}

/** Underlined "+N More …" trigger that reveals the overflow in a popover. */
function MorePopover({
  label,
  ariaLabel,
  title,
  triggerClassName,
  children,
}: {
  label: string;
  ariaLabel: string;
  title: string;
  triggerClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="xs"
          className={cn(
            "h-auto px-6 py-2 text-sm font-semibold text-gray-900 underline underline-offset-2 hover:bg-transparent hover:text-gray-700 aria-expanded:bg-transparent aria-expanded:text-gray-900 md:h-auto [:active,[data-pressed]]:bg-transparent [:active,[data-pressed]]:inset-shadow-none",
            triggerClassName
          )}
          aria-label={ariaLabel}
        >
          {label}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        alignOffset={24}
        sideOffset={0}
        aria-label={title}
        className="max-h-80 w-72 max-w-[calc(100vw-2rem)] gap-3 overflow-y-auto p-4"
      >
        <EyebrowTitle className="text-muted-foreground font-semibold">
          {title}
        </EyebrowTitle>
        {children}
      </PopoverContent>
    </Popover>
  );
}

/** Two columns: identifiers flush left, patient tags flush right. */
function PatientMetaRow() {
  const visible = PATIENT.identifiers.slice(0, VISIBLE_IDENTIFIERS);
  const hidden = PATIENT.identifiers.slice(VISIBLE_IDENTIFIERS);

  return (
    <div className="flex w-full flex-wrap items-start gap-x-17 gap-y-3">
      <div className="flex min-w-0 flex-wrap items-baseline-last gap-x-6 gap-y-2">
        <dl className="contents">
          {visible.map((identifier) => (
            <IdentifierItem key={identifier.label} identifier={identifier} />
          ))}
        </dl>
        {hidden.length > 0 && (
          <MorePopover
            label={`+${hidden.length} More IDs`}
            ariaLabel={`Patient identifiers: ${hidden.length} more`}
            title="Patient identifiers"
            triggerClassName="-mb-2 -ml-6"
          >
            <dl className="space-y-2">
              {hidden.map((identifier) => (
                <IdentifierItem
                  key={identifier.label}
                  identifier={identifier}
                />
              ))}
            </dl>
          </MorePopover>
        )}
      </div>
      <PatientTagsDisplay />
    </div>
  );
}

function PatientTagsDisplay() {
  if (PATIENT.tags.length === 0) return null;
  const visible = PATIENT.tags.slice(0, VISIBLE_TAGS);
  const hidden = PATIENT.tags.slice(VISIBLE_TAGS);

  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <Muted id="patient-tags-label" className="text-xs text-gray-500">
        Patient Tags
      </Muted>
      <div className="flex flex-wrap items-center gap-2 md:justify-end">
        <div
          role="list"
          aria-labelledby="patient-tags-label"
          className="flex flex-wrap gap-2 whitespace-nowrap"
        >
          {visible.map((tag) => (
            <TagBadge key={tag.id} tag={tag} />
          ))}
        </div>
        {hidden.length > 0 && (
          <MorePopover
            label={`+${hidden.length} More`}
            ariaLabel={`Patient tags: ${hidden.length} more`}
            title="Patient tags"
            triggerClassName="-mx-6 -my-2"
          >
            <div role="list" className="flex flex-wrap gap-2">
              {hidden.map((tag) => (
                <TagBadge key={tag.id} tag={tag} />
              ))}
            </div>
          </MorePopover>
        )}
      </div>
    </div>
  );
}

function PatientDeceasedInfo() {
  if (!PATIENT.deceasedAt) return null;
  const date = new Date(PATIENT.deceasedAt);
  return (
    <Card className="flex flex-row flex-wrap items-center justify-center gap-4 rounded-sm border-red-400 bg-red-100 p-2 py-2 shadow-sm md:p-4">
      <Badge variant="destructive" className="items-center rounded-sm px-1.5">
        Deceased
      </Badge>
      <Small className="font-semibold text-red-950">
        Passed away on {format(date, "MMMM dd, yyyy")}, at{" "}
        {format(date, "hh:mm a")}
      </Small>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 Tab strip                                  */
/* -------------------------------------------------------------------------- */

/** Must be rendered inside the page-level `<Tabs>` root. */
function PatientTabStrip() {
  return (
    <nav className="sticky top-0 z-9 mt-4 w-full bg-gray-50">
      <ScrollArea className="w-full">
        {/* Bottom padding keeps the overlay scrollbar below the active-tab underline. */}
        <div className="pb-2.5">
          <TabsList
            variant="line"
            className="h-auto w-full gap-0 border-b border-gray-200 p-0 md:h-auto"
          >
            {PATIENT_TABS.map((tab) => (
              <TabsTrigger
                key={tab.key}
                value={tab.key}
                className="h-auto min-h-0 rounded-none px-4 py-2 text-gray-600 hover:bg-gray-100 hover:text-gray-900 data-active:text-green-800 data-active:after:-bottom-px data-active:after:h-1 data-active:after:rounded-none data-active:after:bg-green-800 md:px-4 md:data-active:after:h-0.5"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </nav>
  );
}

/* -------------------------------------------------------------------------- */
/*                          Questionnaire responses                           */
/* -------------------------------------------------------------------------- */

function ResponseRows({
  items,
  className,
}: {
  items: ResponseItem[];
  className?: string;
}) {
  if (!items.length) return null;
  return (
    <Table className={className}>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.question}>
            <TableCell className="w-2/5 align-top text-sm whitespace-normal text-gray-600">
              {item.question}
            </TableCell>
            <TableCell className="align-top text-sm font-medium whitespace-pre-wrap text-gray-900">
              {item.answer}
              {item.unit && (
                <span className="ml-1 font-normal text-gray-600">
                  {item.unit}
                </span>
              )}
              {item.note && (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      size="xs"
                      className="ml-2 h-6 px-2 text-xs md:h-6"
                    >
                      See Note
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="max-w-[90vw] p-3">
                    <Muted className="text-xs whitespace-pre-wrap text-gray-700">
                      {item.note}
                    </Muted>
                  </PopoverContent>
                </Popover>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/** Upstream `GroupFrame`: nested groups keep the parent's value column. */
function GroupFrame({
  title,
  depth,
  children,
}: {
  title: string;
  depth: number;
  children: React.ReactNode;
}) {
  if (depth === 0) {
    return (
      <section className="min-w-0 pt-2">
        <EyebrowTitle className="pb-0.5 font-semibold text-gray-900">
          {title}
        </EyebrowTitle>
        {children}
      </section>
    );
  }
  return (
    <section className="min-w-0 border-t border-gray-100 pt-2">
      <EyebrowTitle className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
        {title}
      </EyebrowTitle>
      {children}
    </section>
  );
}

function QuestionGroup({
  section,
  isSingleGroup,
}: {
  section: ResponseSection;
  isSingleGroup: boolean;
}) {
  // Long answers read better in a single column.
  const hasLongText = section.items.some((item) => item.answer.length > 50);
  const twoColumns = isSingleGroup && !hasLongText;
  const midPoint = twoColumns
    ? Math.ceil(section.items.length / 2)
    : section.items.length;
  const left = section.items.slice(0, midPoint);
  const right = section.items.slice(midPoint);

  return (
    <GroupFrame title={section.title ?? ""} depth={0}>
      <div
        className={cn(
          "min-w-0",
          twoColumns && "grid gap-x-6 @3xl/response-card:grid-cols-2"
        )}
      >
        <ResponseRows items={left} />
        {right.length > 0 && (
          <ResponseRows
            items={right}
            className="border-t border-gray-100 @3xl/response-card:border-t-0"
          />
        )}
      </div>
      {section.subGroups?.map((sub) => (
        <GroupFrame key={sub.title} title={sub.title} depth={1}>
          <ResponseRows items={sub.items} />
        </GroupFrame>
      ))}
    </GroupFrame>
  );
}

function ResponseCardContent({ item }: { item: QuestionnaireResponse }) {
  const sections = item.sections;
  // Split groups into two columns only if there are enough items.
  const twoColumns = sections.length > 3;
  const midPoint = twoColumns
    ? Math.ceil(sections.length / 2)
    : sections.length;
  const left = sections.slice(0, midPoint);
  const right = twoColumns ? sections.slice(midPoint) : [];

  const renderColumn = (column: ResponseSection[]) =>
    column.map((section, index) =>
      section.title ? (
        <QuestionGroup
          key={section.title}
          section={section}
          isSingleGroup={sections.length === 1}
        />
      ) : (
        <ResponseRows key={`rows-${index}`} items={section.items} />
      )
    );

  const leftLast = left.at(-1);
  const rightFirst = right[0];
  // When the columns stack, a split inside a run of rows must read as one list.
  const rightContinuesRows =
    leftLast !== undefined &&
    !leftLast.title &&
    rightFirst !== undefined &&
    !rightFirst.title;

  return (
    <div className="w-full">
      <div
        className={cn(
          "grid gap-x-6",
          twoColumns
            ? "grid-cols-1 @3xl/response-card:grid-cols-2"
            : "grid-cols-1"
        )}
      >
        <div className="flex min-w-0 flex-col divide-y divide-gray-200">
          {renderColumn(left)}
        </div>
        {right.length > 0 && (
          <div
            className={cn(
              "flex min-w-0 flex-col divide-y divide-gray-200 border-t @3xl/response-card:border-t-0",
              rightContinuesRows ? "border-gray-100" : "border-gray-200"
            )}
          >
            {renderColumn(right)}
          </div>
        )}
      </div>

      <div className="mt-2 flex flex-col border-t border-gray-100 pt-2 @md/response-card:flex-row @md/response-card:items-center @md/response-card:justify-between">
        <Muted className="text-xs text-gray-600">
          filed by{" "}
          <span className="font-medium text-gray-700">{item.filedBy}</span>
        </Muted>
        <Muted className="text-xs text-gray-600">
          at{" "}
          <span className="font-medium text-gray-700">
            {formatDateTime(item.filedAt)}
          </span>
        </Muted>
      </div>
    </div>
  );
}

function ResponseActionsMenu({ item }: { item: QuestionnaireResponse }) {
  if (item.enteredInError) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          className="size-7 text-gray-500 no-underline md:size-7"
          aria-label="More Actions"
        >
          <MoreVertical className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>
          <Printer className="size-4" />
          Print this response
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Printer className="size-4" />
          Print all {item.title} responses
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-red-500 focus:text-red-700">
          <BanIcon className="size-4" />
          Mark as entered in error
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Upstream `ResponseCard`, presentation="default". */
function ResponseCard({ item }: { item: QuestionnaireResponse }) {
  const isEnteredInError = !!item.enteredInError;
  const [isExpanded, setIsExpanded] = useState(!isEnteredInError);

  return (
    <Card
      className={cn(
        "@container/response-card min-w-0 gap-0 rounded-md border border-gray-200 bg-white py-0 shadow-none ring-0",
        isEnteredInError && "opacity-70"
      )}
    >
      <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
        <CollapsibleTrigger asChild nativeButton={false}>
          <CardHeader
            className={cn(
              "flex cursor-pointer flex-row items-center gap-1 rounded-t-md px-3 py-2",
              isEnteredInError && "hover:bg-gray-50"
            )}
          >
            <CardTitle className="text-base font-medium">
              {item.title}
            </CardTitle>
            {isEnteredInError && (
              <Badge variant="destructive" className="ml-2">
                Entered in Error
              </Badge>
            )}
            <div className="ml-auto flex shrink-0 items-center gap-1">
              {isEnteredInError && (
                <ChevronDown
                  className={cn(
                    "size-4 text-gray-500 transition-transform",
                    isExpanded && "rotate-180"
                  )}
                />
              )}
              <div onClick={(e) => e.stopPropagation()}>
                <ResponseActionsMenu item={item} />
              </div>
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="px-3 pt-0 pb-3">
            <ResponseCardContent item={item} />
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

/**
 * Flip to `true` to render the sample response cards instead of the empty
 * state.
 */
const SHOW_SAMPLE_RESPONSES = false;

/** Designed empty state shown when the patient has no questionnaire responses. */
function NoPatientUpdates({
  onValueChange,
}: {
  onValueChange: (value: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const searchId = useId();
  const searchTerm = search.trim().toLowerCase();
  const questionnaires = QUESTIONNAIRES.filter((questionnaire) =>
    `${questionnaire.title} ${questionnaire.description}`
      .toLowerCase()
      .includes(searchTerm)
  );

  return (
    <Empty className="rounded-xl border border-dashed border-gray-200 bg-linear-to-b from-white to-gray-50 px-6 py-16 shadow-none">
      <EmptyHeader className="max-w-md gap-3">
        <EmptyMedia
          variant="icon"
          className="border-primary-200 bg-primary-50 text-primary mb-1 size-14 rounded-2xl border [&_svg:not([class*='size-'])]:size-6"
        >
          <FileText strokeWidth={1.75} />
        </EmptyMedia>
        <EmptyTitle className="text-lg font-semibold text-gray-900">
          No patient updates yet
        </EmptyTitle>
      </EmptyHeader>
      <EmptyContent className="gap-3">
        <Muted className="text-xs text-gray-500">
          Choose a questionnaire to record new or updated patient information.
        </Muted>
        <Dialog
          open={open}
          onOpenChange={(nextOpen) => {
            setOpen(nextOpen);
            if (!nextOpen) setSearch("");
          }}
        >
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus data-icon="inline-start" />
              Record an Update
            </Button>
          </DialogTrigger>
          <DialogContent
            className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl"
            innerClassName="gap-5"
          >
            <DialogHeader className="border-0 pb-0">
              <DialogTitle>Choose a questionnaire</DialogTitle>
              <DialogDescription>
                Find the right form for this update.
              </DialogDescription>
            </DialogHeader>
            <Field>
              <FieldLabel htmlFor={searchId}>Search questionnaires</FieldLabel>
              <Input
                id={searchId}
                type="search"
                placeholder="Search by name or keyword"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </Field>
            {questionnaires.length > 0 ? (
              <ul
                aria-label="Questionnaires"
                className="max-h-80 overflow-y-auto rounded-md border p-1"
              >
                {questionnaires.map((questionnaire) => (
                  <li key={questionnaire.id}>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-auto min-h-10 w-full justify-start px-3 py-2 text-left font-normal tracking-normal whitespace-normal no-underline"
                      onClick={() => {
                        setOpen(false);
                        setSearch("");
                        onValueChange(questionnaire.id);
                      }}
                    >
                      {questionnaire.title}
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p role="status" className="text-muted-foreground text-sm">
                No questionnaires found.
              </p>
            )}
          </DialogContent>
        </Dialog>
      </EmptyContent>
    </Empty>
  );
}

/* -------------------------------------------------------------------------- */
/*                             Questionnaire form                             */
/* -------------------------------------------------------------------------- */

function QuestionField({
  questionnaireId,
  question,
}: {
  questionnaireId: string;
  question: QuestionDef;
}) {
  const fieldId = `${questionnaireId}-${question.id}`;

  switch (question.type) {
    case "string":
      return (
        <Field>
          <FieldLabel htmlFor={fieldId}>{question.text}</FieldLabel>
          <Input id={fieldId} placeholder={question.placeholder} />
        </Field>
      );
    case "text":
      return (
        <Field>
          <FieldLabel htmlFor={fieldId}>{question.text}</FieldLabel>
          <Textarea id={fieldId} rows={3} placeholder={question.placeholder} />
        </Field>
      );
    case "date":
      return (
        <Field>
          <FieldLabel htmlFor={fieldId}>{question.text}</FieldLabel>
          <Input id={fieldId} type="date" className="w-fit" />
        </Field>
      );
    case "number":
      return (
        <Field>
          <FieldLabel htmlFor={fieldId}>{question.text}</FieldLabel>
          <div className="flex items-center gap-2">
            <Input
              id={fieldId}
              type="number"
              inputMode="decimal"
              className="w-32"
            />
            {question.unit && (
              <Muted className="text-sm">{question.unit}</Muted>
            )}
          </div>
        </Field>
      );
    case "choice":
      return (
        <FieldSet>
          <FieldLegend variant="label">{question.text}</FieldLegend>
          <RadioGroup className="flex flex-wrap gap-x-5 gap-y-2">
            {question.options.map((option) => {
              const optionId = `${fieldId}-${option}`;
              return (
                <div key={option} className="flex items-center gap-2">
                  <RadioGroupItem value={option} id={optionId} />
                  <Label htmlFor={optionId} className="font-normal">
                    {option}
                  </Label>
                </div>
              );
            })}
          </RadioGroup>
        </FieldSet>
      );
    case "multi_choice":
      return (
        <FieldSet>
          <FieldLegend variant="label">{question.text}</FieldLegend>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {question.options.map((option) => {
              const optionId = `${fieldId}-${option}`;
              return (
                <div key={option} className="flex items-center gap-2">
                  <Checkbox id={optionId} name={fieldId} />
                  <Label htmlFor={optionId} className="font-normal">
                    {option}
                  </Label>
                </div>
              );
            })}
          </div>
        </FieldSet>
      );
    case "boolean":
      return (
        <Field orientation="horizontal">
          <Checkbox id={fieldId} name={fieldId} />
          <FieldLabel htmlFor={fieldId} className="font-normal">
            {question.text}
          </FieldLabel>
        </Field>
      );
  }
}

/* -------------------------------------------------------------------------- */
/*                          Questionnaire fill page                           */
/* -------------------------------------------------------------------------- */

/**
 * Upstream `QuestionnaireFillPage` (route
 * `/facility/:facilityId/patient/:patientId/questionnaire/:questionnaireId`).
 * The fill routes opt out of the app sidebar and render a fullscreen frame
 * with two browser-style tabs: the questionnaire and the patient's clinical
 * history. Static: no autosave, drafts or submission.
 */
const CLINICAL_HISTORY_TABS = [
  { key: "responses", label: "Responses" },
  { key: "diagnostic_reports", label: "Diagnostic Reports" },
  { key: "past_symptoms", label: "Past Symptoms" },
  { key: "past_diagnoses", label: "Past Diagnoses" },
  { key: "past_procedures", label: "Past Procedures" },
  { key: "allergies", label: "Allergies" },
  { key: "past_medications", label: "Past Medications" },
  { key: "immunizations", label: "Immunizations" },
] as const;

const fillSessionTabClassName = cn(
  "shrink-0 px-4 py-2.5 text-sm font-medium focus-visible:z-10 focus-visible:ring-inset",
  "group-data-[variant=browser]/tabs-list:border-gray-300 group-data-[variant=browser]/tabs-list:bg-gray-100 group-data-[variant=browser]/tabs-list:text-gray-600",
  "group-data-[variant=browser]/tabs-list:data-active:border-gray-300 group-data-[variant=browser]/tabs-list:data-active:border-b-white group-data-[variant=browser]/tabs-list:data-active:bg-white group-data-[variant=browser]/tabs-list:data-active:text-gray-900"
);

/** Upstream `FormCanvas`: title, meta line and the question blocks. */
function FillCanvas({
  questionnaire,
  compact = false,
}: {
  questionnaire: QuestionnaireDef;
  /** Collapsed-session mode: the collapsible header already names the form. */
  compact?: boolean;
}) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      {!compact && (
        <div className="flex items-baseline justify-between gap-3 pb-4">
          <div className="min-w-0 space-y-1">
            <GroupTitle className="font-semibold tracking-tight text-gray-900">
              {questionnaire.title}
            </GroupTitle>
            <Muted className="text-gray-500">{questionnaire.description}</Muted>
            <Muted className="text-xs text-gray-400">
              {questionnaire.questions.length} questions
            </Muted>
          </div>
        </div>
      )}
      <div className={compact ? "space-y-3" : "space-y-4"}>
        {questionnaire.questions.map((question) => (
          <div
            key={question.id}
            data-question-id={question.id}
            className={cn(
              "scroll-mt-24 rounded-lg border border-gray-200 bg-white",
              compact ? "p-3" : "p-4"
            )}
          >
            <QuestionField
              questionnaireId={questionnaire.id}
              question={question}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/** 36px ghost icon buttons in a collapsed form header: no hover, pressed or open-state styling. */
const fillFormIconButtonClassName = cn(
  "shrink-0 text-gray-500 hover:bg-transparent hover:text-gray-500 dark:hover:bg-transparent",
  "aria-expanded:bg-transparent aria-expanded:text-gray-500",
  "[:active,[data-pressed]]:bg-transparent [:active,[data-pressed]]:inset-shadow-none"
);

/**
 * One questionnaire in the fill session. The active form renders as the open
 * canvas; earlier forms collapse into a card that still holds their answers
 * (`keepMounted`), so switching never discards what was filled in.
 */
function FillFormBlock({
  questionnaire,
  active,
  onRemove,
  className,
}: {
  questionnaire: QuestionnaireDef;
  active: boolean;
  onRemove?: () => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Collapsible
      open={active || open}
      onOpenChange={setOpen}
      data-form-id={questionnaire.id}
      className={cn(
        "min-w-0",
        !active && "rounded-lg border border-gray-200 bg-gray-50",
        className
      )}
    >
      {!active && (
        <div className="flex items-center gap-2 px-3 py-2.5">
          <CollapsibleTrigger asChild>
            <button
              type="button"
              className="min-w-0 flex-1 rounded-md text-left focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
            >
              <div className="flex items-center gap-2">
                <Small className="block truncate font-semibold text-gray-900">
                  {questionnaire.title}
                </Small>
                <Badge variant="success" size="sm">
                  Filled
                </Badge>
              </div>
              <Muted className="text-xs text-gray-500">
                {questionnaire.questions.length} questions
              </Muted>
            </button>
          </CollapsibleTrigger>
          {onRemove && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Remove ${questionnaire.title}`}
              title="Remove questionnaire"
              className={fillFormIconButtonClassName}
              onClick={onRemove}
            >
              <Trash2 aria-hidden />
            </Button>
          )}
          <CollapsibleTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Toggle ${questionnaire.title}`}
              className={cn(fillFormIconButtonClassName, "group/chevron")}
            >
              <ChevronDown
                className="transition-transform group-data-panel-open/chevron:rotate-180"
                aria-hidden
              />
            </Button>
          </CollapsibleTrigger>
        </div>
      )}
      <CollapsibleContent
        keepMounted
        className={cn(!active && "border-t border-gray-200 p-3")}
      >
        <FillCanvas questionnaire={questionnaire} compact={!active} />
      </CollapsibleContent>
    </Collapsible>
  );
}

/** Upstream `QuestionnaireSearch` as used by the fill page's add button. */
function AddQuestionnairePicker({
  options,
  onSelect,
}: {
  options: QuestionnaireDef[];
  onSelect: (questionnaire: QuestionnaireDef) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="border-primary-600 text-primary-800"
          disabled={options.length === 0}
        >
          <Plus className="size-4" />
          Add Questionnaire
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label="Add questionnaire"
        className="w-80 max-w-[calc(100vw-2rem)] gap-0 overflow-hidden p-0"
      >
        <Command>
          <CommandInput placeholder="Search questionnaires…" />
          <CommandList>
            <CommandEmpty>No questionnaires found.</CommandEmpty>
            <CommandGroup>
              {options.map((questionnaire) => (
                <CommandItem
                  key={questionnaire.id}
                  value={questionnaire.title}
                  onSelect={() => {
                    onSelect(questionnaire);
                    setOpen(false);
                  }}
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-gray-900">
                      {questionnaire.title}
                    </div>
                    <Muted className="truncate text-xs">
                      {questionnaire.description}
                    </Muted>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

/** Tab 2: the patient's clinical history, embedded with its own sub-tabs. */
function ClinicalHistoryTab() {
  const [tab, setTab] =
    useState<(typeof CLINICAL_HISTORY_TABS)[number]["key"]>("responses");
  const current = CLINICAL_HISTORY_TABS.find((t) => t.key === tab)!;

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => setTab(value as typeof tab)}
      className="min-w-0 gap-0"
    >
      <ScrollArea className="w-full">
        <div className="pb-2.5">
          <TabsList
            variant="line"
            className="h-auto w-full gap-0 border-b border-gray-200 p-0 md:h-auto"
          >
            {CLINICAL_HISTORY_TABS.map((item) => (
              <TabsTrigger
                key={item.key}
                value={item.key}
                className="h-auto min-h-0 rounded-none px-4 py-2 text-gray-600 hover:bg-gray-100 hover:text-gray-900 data-active:text-green-800 data-active:after:-bottom-px data-active:after:h-0.5 data-active:after:rounded-none data-active:after:bg-green-800 md:px-4"
              >
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
      <TabsContent value={tab} className="mt-4 text-base">
        {tab === "responses" ? (
          <ul className="grid gap-3">
            {QUESTIONNAIRE_RESPONSES.map((item) => (
              <li key={item.id}>
                <ResponseCard item={item} />
              </li>
            ))}
          </ul>
        ) : (
          <Empty className="h-48 border border-dashed border-gray-200 bg-white">
            <EmptyHeader>
              <EmptyTitle className="text-sm">
                No {current.label.toLowerCase()} recorded
              </EmptyTitle>
              <EmptyDescription className="text-xs">
                Records added during encounters will appear here.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </TabsContent>
    </Tabs>
  );
}

function QuestionnaireFillPage({
  questionnaire,
  onClose,
}: {
  questionnaire: QuestionnaireDef;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<"questionnaire" | "history">("questionnaire");
  const [dirty, setDirty] = useState(false);
  // Session forms in the order they were added; the latest one is the open canvas.
  const [forms, setForms] = useState<QuestionnaireDef[]>([questionnaire]);
  const [activeId, setActiveId] = useState(questionnaire.id);
  const completedCount = forms.length - 1;
  const remaining = QUESTIONNAIRES.filter(
    (candidate) => !forms.some((form) => form.id === candidate.id)
  );

  const addQuestionnaire = (next: QuestionnaireDef) => {
    setForms((current) => [...current, next]);
    setActiveId(next.id);
  };

  const removeQuestionnaire = (id: string) => {
    setForms((current) => current.filter((form) => form.id !== id));
  };

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => setTab(value as typeof tab)}
      className="gap-0"
    >
      <div
        role="dialog"
        aria-label={questionnaire.title}
        className="bg-background fixed inset-0 z-40 flex flex-col text-gray-950"
        onKeyDown={(event) => {
          if (event.key === "Escape" && !event.defaultPrevented) {
            event.preventDefault();
            onClose();
          }
        }}
      >
        {/* Upstream FillShell header strip */}
        <div className="sticky top-0 z-30 flex shrink-0 items-end justify-between gap-2 bg-gray-200 px-4 pt-3 md:px-6">
          <div className="min-w-0 flex-1 overflow-x-auto">
            <TabsList variant="browser" className="gap-2 border-gray-300">
              <TabsTrigger
                value="questionnaire"
                className={fillSessionTabClassName}
              >
                Questionnaire
                {dirty && (
                  <Badge
                    size="sm"
                    className="ml-1 rounded-sm border-transparent bg-indigo-100 px-1.5 text-indigo-900"
                  >
                    Draft
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="history" className={fillSessionTabClassName}>
                Patient Clinical History
              </TabsTrigger>
            </TabsList>
          </div>
          <div className="mb-2 flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="shrink-0 border-gray-300 shadow-xs hover:border-red-300 hover:bg-red-50 hover:text-red-700"
              aria-label="Close"
              aria-keyshortcuts="Escape"
              title="Close"
              onClick={onClose}
            >
              <X className="size-4" aria-hidden />
            </Button>
          </div>
        </div>

        <TabsContent
          value="questionnaire"
          className="flex min-h-0 flex-1 flex-col bg-white"
        >
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="px-4 pt-3 pb-4 md:px-8">
              <PatientHeader />
            </div>
            {/* Bounded questionnaire section: hugs its content; footer scrolls with the card */}
            <div className="mx-4 mb-4 overflow-hidden rounded-md border border-gray-200 bg-white md:mx-8">
              <section
                aria-label="Form canvas"
                className="min-w-0 p-6"
                onInput={() => setDirty(true)}
              >
                {/* All forms stay siblings with stable keys so moving one to the
                    collapsed column never remounts its inputs. On md+ the active
                    canvas spans every collapsed row plus a trailing 1fr row, so
                    its height never spreads the collapsed cards apart. */}
                <div
                  className={cn(
                    "grid items-start gap-x-6 gap-y-6",
                    completedCount > 0 &&
                      "md:grid-cols-[18rem_minmax(0,48rem)] md:[grid-template-rows:repeat(var(--completed),auto)_minmax(0,1fr)]"
                  )}
                  style={
                    {
                      "--completed": completedCount,
                      "--rows": completedCount + 1,
                    } as React.CSSProperties
                  }
                >
                  {forms.map((form) => {
                    const active = form.id === activeId;
                    return (
                      <FillFormBlock
                        key={form.id}
                        questionnaire={form}
                        active={active}
                        onRemove={
                          active
                            ? undefined
                            : () => removeQuestionnaire(form.id)
                        }
                        className={
                          completedCount > 0
                            ? active
                              ? "md:col-start-2 md:[grid-row:1/span_var(--rows)]"
                              : "md:col-start-1"
                            : undefined
                        }
                      />
                    );
                  })}
                  <div
                    className={cn(
                      "mx-auto -mt-2 flex w-full max-w-3xl justify-start",
                      completedCount > 0 && "md:col-start-2"
                    )}
                  >
                    <AddQuestionnairePicker
                      options={remaining}
                      onSelect={addQuestionnaire}
                    />
                  </div>
                </div>
              </section>
              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-gray-200 bg-gray-50 px-4 py-3 md:px-6">
                <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    className="font-semibold underline underline-offset-4"
                    onClick={onClose}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    aria-keyshortcuts="Shift+Enter"
                    className="shadow-primary/20 shadow-xs not-disabled:inset-shadow-none"
                  >
                    <Check className="size-4" />
                    Save Changes
                    <kbd
                      aria-hidden
                      className="hidden rounded border border-white/20 px-1 text-[10px] font-normal sm:inline-flex"
                    >
                      ⇧↵
                    </kbd>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent
          value="history"
          className="min-h-0 flex-1 overflow-y-auto bg-white px-4 py-6 md:px-6"
        >
          <ClinicalHistoryTab />
        </TabsContent>
      </div>
    </Tabs>
  );
}

function QuestionnaireResponsesList({
  onSelect,
}: {
  onSelect: (id: string | null) => void;
}) {
  const responses = SHOW_SAMPLE_RESPONSES ? QUESTIONNAIRE_RESPONSES : [];

  return (
    <section aria-label="Questionnaire Responses" className="min-w-0 space-y-3">
      <div className="max-w-full">
        {responses.length === 0 ? (
          <NoPatientUpdates onValueChange={onSelect} />
        ) : (
          <ul className="grid gap-3">
            {responses.map((item) => (
              <li key={item.id}>
                <ResponseCard item={item} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                                Updates tab                                 */
/* -------------------------------------------------------------------------- */

/**
 * Upstream `PatientDetailsTab/patientUpdates.tsx`. The header "Add Patient
 * Updates" button is intentionally omitted; the empty state carries the CTA.
 */
function UpdatesTab({ onSelect }: { onSelect: (id: string | null) => void }) {
  return (
    <div className="mt-4 px-3 md:px-0">
      <div className="mb-4 flex items-center justify-between">
        <SubsectionTitle>Updates</SubsectionTitle>
      </div>
      <QuestionnaireResponsesList onSelect={onSelect} />
    </div>
  );
}

function PlaceholderTab({ tab }: { tab: PatientTabDef }) {
  const Icon = tab.icon;
  return (
    <div className="mt-4 px-3 md:px-0">
      <SubsectionTitle className="mb-4">{tab.label}</SubsectionTitle>
      <Empty className="h-64 border bg-white">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Icon />
          </EmptyMedia>
          <EmptyTitle className="text-sm">{tab.label}</EmptyTitle>
          <EmptyDescription className="text-xs">
            This tab is out of scope for the template. Switch back to{" "}
            <span className="font-medium">Updates</span> to see the full layout.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                               Actions panel                                */
/* -------------------------------------------------------------------------- */

function ActionsPanel() {
  return (
    <aside className="sticky top-20 mx-4 mt-8 h-full md:mx-0 lg:basis-1/6">
      <section className="mb-4 space-y-2 md:flex">
        <div className="w-full lg:mx-0">
          <Large className="text-gray-900">Actions</Large>
          <div className="mt-2 h-full space-y-2">
            <Button variant="outline" className="w-full">
              Patient Home
            </Button>
          </div>
        </div>
      </section>
      <Separator className="bg-gray-200" />
      <div
        id="actions"
        className="my-2 flex h-full flex-col justify-between space-y-2"
      >
        <div className="my-1 rounded-sm py-2">
          <AuditEntry
            label="Last updated by"
            name={PATIENT.updatedBy}
            date={PATIENT.updatedAt}
          />
          <AuditEntry
            className="mt-4"
            label="Patient profile created by"
            name={PATIENT.createdBy}
            date={PATIENT.createdAt}
          />
        </div>
      </div>
    </aside>
  );
}

function AuditEntry({
  label,
  name,
  date,
  className,
}: {
  label: string;
  name: string;
  date: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <Muted className="text-xs text-gray-600">{label}</Muted>
      <Small className="block leading-5 font-semibold text-gray-900">
        {name}
      </Small>
      <Muted className="text-xs whitespace-normal text-gray-900">
        <RelativeDateTooltip date={date} />
      </Muted>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                Page assembly                               */
/* -------------------------------------------------------------------------- */

export function PatientUpdatesTemplate() {
  const [tab, setTab] = useState<PatientTabKey>("updates");
  const tabDef = PATIENT_TABS.find((t) => t.key === tab) ?? PATIENT_TABS[3];
  const [questionnaireId, setQuestionnaireId] = useState<string | null>(null);
  const questionnaire =
    QUESTIONNAIRES.find((q) => q.id === questionnaireId) ?? null;

  return (
    <div className="w-full flex-1 bg-gray-50 p-4 text-gray-950 md:p-6">
      <div className="w-full">
        {/* Picking a questionnaire navigates to the fullscreen fill route. */}
        {questionnaire && (
          <QuestionnaireFillPage
            key={questionnaire.id}
            questionnaire={questionnaire}
            onClose={() => setQuestionnaireId(null)}
          />
        )}
        {/* Upstream <Page title="Patient Details" options={<BookAppointmentSheet />}> */}
        <header className="mb-5 flex flex-col gap-3 md:min-h-10 md:flex-row md:items-center md:justify-between md:gap-4">
          <div className="flex min-w-0 flex-wrap items-center gap-2 *:min-w-0">
            <SectionTitle>Patient Details</SectionTitle>
          </div>
          <div className="flex md:flex-wrap md:items-center md:justify-end md:gap-2">
            <Button className="w-full md:w-auto">Schedule Appointment</Button>
          </div>
        </header>

        <Tabs
          value={tab}
          onValueChange={(value) => setTab(value as PatientTabKey)}
          className="w-full gap-0"
        >
          <div className="flex flex-col gap-2">
            <PatientHeader />
            <PatientDeceasedInfo />
          </div>

          <PatientTabStrip />

          <div className="lg:flex">
            <TabsContent
              value={tab}
              className="h-full min-w-0 text-base lg:mr-7 lg:basis-5/6"
            >
              {tab === "updates" ? (
                <UpdatesTab onSelect={setQuestionnaireId} />
              ) : (
                <PlaceholderTab tab={tabDef} />
              )}
            </TabsContent>
            {tab !== "notes" && <ActionsPanel />}
          </div>
        </Tabs>
      </div>
    </div>
  );
}
