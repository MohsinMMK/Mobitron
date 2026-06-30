"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  BatteryCharging,
  Camera,
  Check,
  ChevronRight,
  CircleAlert,
  Cpu,
  Headphones,
  ImagePlus,
  Laptop,
  Loader2,
  MonitorSmartphone,
  Phone,
  Smartphone,
  Tablet,
  Watch,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import {
  findRepairPath,
  getBrandsForCategory,
  getIssuesForCategory,
  getModelsForBrand,
  getModelsForSeries,
  getModelSeriesForBrand,
  seededCatalog,
} from "@/lib/catalog";
import {
  repairRequestSchema,
  type RepairRequestFormValues,
} from "@/lib/schemas";
import type { RepairRequest } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  brandVisuals,
  categoryVisuals,
  getBrandIdentity,
  issueVisuals,
  modelVisuals,
  type BrandIdentity,
} from "./repair-flow-visuals";

const stepLabels = ["Device", "Brand", "Model", "Issue", "Photos", "Contact"];

const draftKey = "mobitron.repairWizardDraft.v1";

type WizardDraft = {
  step: number;
  values: Partial<RepairRequestFormValues>;
};

function readDraft(sourcePath: string): WizardDraft {
  if (typeof window === "undefined") {
    return { step: 0, values: { sourcePath } };
  }

  try {
    const raw = window.sessionStorage.getItem(draftKey);
    if (!raw) return { step: 0, values: { sourcePath } };

    const parsed = JSON.parse(raw) as WizardDraft;
    return {
      step:
        Number.isInteger(parsed.step) &&
        parsed.step >= 0 &&
        parsed.step < stepLabels.length
          ? parsed.step
          : 0,
      values: {
        ...parsed.values,
        sourcePath,
        photoUrls: [],
      },
    };
  } catch {
    return { step: 0, values: { sourcePath } };
  }
}

function writeDraft(step: number, values: Partial<RepairRequestFormValues>) {
  if (typeof window === "undefined") return;

  const hasMeaningfulDraft =
    step > 0 ||
    Boolean(
      values.categorySlug ||
        values.brandSlug ||
        values.modelSlug ||
        values.issueSlug ||
        values.customerName ||
        values.phone ||
        values.whatsapp ||
        values.address ||
        values.notes,
    );

  if (!hasMeaningfulDraft) {
    clearDraft();
    return;
  }

  window.sessionStorage.setItem(
    draftKey,
    JSON.stringify({
      step,
      values: {
        ...values,
        photoUrls: [],
      },
    }),
  );
}

function clearDraft() {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(draftKey);
}

const categoryIcons = {
  mobile: Smartphone,
  tablet: Tablet,
  laptop: Laptop,
  watch: Watch,
  audio: Headphones,
};

const issueIcons = {
  "screen-repair": MonitorSmartphone,
  "battery-replacement": BatteryCharging,
  "charging-port": Cpu,
  "speaker-mic": Headphones,
  "camera-repair": Camera,
  "keyboard-repair": Laptop,
  "water-damage": CircleAlert,
};

export function RepairWizard({
  sourcePath = "/",
  className,
}: {
  sourcePath?: string;
  className?: string;
}) {
  const [initialDraft] = useState(() => readDraft(sourcePath));
  const [step, setStep] = useState(initialDraft.step);
  const [draftRestored, setDraftRestored] = useState(initialDraft.step > 0);
  const [createdRequest, setCreatedRequest] = useState<RepairRequest | null>(
    null,
  );
  const [photoNames, setPhotoNames] = useState<string[]>([]);
  const [selectedPhotos, setSelectedPhotos] = useState<File[]>([]);
  const [seriesSlugOverride, setSeriesSlugOverride] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<RepairRequestFormValues>({
    resolver: zodResolver(repairRequestSchema),
    defaultValues: {
      customerName: "",
      phone: "",
      whatsapp: "",
      address: "",
      categorySlug: "",
      brandSlug: "",
      modelSlug: "",
      issueSlug: "",
      notes: "",
      ...initialDraft.values,
      sourcePath,
      photoUrls: [],
    },
    mode: "onChange",
  });

  const formValues = useWatch({ control: form.control });
  const categorySlug = useWatch({ control: form.control, name: "categorySlug" });
  const brandSlug = useWatch({ control: form.control, name: "brandSlug" });
  const modelSlug = useWatch({ control: form.control, name: "modelSlug" });
  const issueSlug = useWatch({ control: form.control, name: "issueSlug" });

  const brands = useMemo(
    () => (categorySlug ? getBrandsForCategory(categorySlug) : []),
    [categorySlug],
  );
  const models = useMemo(
    () =>
      categorySlug && brandSlug
        ? getModelsForBrand(categorySlug, brandSlug)
        : [],
    [brandSlug, categorySlug],
  );
  const modelSeries = useMemo(
    () =>
      categorySlug && brandSlug
        ? getModelSeriesForBrand(categorySlug, brandSlug)
        : [],
    [brandSlug, categorySlug],
  );
  const issues = useMemo(
    () => (categorySlug ? getIssuesForCategory(categorySlug) : []),
    [categorySlug],
  );
  const selectedModel = useMemo(
    () => models.find((model) => model.slug === modelSlug) ?? null,
    [modelSlug, models],
  );
  const selectedSeriesSlug = useMemo(() => {
    if (
      selectedModel?.seriesSlug &&
      modelSeries.some((series) => series.slug === selectedModel.seriesSlug)
    ) {
      return selectedModel.seriesSlug;
    }

    if (modelSeries.some((series) => series.slug === seriesSlugOverride)) {
      return seriesSlugOverride;
    }

    return modelSeries[0]?.slug ?? "";
  }, [modelSeries, selectedModel, seriesSlugOverride]);
  const visibleModels = useMemo(
    () =>
      categorySlug && brandSlug && selectedSeriesSlug && modelSeries.length > 1
        ? getModelsForSeries(categorySlug, brandSlug, selectedSeriesSlug)
        : models,
    [brandSlug, categorySlug, modelSeries.length, models, selectedSeriesSlug],
  );
  const selectedIssue = useMemo(
    () => issues.find((issue) => issue.slug === issueSlug) ?? null,
    [issueSlug, issues],
  );
  const selectedPath = useMemo(
    () =>
      categorySlug && brandSlug && modelSlug && issueSlug
        ? findRepairPath({ categorySlug, brandSlug, modelSlug, issueSlug })
        : null,
    [brandSlug, categorySlug, issueSlug, modelSlug],
  );
  const brandIdentity = getBrandIdentity(brandSlug, categorySlug);
  const brandSummary = brandIdentity
    ? [brandIdentity.displayName, selectedModel?.name, selectedIssue?.name]
        .filter(Boolean)
        .join(" · ")
    : "";
  const primaryButtonClass = brandIdentity
    ? brandIdentity.primaryButtonClass
    : "bg-[#181d26] hover:bg-[#0d1218] disabled:bg-[#9297a0]";

  useEffect(() => {
    if (createdRequest) return;
    writeDraft(step, form.getValues());
  }, [createdRequest, form, formValues, step]);

  function choose(field: keyof RepairRequestFormValues, value: string) {
    form.setValue(field, value, { shouldDirty: true, shouldValidate: true });

    if (field === "categorySlug") {
      setSeriesSlugOverride("");
      form.setValue("brandSlug", "");
      form.setValue("modelSlug", "");
      form.setValue("issueSlug", "");
    }
    if (field === "brandSlug") {
      setSeriesSlugOverride("");
      form.setValue("modelSlug", "");
    }
  }

  function chooseSeries(seriesSlug: string) {
    setSeriesSlugOverride(seriesSlug);

    const selectedModelInSeries = models.some(
      (model) => model.slug === modelSlug && model.seriesSlug === seriesSlug,
    );

    if (!selectedModelInSeries) {
      form.setValue("modelSlug", "", {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  }

  function chooseAndContinue(field: keyof RepairRequestFormValues, value: string) {
    choose(field, value);
    setStep((current) => Math.min(current + 1, stepLabels.length - 1));
  }

  function canContinue() {
    if (step === 0) return Boolean(categorySlug);
    if (step === 1) return Boolean(brandSlug);
    if (step === 2) return Boolean(modelSlug);
    if (step === 3) return Boolean(issueSlug);
    if (step === 4) return true;
    return false;
  }

  function next() {
    if (step < stepLabels.length - 1 && canContinue()) {
      setStep((current) => current + 1);
    }
  }

  function back() {
    setStep((current) => Math.max(0, current - 1));
  }

  function resetWizard() {
    clearDraft();
    setDraftRestored(false);
    setStep(0);
    setPhotoNames([]);
    setSelectedPhotos([]);
    setSeriesSlugOverride("");
    setSubmitError(null);
    form.reset({
      customerName: "",
      phone: "",
      whatsapp: "",
      address: "",
      categorySlug: "",
      brandSlug: "",
      modelSlug: "",
      issueSlug: "",
      notes: "",
      sourcePath,
      photoUrls: [],
    });
  }

  function handlePhotos(files: FileList | null) {
    const selected = Array.from(files ?? []).slice(0, 3);
    setSelectedPhotos(selected);
    setPhotoNames(selected.map((file) => file.name));
    form.setValue("photoUrls", [], { shouldDirty: true, shouldValidate: true });
  }

  async function onSubmit(values: RepairRequestFormValues) {
    setSubmitting(true);
    setSubmitError(null);

    try {
      let photoUrls: string[] = [];

      if (selectedPhotos.length > 0) {
        const uploadData = new FormData();
        selectedPhotos.forEach((file) => uploadData.append("photos", file));

        const uploadResponse = await fetch("/api/repair-uploads", {
          method: "POST",
          body: uploadData,
        });

        if (!uploadResponse.ok) {
          throw new Error("Photo upload failed. Try again or submit without photos.");
        }

        const uploadJson = (await uploadResponse.json()) as { paths?: string[] };
        photoUrls = uploadJson.paths ?? [];
      }

      const parsed = repairRequestSchema.parse({ ...values, photoUrls });
      const response = await fetch("/api/repair-requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(parsed),
      });

      if (!response.ok) {
        throw new Error("Could not submit the repair request.");
      }

      const request = (await response.json()) as RepairRequest;
      clearDraft();
      setCreatedRequest(request);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Could not submit the repair request.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (createdRequest) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "flex min-h-[420px] flex-col overflow-y-auto rounded-xl border border-[#dddddd] bg-white p-5 shadow-sm",
          className,
        )}
      >
        <div className="m-auto w-full max-w-2xl">
          <div className="grid size-11 place-items-center rounded-md bg-[#e5f2ea] text-[#1c6b4f]">
            <Check className="size-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-2xl font-semibold text-[#151c19]">
            Request received
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#64706a]">
            Mobitron has received the repair details. A vetted Hyderabad repair
            specialist will contact the customer with a quote before any work
            begins.
          </p>
          <div className="mt-4 rounded-md border border-[#ddd4c9] bg-white p-4 text-sm text-[#23302b]">
            <div className="font-medium">
              Status token: {createdRequest.statusToken}
            </div>
            <div className="mt-1 text-[#64706a]">
              No upfront price was promised. Warranty is confirmed after
              eligible repair completion.
            </div>
          </div>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#181d26] px-4 text-sm font-medium text-white transition hover:bg-[#0d1218]"
              href={`/status/${createdRequest.statusToken}`}
            >
              View status link
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
            <button
              className="h-11 rounded-xl border border-[#dddddd] px-4 text-sm font-medium text-[#181d26] transition hover:bg-[#f8fafc]"
              type="button"
              onClick={() => {
                setCreatedRequest(null);
                resetWizard();
              }}
            >
              Create another request
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div
      data-testid="repair-wizard-shell"
      className={cn(
        "flex min-h-[560px] flex-col overflow-hidden rounded-xl border border-[#dddddd] bg-white shadow-none",
        className,
      )}
    >
      <div
        className="shrink-0 border-b border-[#dddddd] bg-white px-6 py-5 text-[#181d26] sm:px-8"
        data-testid="repair-wizard-header"
      >
        <div className="grid gap-5">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,0.22fr)_minmax(0,0.78fr)] lg:items-end">
            <div>
            <h2
              className="text-2xl font-normal leading-tight tracking-normal text-[#181d26]"
              data-testid="repair-wizard-header-title"
            >
              {stepLabels[step]}
            </h2>
            </div>
            <HeaderStepper step={step} />
          </div>
        </div>
      </div>

      <form
        className="flex min-h-0 flex-1 flex-col"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <div
          className="flex min-h-0 flex-1 justify-center overflow-y-auto px-6 py-8 sm:px-8"
          data-testid="repair-wizard-body"
        >
          <div className="w-full max-w-4xl">
            {draftRestored ? (
              <div className="mb-6 flex flex-col gap-3 rounded-md border border-[#dddddd] bg-white px-3 py-3 text-sm text-[#333840] sm:flex-row sm:items-center sm:justify-between">
                <span>Saved draft restored.</span>
                <button
                  className="inline-flex h-9 items-center justify-center rounded-md border border-[#dddddd] px-3 text-sm font-medium text-[#181d26]"
                  type="button"
                  onClick={resetWizard}
                >
                  Start over
                </button>
              </div>
            ) : null}

            <AnimatePresence mode="wait">
              {step === 0 ? (
                <WizardPanel key="device" title="What are we repairing?">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {seededCatalog.categories.map((category) => {
                      const Icon =
                        categoryIcons[category.slug as keyof typeof categoryIcons];
                      return (
                        <DeviceChoiceButton
                          key={category.slug}
                          active={categorySlug === category.slug}
                          imageAlt={
                            categoryVisuals[
                              category.slug as keyof typeof categoryVisuals
                            ]?.alt
                          }
                          imageSrc={
                            categoryVisuals[
                              category.slug as keyof typeof categoryVisuals
                            ]?.src
                          }
                          onClick={() =>
                            chooseAndContinue("categorySlug", category.slug)
                          }
                          icon={<Icon className="size-5" aria-hidden="true" />}
                        >
                          {category.name}
                        </DeviceChoiceButton>
                      );
                    })}
                  </div>
                </WizardPanel>
              ) : null}

              {step === 1 ? (
                <WizardPanel key="brand" title="Select the brand">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {brands.map((brand) => {
                    const visual =
                      brandVisuals[brand.slug as keyof typeof brandVisuals];

                    return (
                      <BrandChoiceButton
                        key={`${brand.categorySlug}-${brand.slug}`}
                        active={brandSlug === brand.slug}
                        brandIdentity={getBrandIdentity(
                          brand.slug,
                          categorySlug,
                        )}
                        imageAlt={visual?.alt}
                        imageSrc={visual?.src}
                        onClick={() => chooseAndContinue("brandSlug", brand.slug)}
                      >
                        {brand.name}
                      </BrandChoiceButton>
                    );
                  })}
                </div>
                </WizardPanel>
              ) : null}

              {step === 2 ? (
                <WizardPanel
                  key="model"
                  title={
                    brandIdentity ? brandIdentity.modelStepTitle : "Pick the model"
                  }
                >
                <BrandContextPanel
                  identity={brandIdentity}
                  summary={brandSummary}
                />
                {modelSeries.length > 1 ? (
                  <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.45fr)] items-start gap-4">
                    <div className="flex flex-col gap-3" aria-label="Model series">
                      {modelSeries.map((series) => (
                        <ModelSeriesButton
                          key={series.slug}
                          active={selectedSeriesSlug === series.slug}
                          brandIdentity={brandIdentity}
                          modelCount={
                            models.filter(
                              (model) => model.seriesSlug === series.slug,
                            ).length
                          }
                          name={series.name}
                          onClick={() => chooseSeries(series.slug)}
                        />
                      ))}
                    </div>
                    <div className="grid auto-rows-min grid-cols-1 content-start gap-4 self-start lg:grid-cols-2">
                      {visibleModels.map((model) => {
                        const visual =
                          modelVisuals[
                            model.slug as keyof typeof modelVisuals
                          ];

                        return (
                          <ModelChoiceButton
                            key={model.slug}
                            active={modelSlug === model.slug}
                            brandIdentity={brandIdentity}
                            imageAlt={visual?.alt}
                            imageSrc={visual?.src}
                            label={`Select ${model.name}`}
                            onClick={() =>
                              chooseAndContinue("modelSlug", model.slug)
                            }
                          >
                            <span>{model.name}</span>
                            <span className="text-xs font-medium text-[#7a766d]">
                              {model.releaseTier}
                            </span>
                          </ModelChoiceButton>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    {models.map((model) => {
                      const visual =
                        modelVisuals[
                          model.slug as keyof typeof modelVisuals
                        ];

                      return (
                        <ModelChoiceButton
                          key={model.slug}
                          active={modelSlug === model.slug}
                          brandIdentity={brandIdentity}
                          imageAlt={visual?.alt}
                          imageSrc={visual?.src}
                          label={`Select ${model.name}`}
                          onClick={() =>
                            chooseAndContinue("modelSlug", model.slug)
                          }
                        >
                          <span>{model.name}</span>
                          <span className="text-xs font-medium text-[#7a766d]">
                            {model.releaseTier}
                          </span>
                        </ModelChoiceButton>
                      );
                    })}
                  </div>
                )}
                </WizardPanel>
              ) : null}

              {step === 3 ? (
                <WizardPanel key="issue" title="What is broken?">
                <BrandContextPanel
                  identity={brandIdentity}
                  summary={brandSummary}
                />
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
                  {issues.map((issue) => {
                    const Icon =
                      issueIcons[issue.slug as keyof typeof issueIcons] ??
                      CircleAlert;
                    return (
                      <ChoiceButton
                        key={issue.slug}
                        active={issueSlug === issue.slug}
                        brandIdentity={brandIdentity}
                        imageAlt={
                          issueVisuals[issue.slug as keyof typeof issueVisuals]
                            ?.alt
                        }
                        imageSrc={
                          issueVisuals[issue.slug as keyof typeof issueVisuals]
                            ?.src
                        }
                        onClick={() => chooseAndContinue("issueSlug", issue.slug)}
                      >
                        <Icon className="size-5" aria-hidden="true" />
                        <span>{issue.name}</span>
                        <span className="text-xs font-medium capitalize text-[#41454d]">
                          {issue.repairMode}
                        </span>
                      </ChoiceButton>
                    );
                  })}
                </div>
                {selectedPath ? (
                  <div className="mt-4 rounded-md border border-[#dddddd] bg-white p-4 text-sm leading-6 text-[#333840]">
                    {selectedPath.issue.customerHint}
                  </div>
                ) : null}
                </WizardPanel>
              ) : null}

              {step === 4 ? (
                <WizardPanel key="photos" title="Add photos if available">
                <BrandContextPanel
                  identity={brandIdentity}
                  summary={brandSummary}
                />
                <label className="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-[#9297a0] bg-white px-4 text-center transition hover:border-[#aa2d00]">
                  <ImagePlus className="size-8 text-[#aa2d00]" aria-hidden="true" />
                  <span className="mt-3 text-sm font-medium text-[#181d26]">
                    Upload up to 3 damage photos
                  </span>
                  <span className="mt-1 text-xs leading-5 text-[#41454d]">
                    Optional. Clear photos can reduce back-and-forth on WhatsApp.
                  </span>
                  <input
                    className="sr-only"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(event) => handlePhotos(event.target.files)}
                  />
                </label>
                {photoNames.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {photoNames.map((name) => (
                      <span
                        className="inline-flex items-center gap-2 rounded-md border border-[#dddddd] bg-white px-3 py-2 text-xs font-medium text-[#333840]"
                        key={name}
                      >
                        {name}
                        <X className="size-3" aria-hidden="true" />
                      </span>
                    ))}
                  </div>
                ) : null}
                </WizardPanel>
              ) : null}

              {step === 5 ? (
                <WizardPanel key="contact" title="Where should Mobitron reach you?">
                <BrandContextPanel
                  identity={brandIdentity}
                  summary={brandSummary}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextField
                    label="Name"
                    error={form.formState.errors.customerName?.message}
                    {...form.register("customerName")}
                  />
                  <TextField
                    label="Phone"
                    error={form.formState.errors.phone?.message}
                    {...form.register("phone")}
                  />
                  <TextField
                    label="WhatsApp"
                    error={form.formState.errors.whatsapp?.message}
                    {...form.register("whatsapp")}
                  />
                  <TextField
                    label="Hyderabad area or address"
                    error={form.formState.errors.address?.message}
                    {...form.register("address")}
                  />
                </div>
                <label className="mt-3 block">
                  <span className="text-sm font-medium text-[#181d26]">
                    Anything we should know?
                  </span>
                  <textarea
                    className="mt-1 min-h-24 w-full rounded-md border border-[#dddddd] bg-white px-3 py-3 text-sm text-[#181d26] outline-none transition focus:border-[#1b61c9] focus:ring-4 focus:ring-[#1b61c9]/10"
                    placeholder="Example: display is cracked but touch still works."
                    {...form.register("notes")}
                  />
                </label>
                </WizardPanel>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        <div
          className="shrink-0 border-t border-[#dddddd] bg-white px-6 py-4 shadow-none sm:px-8"
          data-testid="repair-wizard-footer"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center justify-between gap-3 sm:ml-auto sm:justify-end">
            <button
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#dddddd] bg-white px-4 text-sm font-medium text-[#181d26] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-40"
              type="button"
              disabled={step === 0}
              onClick={back}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back
            </button>
            {step < stepLabels.length - 1 ? (
              <button
                className={cn(
                  "inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-medium text-white transition disabled:cursor-not-allowed",
                  primaryButtonClass,
                )}
                data-testid="repair-wizard-primary-action"
                type="button"
                disabled={!canContinue()}
                onClick={next}
              >
                Continue
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            ) : (
              <div className="flex flex-col items-end gap-2">
                <button
                  className={cn(
                    "inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-medium text-white transition disabled:cursor-not-allowed",
                    primaryButtonClass,
                  )}
                  data-testid="repair-wizard-primary-action"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Phone className="size-4" aria-hidden="true" />
                  )}
                  Submit request
                </button>
                {submitError ? (
                  <p className="max-w-72 text-right text-xs font-medium text-[#a3412b]">
                    {submitError}
                  </p>
                ) : null}
              </div>
            )}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

function HeaderStepper({ step }: { step: number }) {
  return (
    <div
      className="grid grid-cols-6 items-start gap-2"
      data-testid="repair-wizard-stepper"
    >
      {stepLabels.map((label, index) => (
        <div
          className="min-w-0 text-center"
          data-testid={`repair-wizard-step-${label}`}
          key={label}
        >
          <div className="h-1 overflow-hidden rounded-full bg-[#dddddd]">
            <div
              className={cn(
                "h-full transition-all",
                index <= step ? "bg-[#aa2d00]" : "bg-transparent",
              )}
              data-testid={
                index === step ? "repair-wizard-header-progress" : undefined
              }
            />
          </div>
          <div
            className={cn(
              "mt-2 truncate text-xs font-medium",
              index === step ? "text-[#181d26]" : "text-[#41454d]",
            )}
          >
            {label}
          </div>
        </div>
      ))}
    </div>
  );
}

function WizardPanel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -16 }}
      transition={{ duration: 0.16 }}
      className="min-h-72"
    >
      <h3 className="mb-4 text-base font-medium text-[#181d26]">{title}</h3>
      {children}
    </motion.div>
  );
}

function BrandContextPanel({
  identity,
  summary,
}: {
  identity: BrandIdentity | null;
  summary: string;
}) {
  if (!identity) return null;

  return (
    <div className={cn("mb-4 rounded-md border px-3 py-2.5", identity.panelClass)}>
      <div className="flex items-center gap-3">
        <span className="relative h-8 w-12 shrink-0">
          <Image
            src={identity.logo.src}
            alt={identity.logo.alt}
            fill
            sizes="48px"
            className="object-contain"
          />
        </span>
        <div className="min-w-0">
          <p className={cn("text-sm font-semibold", identity.panelTitleClass)}>
            {identity.contextLabel}
          </p>
          {summary ? (
            <p
              className={cn(
                "mt-0.5 truncate text-xs font-medium",
                identity.panelSummaryClass,
              )}
            >
              {summary}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function ChoiceButton({
  active,
  brandIdentity,
  imageAlt,
  imageSrc,
  onClick,
  children,
}: {
  active: boolean;
  brandIdentity?: BrandIdentity | null;
  imageAlt?: string;
  imageSrc?: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const activeClass = brandIdentity
    ? brandIdentity.activeChoiceClass
    : "border-[#aa2d00] bg-[#fff7f2] text-[#181d26] ring-4 ring-[#aa2d00]/10";
  const idleClass = brandIdentity
    ? brandIdentity.idleChoiceClass
    : "border-[#dddddd] bg-white text-[#181d26] hover:border-[#9297a0] hover:bg-[#f8fafc]";

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex min-h-24 flex-col items-start justify-between overflow-hidden rounded-md border p-3 text-left text-sm font-semibold transition",
        active ? activeClass : idleClass,
      )}
    >
      {imageSrc && imageAlt ? (
        <div className="relative mb-3 aspect-[16/10] w-full overflow-hidden rounded-md border border-[#dddddd] bg-[#f8fafc]">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="(min-width: 640px) 180px, 44vw"
            className="object-cover"
          />
        </div>
      ) : null}
      <div className="flex min-h-16 w-full flex-col items-start justify-between gap-2">
        {children}
      </div>
    </button>
  );
}

function ModelSeriesButton({
  active,
  brandIdentity,
  modelCount,
  name,
  onClick,
}: {
  active: boolean;
  brandIdentity?: BrandIdentity | null;
  modelCount: number;
  name: string;
  onClick: () => void;
}) {
  const activeClass = brandIdentity
    ? brandIdentity.activeChoiceClass
    : "border-[#aa2d00] bg-[#fff7f2] text-[#181d26] ring-4 ring-[#aa2d00]/10";
  const idleClass = brandIdentity
    ? brandIdentity.idleChoiceClass
    : "border-[#dddddd] bg-white text-[#181d26] hover:border-[#9297a0] hover:bg-[#f8fafc]";

  return (
    <button
      type="button"
      aria-label={`Show ${name} models`}
      onClick={onClick}
      className={cn(
        "flex min-h-16 flex-col items-start justify-center rounded-md border px-3 py-2 text-left text-sm font-semibold transition",
        active ? activeClass : idleClass,
      )}
    >
      <span className="leading-tight">{name}</span>
      <span className="mt-1 text-xs font-medium text-[#7a766d]">
        {modelCount} {modelCount === 1 ? "model" : "models"}
      </span>
    </button>
  );
}

function ModelChoiceButton({
  active,
  brandIdentity,
  imageAlt,
  imageSrc,
  label,
  onClick,
  children,
}: {
  active: boolean;
  brandIdentity?: BrandIdentity | null;
  imageAlt?: string;
  imageSrc?: string;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const activeClass = brandIdentity
    ? brandIdentity.activeChoiceClass
    : "border-[#aa2d00] bg-[#fff7f2] text-[#181d26] ring-4 ring-[#aa2d00]/10";
  const idleClass = brandIdentity
    ? brandIdentity.idleChoiceClass
    : "border-[#dddddd] bg-white text-[#181d26] hover:border-[#9297a0] hover:bg-[#f8fafc]";

  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "flex min-h-40 flex-col items-start gap-3 overflow-hidden rounded-md border p-3 text-left text-sm font-semibold transition sm:min-h-32 sm:flex-row sm:items-center sm:gap-4",
        active ? activeClass : idleClass,
      )}
    >
      {imageSrc && imageAlt ? (
        <span className="relative grid h-24 w-full shrink-0 place-items-center rounded-md bg-[#f5f5f7] sm:w-24">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="96px"
            className="object-contain p-2"
          />
        </span>
      ) : null}
      <span className="flex min-h-20 min-w-0 flex-1 flex-col items-start justify-between gap-2">
        {children}
      </span>
    </button>
  );
}

function DeviceChoiceButton({
  active,
  imageAlt,
  imageSrc,
  icon,
  onClick,
  children,
}: {
  active: boolean;
  imageAlt?: string;
  imageSrc?: string;
  icon: React.ReactNode;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const activeClass =
    "border-[#aa2d00] bg-[#fff7f2] text-[#181d26] ring-4 ring-[#aa2d00]/10";
  const idleClass =
    "border-[#dddddd] bg-white text-[#181d26] hover:border-[#9297a0] hover:bg-[#f8fafc]";

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex aspect-square min-h-0 flex-col items-stretch justify-between overflow-hidden rounded-md border p-0 text-center text-sm font-semibold transition",
        active ? activeClass : idleClass,
      )}
    >
      <span className="relative flex h-[68%] w-full shrink-0 items-center justify-center overflow-hidden bg-[#f5f5f7]">
        {imageSrc && imageAlt ? (
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="(min-width: 640px) 180px, 42vw"
            className="object-cover"
          />
        ) : (
          <span className="grid size-11 place-items-center rounded-md bg-[#f5e9d4] text-[#aa2d00]">
            {icon}
          </span>
        )}
      </span>
      <span className="flex min-h-14 items-center justify-center px-3 pb-3 pt-2 leading-tight">
        {children}
      </span>
    </button>
  );
}

function BrandChoiceButton({
  active,
  brandIdentity,
  imageAlt,
  imageSrc,
  onClick,
  children,
}: {
  active: boolean;
  brandIdentity?: BrandIdentity | null;
  imageAlt?: string;
  imageSrc?: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const activeClass = brandIdentity
    ? brandIdentity.activeChoiceClass
    : "border-[#aa2d00] bg-[#fff7f2] text-[#181d26] ring-4 ring-[#aa2d00]/10";
  const idleClass = brandIdentity
    ? brandIdentity.idleChoiceClass
    : "border-[#dddddd] bg-white text-[#181d26] hover:border-[#9297a0] hover:bg-[#f8fafc]";

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex aspect-square min-h-0 flex-col items-center justify-center gap-3 rounded-md border p-3 text-center text-sm font-semibold transition",
        active ? activeClass : idleClass,
      )}
    >
      {imageSrc && imageAlt ? (
        <span className="relative h-16 w-full">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="(min-width: 640px) 160px, 42vw"
            className={cn(
              "object-contain",
              brandIdentity?.slug === "apple" ? "p-2" : "p-3",
            )}
          />
        </span>
      ) : null}
      <span className="leading-tight">{children}</span>
    </button>
  );
}

type TextFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

function TextField({ label, error, ...props }: TextFieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-[#181d26]">{label}</span>
      <input
        className="mt-1 h-11 w-full rounded-md border border-[#dddddd] bg-white px-3 text-sm text-[#181d26] outline-none transition focus:border-[#1b61c9] focus:ring-4 focus:ring-[#1b61c9]/10"
        {...props}
      />
      {error ? <span className="mt-1 block text-xs text-[#a3412b]">{error}</span> : null}
    </label>
  );
}
