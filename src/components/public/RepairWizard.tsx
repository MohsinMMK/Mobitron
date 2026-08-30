"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AnimatePresence,
  motion,
  usePresenceData,
  useReducedMotion,
} from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Headphones,
  ImagePlus,
  Laptop,
  Loader2,
  Phone,
  Search,
  Smartphone,
  Tablet,
  Trash2,
  Watch,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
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
import {
  getRepairPhotoValidationError,
  maximumRepairPhotos,
  repairPhotoAccept,
} from "@/lib/repair-photo-policy";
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

const stepLabels = [
  "Device",
  "Brand",
  "Model",
  "Issue",
  "Photos",
  "Contact",
  "Review",
] as const;

const draftKey = "mobitron.repairWizardDraft.v1";

type WizardDraft = {
  step: number;
  values: Partial<RepairRequestFormValues>;
  restored: boolean;
};

export type RepairWizardProps = {
  sourcePath?: string;
  className?: string;
  initialValues?: Partial<RepairRequestFormValues>;
  presentation?: "drawer" | "page";
};

function getFirstIncompleteStep(values: Partial<RepairRequestFormValues>) {
  if (!values.categorySlug) return 0;
  if (!values.brandSlug) return 1;
  if (!values.modelSlug) return 2;
  if (!values.issueSlug) return 3;
  return 4;
}

function createInitialDraft(
  sourcePath: string,
  initialValues: Partial<RepairRequestFormValues>,
): WizardDraft {
  const values = {
    ...initialValues,
    sourcePath,
    photoUrls: [],
  };

  return {
    step: getFirstIncompleteStep(values),
    values,
    restored: false,
  };
}

function readDraft(
  sourcePath: string,
  initialValues: Partial<RepairRequestFormValues>,
): WizardDraft {
  const initialDraft = createInitialDraft(sourcePath, initialValues);

  if (typeof window === "undefined") {
    return initialDraft;
  }

  try {
    const raw = window.sessionStorage.getItem(draftKey);
    if (!raw) return initialDraft;

    const parsed = JSON.parse(raw) as WizardDraft;
    const hasInitialValues = Object.keys(initialValues).length > 0;
    if (hasInitialValues) return initialDraft;

    const mergedValues = {
      ...parsed.values,
      sourcePath,
      photoUrls: [],
    };

    return {
      step:
        Number.isInteger(parsed.step) &&
        parsed.step >= 0 &&
        parsed.step < stepLabels.length
          ? parsed.step
          : getFirstIncompleteStep(mergedValues),
      values: mergedValues,
      restored: true,
    };
  } catch {
    return initialDraft;
  }
}

function getFormDefaults(
  sourcePath: string,
  values: Partial<RepairRequestFormValues>,
) {
  return {
    customerName: "",
    phone: "",
    whatsapp: "",
    address: "",
    categorySlug: "",
    brandSlug: "",
    modelSlug: "",
    issueSlug: "",
    notes: "",
    ...values,
    sourcePath,
    photoUrls: [],
  };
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

const contactFields: Array<
  "customerName" | "phone" | "whatsapp" | "address"
> = ["customerName", "phone", "whatsapp", "address"];

export function RepairWizard({
  sourcePath = "/",
  className,
  initialValues = {},
  presentation = "drawer",
}: RepairWizardProps) {
  const reduceMotion = useReducedMotion();
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);
  const previousStepRef = useRef<number | null>(null);
  const initialValuesRef = useRef(initialValues);
  const [initialDraft] = useState(() =>
    createInitialDraft(sourcePath, initialValues),
  );
  const [step, setStep] = useState(initialDraft.step);
  const [stepDirection, setStepDirection] = useState<1 | -1>(1);
  const [draftRestored, setDraftRestored] = useState(initialDraft.restored);
  const [draftReady, setDraftReady] = useState(false);
  const [createdRequest, setCreatedRequest] = useState<RepairRequest | null>(
    null,
  );
  const [photoNames, setPhotoNames] = useState<string[]>([]);
  const [selectedPhotos, setSelectedPhotos] = useState<File[]>([]);
  const [seriesSlugOverride, setSeriesSlugOverride] = useState("");
  const [brandSearch, setBrandSearch] = useState("");
  const [showAllBrands, setShowAllBrands] = useState(false);
  const [whatsappSameAsPhone, setWhatsappSameAsPhone] = useState(
    !initialDraft.values.whatsapp ||
      initialDraft.values.whatsapp === initialDraft.values.phone,
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [photoUploadWarning, setPhotoUploadWarning] = useState<string | null>(
    null,
  );
  const [photoSelectionError, setPhotoSelectionError] = useState<string | null>(
    null,
  );
  const [photoSelectionMessage, setPhotoSelectionMessage] = useState<
    string | null
  >(null);

  const form = useForm<RepairRequestFormValues>({
    resolver: zodResolver(repairRequestSchema),
    defaultValues: getFormDefaults(sourcePath, initialDraft.values),
    mode: "onChange",
  });

  const formValues = useWatch({ control: form.control });
  const categorySlug = useWatch({ control: form.control, name: "categorySlug" });
  const brandSlug = useWatch({ control: form.control, name: "brandSlug" });
  const modelSlug = useWatch({ control: form.control, name: "modelSlug" });
  const issueSlug = useWatch({ control: form.control, name: "issueSlug" });
  const phone = useWatch({ control: form.control, name: "phone" });

  const brands = useMemo(
    () => (categorySlug ? getBrandsForCategory(categorySlug) : []),
    [categorySlug],
  );
  const filteredBrands = useMemo(() => {
    const query = brandSearch.trim().toLocaleLowerCase();
    if (!query) return brands;

    return brands.filter((brand) =>
      brand.name.toLocaleLowerCase().includes(query),
    );
  }, [brandSearch, brands]);
  const visibleBrands = useMemo(
    () =>
      brandSearch.trim() || showAllBrands
        ? filteredBrands
        : filteredBrands.slice(0, 8),
    [brandSearch, filteredBrands, showAllBrands],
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
  const selectedCategory = useMemo(
    () =>
      seededCatalog.categories.find(
        (category) => category.slug === categorySlug,
      ) ?? null,
    [categorySlug],
  );
  const selectedBrand = useMemo(
    () => brands.find((brand) => brand.slug === brandSlug) ?? null,
    [brandSlug, brands],
  );
  const selectedPath = useMemo(
    () =>
      categorySlug && brandSlug && modelSlug && issueSlug
        ? findRepairPath({ categorySlug, brandSlug, modelSlug, issueSlug })
        : null,
    [brandSlug, categorySlug, issueSlug, modelSlug],
  );
  const brandIdentity = getBrandIdentity(brandSlug, categorySlug);
  const currentStepTitle = [
    "What are we repairing?",
    "Choose a brand",
    brandIdentity?.modelStepTitle ?? "Choose a model",
    "What’s wrong?",
    "Add photos",
    "Your details",
    "Review",
  ][step];
  const StepHeading = presentation === "page" ? "h1" : "h2";
  const brandSummary = brandIdentity
    ? [selectedModel?.name, selectedIssue?.name]
        .filter(Boolean)
        .join(" · ")
    : "";
  const primaryButtonClass =
    "bg-[#181d26] hover:bg-[#0d1218] disabled:bg-[#9297a0]";

  useEffect(() => {
    const storedDraft = readDraft(sourcePath, initialValuesRef.current);

    if (storedDraft.restored) {
      form.reset(getFormDefaults(sourcePath, storedDraft.values));
      setStep(storedDraft.step);
      setDraftRestored(true);
      setWhatsappSameAsPhone(
        !storedDraft.values.whatsapp ||
          storedDraft.values.whatsapp === storedDraft.values.phone,
      );
    }

    setDraftReady(true);
  }, [form, sourcePath]);

  useEffect(() => {
    if (!draftReady || createdRequest) return;
    writeDraft(step, form.getValues());
  }, [createdRequest, draftReady, form, formValues, step]);

  useEffect(() => {
    if (!draftReady || !whatsappSameAsPhone) return;

    form.setValue("whatsapp", phone ?? "", {
      shouldDirty: Boolean(phone),
      shouldValidate: true,
    });
  }, [draftReady, form, phone, whatsappSameAsPhone]);

  useEffect(() => {
    if (previousStepRef.current === null) {
      previousStepRef.current = step;
      return;
    }

    if (previousStepRef.current !== step) {
      previousStepRef.current = step;
      stepHeadingRef.current?.focus({ preventScroll: true });
    }
  }, [step]);

  useEffect(() => {
    if (createdRequest) successHeadingRef.current?.focus();
  }, [createdRequest]);

  function choose(field: keyof RepairRequestFormValues, value: string) {
    const categoryChanged =
      field === "categorySlug" &&
      form.getValues("categorySlug") !== value;
    const brandChanged =
      field === "brandSlug" && form.getValues("brandSlug") !== value;

    form.setValue(field, value, { shouldDirty: true, shouldValidate: true });

    if (categoryChanged) {
      setSeriesSlugOverride("");
      setBrandSearch("");
      setShowAllBrands(false);
      form.setValue("brandSlug", "");
      form.setValue("modelSlug", "");
      form.setValue("issueSlug", "");
    }
    if (brandChanged) {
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

  function canContinue() {
    if (step === 0) return Boolean(categorySlug);
    if (step === 1) return Boolean(brandSlug);
    if (step === 2) return Boolean(modelSlug);
    if (step === 3) return Boolean(issueSlug);
    if (step === 4) return true;
    if (step === 5) return true;
    return false;
  }

  async function next() {
    if (step >= stepLabels.length - 1 || !canContinue()) return;

    if (step === 5) {
      const contactIsValid = await form.trigger(contactFields, {
        shouldFocus: true,
      });
      if (!contactIsValid) return;
    }

    setStepDirection(1);
    setStep((current) => current + 1);
  }

  function back() {
    setStepDirection(-1);
    setStep((current) => Math.max(0, current - 1));
  }

  function goToStep(nextStep: number) {
    setStepDirection(nextStep >= step ? 1 : -1);
    setStep(nextStep);
  }

  function resetWizard() {
    clearDraft();
    setDraftRestored(false);
    setStepDirection(-1);
    setStep(0);
    setPhotoNames([]);
    setSelectedPhotos([]);
    setSeriesSlugOverride("");
    setBrandSearch("");
    setShowAllBrands(false);
    setWhatsappSameAsPhone(true);
    setSubmitError(null);
    setPhotoUploadWarning(null);
    setPhotoSelectionError(null);
    setPhotoSelectionMessage(null);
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
    const candidates = Array.from(files ?? []);
    const combinedPhotos = [...selectedPhotos, ...candidates].filter(
      (file, index, photos) =>
        photos.findIndex(
          (candidate) =>
            candidate.name === file.name &&
            candidate.size === file.size &&
            candidate.lastModified === file.lastModified,
        ) === index,
    );
    const validPhotos = combinedPhotos.filter(
      (file) => getRepairPhotoValidationError(file) === null,
    );
    const selected = validPhotos.slice(0, maximumRepairPhotos);
    const firstValidationError = candidates
      .map(getRepairPhotoValidationError)
      .find((message): message is string => Boolean(message));
    const countError =
      validPhotos.length > maximumRepairPhotos
        ? `Only ${maximumRepairPhotos} photos can be attached; the first ${maximumRepairPhotos} are ready.`
        : null;

    setSelectedPhotos(selected);
    setPhotoNames(selected.map((file) => file.name));
    setPhotoSelectionError(firstValidationError ?? null);
    setPhotoSelectionMessage(
      countError ?? (selected.length > 0
        ? `${selected.length} photo${selected.length === 1 ? "" : "s"} ready to attach.`
        : null),
    );
    form.setValue("photoUrls", [], { shouldDirty: true, shouldValidate: true });
  }

  function removePhoto(indexToRemove: number) {
    const remainingPhotos = selectedPhotos.filter(
      (_, index) => index !== indexToRemove,
    );

    setSelectedPhotos(remainingPhotos);
    setPhotoNames(remainingPhotos.map((file) => file.name));
    setPhotoSelectionError(null);
    setPhotoSelectionMessage(
      remainingPhotos.length > 0
        ? `${remainingPhotos.length} photo${remainingPhotos.length === 1 ? "" : "s"} ready to attach.`
        : null,
    );
  }

  async function onSubmit(values: RepairRequestFormValues) {
    setSubmitting(true);
    setSubmitError(null);
    setPhotoUploadWarning(null);

    try {
      const parsed = repairRequestSchema.parse({ ...values, photoUrls: [] });
      const response = await fetch("/api/repair-requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(parsed),
      });

      if (!response.ok) {
        throw new Error("Could not submit the repair request.");
      }

      const request = (await response.json()) as RepairRequest;

      if (selectedPhotos.length > 0) {
        const uploadData = new FormData();
        uploadData.set("requestId", request.id);
        uploadData.set("statusToken", request.statusToken);
        selectedPhotos.forEach((file) => uploadData.append("photos", file));

        const uploadResponse = await fetch("/api/repair-uploads", {
          method: "POST",
          body: uploadData,
        });

        if (!uploadResponse.ok) {
          setPhotoUploadWarning(
            "Your request was saved, but the photos could not be attached.",
          );
        }
      }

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
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.2,
          ease: [0.22, 1, 0.36, 1],
        }}
        role="status"
        aria-live="polite"
        className={cn(
          "repair-wizard flex flex-col overflow-y-auto bg-white p-5",
          presentation === "page"
            ? "h-full min-h-0"
            : "min-h-[420px] rounded-xl border border-[#dddddd] shadow-sm",
          className,
        )}
      >
        <div className="m-auto w-full max-w-2xl">
          <div className="grid size-11 place-items-center rounded-md bg-[#e5f2ea] text-[#1c6b4f]">
            <Check className="size-5" aria-hidden="true" />
          </div>
          <h2
            ref={successHeadingRef}
            tabIndex={-1}
            className="mt-4 text-3xl font-normal text-[#151c19] outline-none"
          >
            Request sent
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#64706a]">
            Your quote comes on WhatsApp. Nothing starts without your approval.
          </p>
          {photoUploadWarning ? (
            <p className="mt-3 rounded-md bg-[#fff5ed] p-3 text-sm text-[#8a3412]">
              {photoUploadWarning}
            </p>
          ) : null}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#181d26] px-4 text-sm font-medium text-white transition hover:bg-[#0d1218]"
              href={`/status/${createdRequest.statusToken}`}
            >
              Track repair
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
              Book another repair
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
        "repair-wizard flex flex-col overflow-hidden bg-white shadow-none",
        presentation === "page"
          ? "h-full min-h-0"
          : "min-h-[560px] rounded-xl border border-[#dddddd]",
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
              <StepHeading
                ref={stepHeadingRef}
                tabIndex={-1}
                className="text-2xl font-normal leading-tight tracking-normal text-[#181d26] outline-none"
                data-testid="repair-wizard-header-title"
              >
                {currentStepTitle}
              </StepHeading>
            </div>
            <HeaderProgress step={step} />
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
              <div className="mb-6 flex flex-col gap-3 rounded-md border border-[#dddddd] bg-white px-3 py-3 text-sm text-[#333840] sm:flex-row sm:items-center sm:justify-between" role="status">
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

            <AnimatePresence
              mode="wait"
              initial={!reduceMotion}
              custom={stepDirection}
            >
              {step === 0 ? (
                <WizardPanel key="device" direction={stepDirection}>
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
                          onClick={() => choose("categorySlug", category.slug)}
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
                <WizardPanel key="brand" direction={stepDirection}>
                  <label className="relative mb-4 block">
                    <span className="sr-only">Search brands</span>
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#41454d]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={brandSearch}
                      onChange={(event) => setBrandSearch(event.target.value)}
                      placeholder="Search brands"
                      autoComplete="off"
                      className="h-11 w-full rounded-md border border-[#dddddd] bg-white pl-10 pr-3 text-sm text-[#181d26] outline-none placeholder:text-[#5f636b] focus:border-[#1b61c9] focus:ring-4 focus:ring-[#1b61c9]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b61c9]"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {visibleBrands.map((brand) => {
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
                        onClick={() => choose("brandSlug", brand.slug)}
                      >
                        {brand.name}
                      </BrandChoiceButton>
                    );
                  })}
                </div>
                {!brandSearch.trim() && filteredBrands.length > 8 ? (
                  <button
                    className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl border border-[#dddddd] px-4 text-sm font-medium text-[#181d26] transition-colors hover:bg-[#f8fafc]"
                    type="button"
                    onClick={() => setShowAllBrands((current) => !current)}
                  >
                    {showAllBrands ? "Show fewer" : "More brands"}
                  </button>
                ) : null}
                {filteredBrands.length === 0 ? (
                  <div
                    className="rounded-md border border-[#dddddd] bg-[#f8fafc] px-4 py-6 text-center text-sm text-[#41454d]"
                    role="status"
                  >
                    No matching brand. Try another spelling.
                  </div>
                ) : null}
                </WizardPanel>
              ) : null}

              {step === 2 ? (
                <WizardPanel key="model" direction={stepDirection}>
                <BrandContextPanel
                  identity={brandIdentity}
                  summary={brandSummary}
                />
                {modelSeries.length > 1 ? (
                  <div>
                    <div
                      className="scrollbar-hidden -mx-6 mb-4 flex gap-2 overflow-x-auto px-6 pb-2 sm:mx-0 sm:px-0"
                      role="group"
                      aria-label="Model series"
                    >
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
                    <div className="grid auto-rows-min grid-cols-1 content-start gap-3">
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
                            onClick={() => choose("modelSlug", model.slug)}
                          >
                            <span>{model.name}</span>
                            <span className="text-xs font-medium capitalize text-[#7a766d]">
                              {model.releaseTier}
                            </span>
                          </ModelChoiceButton>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3">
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
                          onClick={() => choose("modelSlug", model.slug)}
                        >
                          <span>{model.name}</span>
                          <span className="text-xs font-medium capitalize text-[#7a766d]">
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
                <WizardPanel key="issue" direction={stepDirection}>
                <BrandContextPanel
                  identity={brandIdentity}
                  summary={brandSummary}
                />
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
                  {issues.map((issue) => {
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
                        onClick={() => choose("issueSlug", issue.slug)}
                      >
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
                <WizardPanel key="photos" direction={stepDirection}>
                <BrandContextPanel
                  identity={brandIdentity}
                  summary={brandSummary}
                />
                <label className="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-[#9297a0] bg-white px-4 text-center transition hover:border-[#aa2d00] focus-within:border-[#1b61c9] focus-within:ring-4 focus-within:ring-[#1b61c9]/10">
                  <ImagePlus className="size-8 text-[#aa2d00]" aria-hidden="true" />
                  <span className="mt-3 text-sm font-medium text-[#181d26]">
                    Take or add damage photos
                  </span>
                  <span className="mt-1 text-xs leading-5 text-[#41454d]">
                    Optional · JPEG, PNG, or WebP · up to 3 · 5 MB each
                  </span>
                  <input
                    className="sr-only"
                    type="file"
                    accept={repairPhotoAccept}
                    capture="environment"
                    multiple
                    onChange={(event) => {
                      handlePhotos(event.target.files);
                      event.currentTarget.value = "";
                    }}
                  />
                </label>
                {photoSelectionError ? (
                  <p className="mt-3 text-sm font-medium text-[#a3412b]" role="alert">
                    {photoSelectionError}
                  </p>
                ) : null}
                {photoSelectionMessage ? (
                  <p className="mt-3 text-sm text-[#41454d]" role="status" aria-live="polite">
                    {photoSelectionMessage}
                  </p>
                ) : null}
                {photoNames.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {photoNames.map((name, index) => (
                      <span
                        className="inline-flex min-h-11 items-center gap-2 rounded-md border border-[#dddddd] bg-white pl-3 text-xs font-medium text-[#333840]"
                        key={`${name}-${index}`}
                      >
                        <span className="max-w-48 truncate">{name}</span>
                        <button
                          type="button"
                          className="grid size-11 place-items-center rounded-md text-[#aa2d00] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b61c9] focus-visible:ring-4 focus-visible:ring-[#1b61c9]/20"
                          aria-label={`Remove ${name}`}
                          onClick={() => removePhoto(index)}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : null}
                </WizardPanel>
              ) : null}

              {step === 5 ? (
                <WizardPanel key="contact" direction={stepDirection}>
                <BrandContextPanel
                  identity={brandIdentity}
                  summary={brandSummary}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextField
                    label="Name"
                    required
                    error={form.formState.errors.customerName?.message}
                    autoComplete="name"
                    {...form.register("customerName")}
                  />
                  <TextField
                    label="Phone"
                    required
                    error={form.formState.errors.phone?.message}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    {...form.register("phone")}
                  />
                  <TextField
                    label="Doha area or address"
                    required
                    error={form.formState.errors.address?.message}
                    autoComplete="street-address"
                    {...form.register("address")}
                  />
                </div>
                <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium text-[#181d26]">
                  <input
                    type="checkbox"
                    checked={whatsappSameAsPhone}
                    onChange={(event) =>
                      setWhatsappSameAsPhone(event.target.checked)
                    }
                    className="size-5 rounded border-[#9297a0] accent-[#181d26]"
                  />
                  WhatsApp is the same number
                </label>
                {!whatsappSameAsPhone ? (
                  <div className="mt-3">
                    <TextField
                      label="WhatsApp"
                      required
                      error={form.formState.errors.whatsapp?.message}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      {...form.register("whatsapp")}
                    />
                  </div>
                ) : null}
                <label className="mt-3 block">
                  <span
                    className="text-sm font-medium text-[#181d26]"
                    id="repair-notes-label"
                  >
                    Anything we should know?
                  </span>
                  <textarea
                    className="mt-1 min-h-24 w-full rounded-md border border-[#dddddd] bg-white px-3 py-3 text-sm text-[#181d26] outline-none transition focus:border-[#1b61c9] focus:ring-4 focus:ring-[#1b61c9]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b61c9]"
                    placeholder="Example: display is cracked but touch still works."
                    aria-labelledby="repair-notes-label"
                    {...form.register("notes")}
                  />
                </label>
                </WizardPanel>
              ) : null}

              {step === 6 ? (
                <WizardPanel key="review" direction={stepDirection}>
                  <div className="grid gap-4">
                    <ReviewSection
                      title="Repair"
                      onEdit={() => goToStep(0)}
                      rows={[
                        ["Device", selectedCategory?.name ?? ""],
                        ["Brand", selectedBrand?.name ?? ""],
                        ["Model", selectedModel?.name ?? ""],
                        ["Issue", selectedIssue?.name ?? ""],
                      ]}
                    />
                    <ReviewSection
                      title="Contact"
                      onEdit={() => goToStep(5)}
                      rows={[
                        ["Name", form.getValues("customerName")],
                        ["Phone", form.getValues("phone")],
                        ["WhatsApp", form.getValues("whatsapp")],
                        ["Area", form.getValues("address")],
                      ]}
                    />
                    <ReviewSection
                      title="Photos"
                      onEdit={() => goToStep(4)}
                      rows={[
                        [
                          "Added",
                          photoNames.length > 0
                            ? `${photoNames.length} photo${
                                photoNames.length === 1 ? "" : "s"
                              }`
                            : "No photos",
                        ],
                      ]}
                    />
                    <p className="text-sm leading-6 text-[#41454d]">
                      You&apos;ll approve the quote before any repair begins.
                    </p>
                  </div>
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
                  onClick={() => void next()}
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
                    aria-busy={submitting}
                  >
                    {submitting ? (
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Phone className="size-4" aria-hidden="true" />
                    )}
                    {submitting ? "Sending request…" : "Send request"}
                  </button>
                  {submitError ? (
                    <p
                      className="max-w-72 text-right text-xs font-medium text-[#a3412b]"
                      role="alert"
                    >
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

function HeaderProgress({ step }: { step: number }) {
  const percent = ((step + 1) / stepLabels.length) * 100;

  return (
    <div
      className="min-w-0"
      data-testid="repair-wizard-stepper"
      role="progressbar"
      aria-label="Repair request progress"
      aria-valuemin={1}
      aria-valuemax={stepLabels.length}
      aria-valuenow={step + 1}
      aria-valuetext={`${stepLabels[step]}, step ${step + 1} of ${
        stepLabels.length
      }`}
    >
      <div className="mb-2 text-xs font-medium text-[#41454d]">
        <span>
          Step {step + 1} of {stepLabels.length}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-[#dddddd]">
        <div
          className="h-full origin-left rounded-full bg-[#aa2d00] transition-transform duration-200 ease-out motion-reduce:transition-none"
          data-testid="repair-wizard-header-progress"
          style={{ transform: `scaleX(${percent / 100})` }}
        />
      </div>
    </div>
  );
}

function WizardPanel({
  children,
  direction,
}: {
  children: React.ReactNode;
  direction: 1 | -1;
}) {
  const reduceMotion = useReducedMotion();
  const presenceDirection = usePresenceData() as 1 | -1 | undefined;
  const animationDirection = presenceDirection ?? direction;

  return (
    <motion.div
      initial={
        reduceMotion ? false : { opacity: 0, x: 16 * animationDirection }
      }
      animate={{ opacity: 1, x: 0 }}
      exit={
        reduceMotion
          ? { opacity: 1 }
          : { opacity: 0, x: -16 * animationDirection }
      }
      transition={{
        duration: reduceMotion ? 0 : 0.18,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="min-h-72"
    >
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
      aria-pressed={active}
      className={cn(
        "relative flex min-h-24 flex-col items-start justify-between overflow-hidden rounded-md border p-3 text-left text-sm font-semibold transition-[border-color,background-color,color,box-shadow,transform] duration-150 ease-out active:scale-[0.985]",
        active ? activeClass : idleClass,
      )}
    >
      <SelectedMark active={active} />
      {imageSrc && imageAlt ? (
        <div className="relative mb-3 aspect-[16/10] w-full overflow-hidden rounded-md border border-[#dddddd] bg-[#f8fafc]">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            loading="eager"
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
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex min-h-11 shrink-0 items-center gap-2 rounded-md border px-3 py-2 text-left text-sm font-semibold transition-[border-color,background-color,color,box-shadow,transform] duration-150 ease-out active:scale-[0.985]",
        active ? activeClass : idleClass,
      )}
    >
      <span className="leading-tight">{name}</span>
      <span className="text-xs font-medium text-[#5f5b54]">
        {modelCount}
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
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "relative flex min-h-24 items-center gap-3 overflow-hidden rounded-md border p-3 text-left text-sm font-semibold transition-[border-color,background-color,color,box-shadow,transform] duration-150 ease-out active:scale-[0.985]",
        active ? activeClass : idleClass,
      )}
    >
      <SelectedMark active={active} />
      {imageSrc && imageAlt ? (
        <span className="relative grid size-20 shrink-0 place-items-center rounded-md bg-[#f5f5f7]">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="96px"
            className="object-contain p-2"
          />
        </span>
      ) : null}
      <span className="flex min-h-16 min-w-0 flex-1 flex-col items-start justify-between gap-2 pr-8">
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
      aria-pressed={active}
      className={cn(
        "relative flex aspect-square min-h-0 flex-col items-stretch justify-between overflow-hidden rounded-md border p-0 text-center text-sm font-semibold transition-[border-color,background-color,color,box-shadow,transform] duration-150 ease-out active:scale-[0.985]",
        active ? activeClass : idleClass,
      )}
    >
      <SelectedMark active={active} />
      <span className="relative flex h-[68%] w-full shrink-0 items-center justify-center overflow-hidden bg-[#f5f5f7]">
        {imageSrc && imageAlt ? (
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            loading="eager"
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
      aria-pressed={active}
      className={cn(
        "relative flex min-h-24 items-center gap-3 rounded-md border p-3 text-left text-sm font-semibold transition-[border-color,background-color,color,box-shadow,transform] duration-150 ease-out active:scale-[0.985] sm:flex-col sm:justify-center sm:text-center",
        active ? activeClass : idleClass,
      )}
    >
      <SelectedMark active={active} />
      {imageSrc && imageAlt ? (
        <span className="relative h-12 w-16 shrink-0 sm:h-16 sm:w-full">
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

function SelectedMark({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <span className="repair-selected-mark absolute right-2 top-2 z-10 grid size-7 place-items-center rounded-full bg-[#181d26] text-white">
      <Check className="size-4" aria-hidden="true" />
      <span className="sr-only">Selected</span>
    </span>
  );
}

function ReviewSection({
  title,
  rows,
  onEdit,
}: {
  title: string;
  rows: Array<[string, string]>;
  onEdit: () => void;
}) {
  return (
    <section className="rounded-lg border border-[#dddddd] bg-white p-4">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-base font-medium text-[#181d26]">{title}</h3>
        <button
          type="button"
          aria-label={`Change ${title.toLowerCase()}`}
          className="min-h-11 rounded-md px-3 text-sm font-medium text-[#1b61c9] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b61c9] focus-visible:ring-4 focus-visible:ring-[#1b61c9]/20"
          onClick={onEdit}
        >
          Change
        </button>
      </div>
      <dl className="mt-2 divide-y divide-[#eeeeee]">
        {rows.map(([label, value]) => (
          <div
            className="flex items-start justify-between gap-4 py-2 text-sm"
            key={label}
          >
            <dt className="text-[#41454d]">{label}</dt>
            <dd className="max-w-[65%] text-right font-medium text-[#181d26]">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

type TextFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

function TextField({
  label,
  error,
  id,
  "aria-describedby": ariaDescribedBy,
  required,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const errorId = `${fieldId}-error`;
  const describedBy = [ariaDescribedBy, error ? errorId : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="block">
      <label
        className="text-sm font-medium text-[#181d26]"
        htmlFor={fieldId}
      >
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
      <input
        id={fieldId}
        aria-invalid={Boolean(error)}
        aria-required={required}
        aria-describedby={describedBy || undefined}
        className="mt-1 h-11 w-full rounded-md border border-[#dddddd] bg-white px-3 text-sm text-[#181d26] outline-none transition focus:border-[#1b61c9] focus:ring-4 focus:ring-[#1b61c9]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b61c9]"
        required={required}
        {...props}
      />
      {error ? (
        <span
          className="mt-1 block text-xs font-medium text-[#a3412b]"
          id={errorId}
          role="alert"
        >
          {error}
        </span>
      ) : null}
    </div>
  );
}
