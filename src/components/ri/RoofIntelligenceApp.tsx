import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ageBands,
  countries,
  countryOrder,
  existingMaterialOptions,
  getAdditionalWork,
  getColor,
  getDefaultColorId,
  getDefaultOptions,
  getOptionDefinitions,
  getRoofShapeOrder,
  issueOptions,
  materials,
  pitches,
  projectTypes,
  residentialPitchOrder,
  RI_DISCLAIMER,
  roofShapes,
  storiesOptions,
  units,
  type AreaMethod,
  type CountryCode,
  type ExistingMaterial,
  type IssueId,
  type MaterialId,
  type OptionId,
  type PitchId,
  type ProjectType,
  type PropertyType,
  type RoofShape,
  type Unit,
  type ViewMode,
} from '../../data/roofIntelligence';
import {
  buildSummaryText,
  calculateEstimate,
  computeRoofGeometry,
  convertArea,
  formatArea,
  formatMoney,
  formatNumberInput,
  fromSqm,
  normalizePostalCode,
  toSqm,
  validatePostalCode,
  type EstimateResult,
} from '../../lib/roofEstimate';
import { saveRiSummary } from '../../lib/riStorage';
import { Button } from '../ui/Button';
import { Icon, type IconName } from '../ui/Icon';
import styles from '../../pages/RoofIntelligencePage.module.css';

const RoofStudio = lazy(() => import('./RoofStudio'));

interface PhotoItem {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
}

interface RiState {
  propertyType: PropertyType;
  country: CountryCode;
  postalCode: string;
  unit: Unit;
  areaMethod: AreaMethod;
  footprint: string;
  roofAreaManual: string;
  roofShape: RoofShape;
  pitchId: PitchId;
  stories: number;
  roofAge: string;
  existingMaterial: ExistingMaterial | '';
  issues: IssueId[];
  photos: PhotoItem[];
  materialId: MaterialId;
  colorId: string;
  viewMode: ViewMode;
  projectType: ProjectType;
  options: Record<OptionId, boolean>;
  additionalWork: string[];
}

const STEPS = [
  { label: 'Welcome', title: 'Welcome to Roof Intelligence' },
  { label: 'Property', title: 'Tell us about the property' },
  { label: 'Condition', title: 'What is the roof’s condition?' },
  { label: '3D Studio', title: 'Explore materials in 3D' },
  { label: 'Project', title: 'Configure the project scope' },
  { label: 'Estimate', title: 'Your illustrative estimate' },
] as const;

const MAX_PHOTOS = 6;
const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
const ACCEPTED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const FORMULA_ROWS = [
  { key: 'material', base: 'Material Cost' },
  { key: 'labor', base: 'Labor Cost' },
  { key: 'removal', base: 'Removal & Disposal' },
  { key: 'underlayment', base: 'Underlayment' },
  { key: 'flashing', base: 'Flashing' },
  { key: 'ventilation', base: 'Ventilation' },
  { key: 'gutters', base: 'Gutters' },
  { key: 'additional', base: 'Additional Work' },
  { key: 'condition', base: 'Condition Allowance' },
  { key: 'mobilization', base: 'Mobilization' },
] as const;

function createInitialState(): RiState {
  return {
    propertyType: 'residential',
    country: 'usa',
    postalCode: '',
    unit: 'imperial',
    areaMethod: 'calculated',
    footprint: '',
    roofAreaManual: '',
    roofShape: 'gable',
    pitchId: 'p6',
    stories: 1,
    roofAge: '',
    existingMaterial: '',
    issues: [],
    photos: [],
    materialId: 'asphalt',
    colorId: getDefaultColorId('asphalt'),
    viewMode: 'realistic',
    projectType: 'replacement',
    options: getDefaultOptions('residential', 'replacement'),
    additionalWork: [],
  };
}

function parseFinite(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : null;
}

function computeGeometryFromState(state: RiState) {
  if (state.areaMethod !== 'calculated') return null;
  const footprint = parseFinite(state.footprint);
  if (footprint === null || footprint <= 0) return null;
  return computeRoofGeometry({
    propertyType: state.propertyType,
    footprint,
    unit: state.unit,
    shape: state.roofShape,
    pitchId: state.pitchId,
  });
}

function getResolvedRoofAreaSqm(state: RiState): number | null {
  if (state.areaMethod === 'calculated') {
    const geometry = computeGeometryFromState(state);
    return geometry ? geometry.roofSqm : null;
  }
  const manual = parseFinite(state.roofAreaManual);
  if (manual === null || manual <= 0) return null;
  return toSqm(manual, state.unit);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getShapeLabel(state: RiState): string {
  if (state.roofShape === 'flat') return 'Flat / low-slope';
  return `${roofShapes[state.roofShape].name} · ${pitches[state.pitchId].label}`;
}

function OptionCheck({ checked }: { checked: boolean }) {
  return (
    <span className={styles.optionCheck} aria-hidden="true">
      {checked ? <Icon name="check" size={15} strokeWidth={2.4} /> : null}
    </span>
  );
}

export function RoofIntelligenceApp() {
  const navigate = useNavigate();
  const [state, setState] = useState<RiState>(createInitialState);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [copyNotice, setCopyNotice] = useState<string | null>(null);

  const workspaceRef = useRef<HTMLElement>(null);
  const previousStepRef = useRef(step);
  const photosRef = useRef<PhotoItem[]>([]);

  useEffect(() => {
    photosRef.current = state.photos;
  }, [state.photos]);

  useEffect(
    () => () => {
      for (const photo of photosRef.current) URL.revokeObjectURL(photo.url);
    },
    [],
  );

  useEffect(() => {
    if (previousStepRef.current === step) return;
    previousStepRef.current = step;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    workspaceRef.current?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
    if (step > 0) {
      window.requestAnimationFrame(() => {
        document.getElementById('ri-step-title')?.focus({ preventScroll: true });
      });
    }
  }, [step]);

  const geometry = useMemo(() => computeGeometryFromState(state), [state]);
  const countryConfig = countries[state.country];
  const shapeConfig = roofShapes[state.roofShape];
  const unitConfig = units[state.unit];
  const otherUnit: Unit = state.unit === 'metric' ? 'imperial' : 'metric';

  const update = useCallback(<K extends keyof RiState>(key: K, value: RiState[K]) => {
    setState((previous) => ({ ...previous, [key]: value }));
  }, []);

  const clearError = useCallback((key: string) => {
    setErrors((previous) => {
      if (!(key in previous)) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }, []);

  const focusField = (id: string) => {
    window.requestAnimationFrame(() => {
      document.getElementById(id)?.focus();
    });
  };

  // ---------------------------------------------------------------------------
  // State transitions with dependent resets
  // ---------------------------------------------------------------------------
  const convertField = (raw: string, from: Unit, to: Unit): string => {
    if (from === to) return raw;
    const value = parseFinite(raw);
    if (value === null || raw.trim() === '') return raw;
    return formatNumberInput(convertArea(value, from, to), to === 'metric' ? 1 : 0);
  };

  const changeCountry = (nextCountry: CountryCode) => {
    setState((previous) => {
      if (previous.country === nextCountry) return previous;
      const nextUnit = countries[nextCountry].defaultUnit;
      return {
        ...previous,
        country: nextCountry,
        unit: nextUnit,
        postalCode: '',
        footprint: convertField(previous.footprint, previous.unit, nextUnit),
        roofAreaManual: convertField(previous.roofAreaManual, previous.unit, nextUnit),
      };
    });
    setErrors({});
  };

  const changeUnit = (nextUnit: Unit) => {
    setState((previous) => {
      if (previous.unit === nextUnit) return previous;
      return {
        ...previous,
        unit: nextUnit,
        footprint: convertField(previous.footprint, previous.unit, nextUnit),
        roofAreaManual: convertField(previous.roofAreaManual, previous.unit, nextUnit),
      };
    });
    clearError('area');
  };

  const changePropertyType = (nextType: PropertyType) => {
    setState((previous) => {
      if (previous.propertyType === nextType) return previous;
      const commercial = nextType === 'commercial';
      const allowed = materials[previous.materialId].allowedFor.includes(nextType);
      const nextMaterial: MaterialId = allowed ? previous.materialId : commercial ? 'flat' : 'asphalt';
      const nextColorId = materials[nextMaterial].colors.some((c) => c.id === previous.colorId)
        ? previous.colorId
        : getDefaultColorId(nextMaterial);
      return {
        ...previous,
        propertyType: nextType,
        roofShape: commercial ? 'flat' : 'gable',
        pitchId: commercial ? 'flat' : 'p6',
        materialId: nextMaterial,
        colorId: nextColorId,
        projectType: previous.projectType,
        options: getDefaultOptions(nextType, previous.projectType),
        additionalWork: [],
      };
    });
    setErrors({});
  };

  const changeAreaMethod = (method: AreaMethod) => {
    update('areaMethod', method);
    clearError('area');
  };

  const handleMaterialChange = (materialId: MaterialId) => {
    setState((previous) => {
      const keepColor = materials[materialId].colors.some((c) => c.id === previous.colorId);
      return {
        ...previous,
        materialId,
        colorId: keepColor ? previous.colorId : getDefaultColorId(materialId),
      };
    });
  };

  const changeProjectType = (projectType: ProjectType) => {
    setState((previous) => {
      if (previous.projectType === projectType) return previous;
      const allowedAddons = new Set(
        getAdditionalWork(previous.propertyType, projectType).map((item) => item.id),
      );
      return {
        ...previous,
        projectType,
        options: getDefaultOptions(previous.propertyType, projectType),
        additionalWork: previous.additionalWork.filter((id) => allowedAddons.has(id)),
      };
    });
  };

  const toggleOption = (id: OptionId) => {
    setState((previous) => ({
      ...previous,
      options: { ...previous.options, [id]: !previous.options[id] },
    }));
  };

  const toggleIssue = (id: IssueId) => {
    setState((previous) => ({
      ...previous,
      issues: previous.issues.includes(id)
        ? previous.issues.filter((issue) => issue !== id)
        : [...previous.issues, id],
    }));
  };

  const toggleAdditional = (id: string) => {
    setState((previous) => ({
      ...previous,
      additionalWork: previous.additionalWork.includes(id)
        ? previous.additionalWork.filter((item) => item !== id)
        : [...previous.additionalWork, id],
    }));
  };

  // ---------------------------------------------------------------------------
  // Photos (local only — never uploaded or analysed)
  // ---------------------------------------------------------------------------
  const addPhotos = (incoming: File[]) => {
    const issues: string[] = [];
    const accepted: PhotoItem[] = [];
    let remaining = MAX_PHOTOS - state.photos.length;

    if (incoming.length === 0) return;

    for (const file of incoming) {
      if (remaining <= 0) {
        issues.push(`Up to ${MAX_PHOTOS} photos can be added. Remove one before adding more.`);
        break;
      }
      if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) {
        issues.push(`${file.name} is not a supported type. Use JPG, PNG or WebP.`);
        continue;
      }
      if (file.size === 0) {
        issues.push(`${file.name} is empty.`);
        continue;
      }
      if (file.size > MAX_PHOTO_BYTES) {
        issues.push(`${file.name} is ${formatBytes(file.size)}. The limit is 8 MB per photo.`);
        continue;
      }
      accepted.push({
        id: `${Date.now()}-${accepted.length}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        size: file.size,
        type: file.type,
        url: URL.createObjectURL(file),
      });
      remaining -= 1;
    }

    if (accepted.length > 0) {
      setState((previous) => ({ ...previous, photos: [...previous.photos, ...accepted] }));
    }
    setPhotoError(issues.length > 0 ? issues.join(' ') : null);
  };

  const handlePhotoInput = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.currentTarget.files ? Array.from(event.currentTarget.files) : [];
    addPhotos(files);
    event.currentTarget.value = '';
  };

  const handlePhotoDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (state.photos.length >= MAX_PHOTOS) {
      setPhotoError(`Up to ${MAX_PHOTOS} photos can be added. Remove one before adding more.`);
      return;
    }
    addPhotos(Array.from(event.dataTransfer.files));
  };

  const removePhoto = (id: string) => {
    setState((previous) => {
      const target = previous.photos.find((photo) => photo.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return { ...previous, photos: previous.photos.filter((photo) => photo.id !== id) };
    });
    setPhotoError(null);
  };

  // ---------------------------------------------------------------------------
  // Validation
  // ---------------------------------------------------------------------------
  const validateStep2 = (): Record<string, string> => {
    const next: Record<string, string> = {};
    const postal = normalizePostalCode(state.country, state.postalCode);
    const label = countryConfig.postalLabel.toLowerCase();

    if (!postal) {
      next.postal = `Enter your ${label}.`;
    } else if (!validatePostalCode(state.country, postal)) {
      next.postal = countryConfig.postalError;
    }

    const minArea = fromSqm(5, state.unit);
    const maxArea = fromSqm(50000, state.unit);
    const rangeMessage = `Enter a value between ${formatArea(minArea, state.unit)} and ${formatArea(maxArea, state.unit)}.`;

    if (state.areaMethod === 'calculated') {
      const footprint = parseFinite(state.footprint);
      if (footprint === null || footprint <= 0) {
        next.area = `Enter a building footprint greater than zero, in ${unitConfig.areaLabel}.`;
      } else {
        const footprintSqm = toSqm(footprint, state.unit);
        if (footprintSqm < 5 || footprintSqm > 50000) {
          next.area = `That footprint is out of range. ${rangeMessage}`;
        } else {
          const result = computeRoofGeometry({
            propertyType: state.propertyType,
            footprint,
            unit: state.unit,
            shape: state.roofShape,
            pitchId: state.pitchId,
          });
          if (!result || result.roofSqm > 60000) {
            next.area = 'The calculated roof area is unusually large. Check the footprint and unit.';
          }
        }
      }
    } else {
      const manual = parseFinite(state.roofAreaManual);
      if (manual === null || manual <= 0) {
        next.area = `Enter a roof area greater than zero, in ${unitConfig.areaLabel}.`;
      } else {
        const areaSqm = toSqm(manual, state.unit);
        if (areaSqm < 5 || areaSqm > 50000) {
          next.area = `That roof area is out of range. ${rangeMessage}`;
        }
      }
    }

    return next;
  };

  const validateStep3 = (): Record<string, string> => {
    const next: Record<string, string> = {};
    const age = parseFinite(state.roofAge);
    if (age === null || !Number.isInteger(age) || age < 0 || age > 100) {
      next.roofAge = 'Enter the roof’s age in whole years, from 0 to 100.';
    }
    if (!state.existingMaterial) {
      next.existingMaterial = 'Choose the existing roof material, or select “Not sure”.';
    }
    return next;
  };

  const handleStepError = (nextErrors: Record<string, string>) => {
    setErrors(nextErrors);
    const order: [string, string][] = [
      ['postal', 'ri-postal'],
      ['area', state.areaMethod === 'calculated' ? 'ri-footprint' : 'ri-roof-area'],
      ['roofAge', 'ri-roof-age'],
      ['existingMaterial', 'ri-existing-material'],
    ];
    const first = order.find(([key]) => nextErrors[key]);
    if (first) focusField(first[1]);
  };

  const goNext = () => {
    if (step === 0) {
      setErrors({});
      setStep(1);
      return;
    }
    if (step === 1) {
      const nextErrors = validateStep2();
      if (Object.keys(nextErrors).length > 0) {
        handleStepError(nextErrors);
        return;
      }
      setState((previous) => ({
        ...previous,
        postalCode: normalizePostalCode(previous.country, previous.postalCode),
      }));
      setErrors({});
      setStep(2);
      return;
    }
    if (step === 2) {
      const nextErrors = validateStep3();
      if (Object.keys(nextErrors).length > 0) {
        handleStepError(nextErrors);
        return;
      }
      setErrors({});
      setStep(3);
      return;
    }
    if (step === 3) {
      if (!materials[state.materialId].allowedFor.includes(state.propertyType)) {
        handleMaterialChange(state.propertyType === 'commercial' ? 'flat' : 'asphalt');
      }
      setStep(4);
      return;
    }
    if (step === 4) {
      setStep(5);
    }
  };

  const goBack = () => {
    setErrors({});
    setCopyNotice(null);
    setSavedNotice(null);
    setStep((current) => Math.max(0, current - 1));
  };

  const jumpToStep = (index: number) => {
    if (index >= step) return;
    setErrors({});
    setCopyNotice(null);
    setSavedNotice(null);
    setStep(index);
  };

  const startOver = () => {
    for (const photo of state.photos) URL.revokeObjectURL(photo.url);
    setState(createInitialState());
    setErrors({});
    setPhotoError(null);
    setSavedNotice(null);
    setCopyNotice(null);
    setStep(0);
  };

  // ---------------------------------------------------------------------------
  // Step 6 — deterministic estimate
  // ---------------------------------------------------------------------------
  const estimate: EstimateResult | null = useMemo(() => {
    if (step !== 5) return null;
    const roofAreaSqm = getResolvedRoofAreaSqm(state);
    if (!roofAreaSqm) return null;
    try {
      return calculateEstimate({
        propertyType: state.propertyType,
        country: state.country,
        roofAreaSqm,
        areaMethod: state.areaMethod,
        footprintSqm: geometry ? geometry.footprintSqm : null,
        roofShape: state.roofShape,
        pitchId: state.pitchId,
        stories: state.stories,
        projectType: state.projectType,
        materialId: state.materialId,
        options: state.options,
        additionalWork: state.additionalWork,
        roofAge: parseFinite(state.roofAge) ?? 0,
        issues: state.issues,
        existingMaterial: state.existingMaterial || 'unsure',
        unit: state.unit,
      });
    } catch {
      return null;
    }
  }, [step, state, geometry]);

  const summaryText = useMemo(() => {
    if (!estimate) return '';
    const color = getColor(state.materialId, state.colorId);
    return buildSummaryText({
      propertyType: state.propertyType,
      country: state.country,
      postalCode: normalizePostalCode(state.country, state.postalCode),
      unit: state.unit,
      roofArea: geometry ? geometry.roofArea : fromSqm(estimate.areaSqm, state.unit),
      areaMethod: state.areaMethod,
      roofShape: state.roofShape,
      pitchId: state.pitchId,
      stories: state.stories,
      projectType: state.projectType,
      materialId: state.materialId,
      colorName: color.name,
      estimate,
    });
  }, [estimate, state, geometry]);

  const summaryLabel = useMemo(() => {
    if (!estimate) return '';
    const color = getColor(state.materialId, state.colorId);
    const projectLabel = projectTypes.find((item) => item.id === state.projectType)?.name ?? '';
    return `${state.propertyType === 'residential' ? 'Residential' : 'Commercial'} · ${projectLabel} · ${materials[state.materialId].name} (${color.name}) · ${formatMoney(estimate.low, state.country)}–${formatMoney(estimate.high, state.country)}`;
  }, [estimate, state]);

  const persistSummary = () => {
    if (!estimate || !summaryText) return;
    saveRiSummary({ text: summaryText, label: summaryLabel, savedAt: Date.now() });
  };

  const handleSaveSummary = () => {
    persistSummary();
    setCopyNotice(null);
    setSavedNotice(`Saved for this browser tab: ${summaryLabel}. It can now be attached to the contact form.`);
  };

  const handleSendToContact = () => {
    persistSummary();
    navigate('/contact');
  };

  const handleCopySummary = async () => {
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(summaryText);
      setSavedNotice(null);
      setCopyNotice('Summary copied to the clipboard.');
    } catch {
      setSavedNotice(null);
      setCopyNotice('Clipboard access was unavailable. You can still save the summary and attach it on the contact form.');
    }
  };

  // ---------------------------------------------------------------------------
  // Render helpers
  // ---------------------------------------------------------------------------
  const stepMeta = STEPS[step] ?? STEPS[0];
  const nextLabel =
    step === 0
      ? 'Start assessment'
      : step === 1
        ? 'Continue to condition'
        : step === 2
          ? 'Continue to 3D studio'
          : step === 3
            ? 'Continue to project'
            : 'Generate estimate';

  const resolvedAreaSqm = getResolvedRoofAreaSqm(state);
  const displayArea = resolvedAreaSqm ? fromSqm(resolvedAreaSqm, state.unit) : null;
  const manualAreaValue = parseFinite(state.roofAreaManual);
  const manualDisplayArea =
    manualAreaValue !== null && manualAreaValue > 0 ? manualAreaValue : null;

  const color = getColor(state.materialId, state.colorId);
  const selectedMaterial = materials[state.materialId];
  const projectTypeOptions = getOptionDefinitions(state.propertyType, state.projectType);
  const allowedAdditional = getAdditionalWork(state.propertyType, state.projectType);
  const existingMaterialLabel =
    existingMaterialOptions.find((option) => option.id === state.existingMaterial)?.label ??
    'Not provided';

  const shapeDependentNote =
    state.propertyType === 'residential' && state.roofShape === 'complex'
      ? 'Complex roof shapes are illustrated using the closest gable massing in the 3D studio.'
      : null;

  return (
    <section className={styles.tool} id="ri-workspace" ref={workspaceRef} aria-label="Roof Intelligence assessment">
      <div className="container">
        <nav className={styles.stepperWrap} aria-label="Assessment progress">
          <ol className={styles.stepper}>
            {STEPS.map((item, index) => {
              const done = index < step;
              const current = index === step;
              return (
                <li key={item.label} className={styles.stepLi}>
                  {done ? (
                    <button
                      type="button"
                      className={`${styles.stepItem} ${styles.stepDone}`}
                      onClick={() => jumpToStep(index)}
                      aria-label={`Step ${index + 1}: ${item.label}, completed. Return to this step.`}
                    >
                      <span className={styles.stepDot}>
                        <Icon name="check" size={13} strokeWidth={2.4} />
                      </span>
                      <span className={styles.stepLabel}>{item.label}</span>
                    </button>
                  ) : (
                    <div
                      className={`${styles.stepItem} ${current ? styles.stepCurrent : ''}`}
                      aria-current={current ? 'step' : undefined}
                    >
                      <span className={styles.stepDot}>{index + 1}</span>
                      <span className={styles.stepLabel}>{item.label}</span>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        <div className={styles.card}>
          <div className={styles.cardInner}>
            <p className={styles.stepKicker}>
              Step {step + 1} of {STEPS.length} — {stepMeta.label}
            </p>

            {/* ------------------------------------------------------------------ */}
            {/* Step 1 — Welcome                                                   */}
            {/* ------------------------------------------------------------------ */}
            {step === 0 ? (
              <div className={styles.stepLayout}>
                <div className={styles.stepMain}>
                  <h2 id="ri-step-title" tabIndex={-1} className={styles.stepTitle}>
                    Let’s understand your roof<span className="accent">.</span>
                  </h2>
                  <p className={styles.stepLede}>
                    Roof Intelligence turns what you know about your property into a clearer view
                    of roof area, material options and likely cost. It takes two to three minutes,
                    needs no account and keeps every answer in this browser tab.
                  </p>

                  <fieldset className={styles.fieldset}>
                    <legend className={styles.fieldLegend}>
                      <span className={styles.fieldNumber}>01</span>
                      Property type
                    </legend>
                    <div className={styles.typeGrid}>
                      {(
                        [
                          {
                            id: 'residential',
                            title: 'Residential',
                            icon: 'home',
                            description:
                              'Houses and private homes with pitched roofs — shingle, metal, tile or slate.',
                          },
                          {
                            id: 'commercial',
                            title: 'Commercial',
                            icon: 'building',
                            description:
                              'Commercial and mixed-use buildings with flat or low-slope roofs — membrane or metal.',
                          },
                        ] as const
                      ).map((option) => {
                        const active = state.propertyType === option.id;
                        return (
                          <label
                            key={option.id}
                            className={`${styles.typeCard} ${active ? styles.typeCardActive : ''}`}
                          >
                            <input
                              type="radio"
                              name="ri-property-type"
                              className={styles.srOnly}
                              value={option.id}
                              checked={active}
                              onChange={() => changePropertyType(option.id)}
                            />
                            <span className={styles.typeIcon} aria-hidden="true">
                              <Icon name={option.icon} size={22} />
                            </span>
                            <span className={styles.typeBody}>
                              <span className={styles.typeTitle}>{option.title}</span>
                              <span className={styles.typeDesc}>{option.description}</span>
                            </span>
                            <span className={styles.typeRadio} aria-hidden="true">
                              {active ? <span /> : null}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>

                  <fieldset className={`${styles.fieldset} ${styles.fieldsetSpaced}`}>
                    <legend className={styles.fieldLegend}>
                      <span className={styles.fieldNumber}>02</span>
                      Country
                    </legend>
                    <div className={styles.countryGrid}>
                      {countryOrder.map((code) => {
                        const config = countries[code];
                        const active = state.country === code;
                        return (
                          <label
                            key={code}
                            className={`${styles.countryCard} ${active ? styles.countryCardActive : ''}`}
                          >
                            <input
                              type="radio"
                              name="ri-country"
                              className={styles.srOnly}
                              value={code}
                              checked={active}
                              onChange={() => changeCountry(code)}
                            />
                            <span className={styles.countryName}>{config.name}</span>
                            <span className={styles.countryMeta}>
                              {config.currency} · {config.defaultUnit === 'metric' ? 'square metres' : 'square feet'}
                            </span>
                            <span className={styles.countryRadio} aria-hidden="true">
                              {active ? <span /> : null}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    <p className={styles.fieldHint}>
                      Country sets the default measurement unit, currency and regional pricing
                      indices used later in the estimate.
                    </p>
                  </fieldset>
                </div>

                <aside className={styles.sidePanel} aria-label="What Roof Intelligence covers">
                  <div className={styles.asideCard}>
                    <p className={styles.asideLabel}>What you’ll do</p>
                    <ol className={styles.miniSteps}>
                      {[
                        ['01', 'Property details', 'Postal code, footprint, roof shape, pitch and storeys.'],
                        ['02', 'Condition check', 'Roof age, existing material, visible issues and optional local photos.'],
                        ['03', '3D roof studio', 'Try materials and colours on a prebuilt house or commercial model.'],
                        ['04', 'Project scope', 'Repair, replacement or new installation, with relevant options only.'],
                        ['05', 'Illustrative estimate', 'A transparent cost range and breakdown from fixed rules.'],
                      ].map(([index, title, text]) => (
                        <li key={index} className={styles.miniStep}>
                          <span className={styles.miniIndex} aria-hidden="true">
                            {index}
                          </span>
                          <div>
                            <p className={styles.miniTitle}>{title}</p>
                            <p className={styles.miniText}>{text}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className={styles.asideNote}>
                    <Icon name="info" size={18} />
                    <div>
                      <p>
                        <strong>Deterministic by design.</strong> No AI, no chatbot, no automated
                        photo analysis. Every number comes from fixed arithmetic shown at the end.
                      </p>
                      <p className={styles.asideNoteSecond}>
                        Your answers stay in this browser tab. Photos are never uploaded or
                        analysed.
                      </p>
                    </div>
                  </div>
                </aside>
              </div>
            ) : null}

            {/* ------------------------------------------------------------------ */}
            {/* Step 2 — Property info                                             */}
            {/* ------------------------------------------------------------------ */}
            {step === 1 ? (
              <div className={styles.stepLayoutWide}>
                <div className={styles.stepMain}>
                  <h2 id="ri-step-title" tabIndex={-1} className={styles.stepTitle}>
                    Tell us about the property<span className="accent">.</span>
                  </h2>
                  <p className={styles.stepLede}>
                    {state.propertyType === 'residential'
                      ? 'We use the building footprint, roof shape, pitch and storeys to approximate the roof surface. Footprint alone is never treated as roof area.'
                      : 'Commercial roofs here are flat or low-slope. We use the building footprint and storeys, with a small overhang allowance, to approximate the roof surface.'}
                  </p>

                  <div className={styles.formSection}>
                    <div className={styles.formRow}>
                      <div className={styles.fieldGrow}>
                        <label htmlFor="ri-postal" className={styles.label}>
                          {countryConfig.postalLabel} <span className={styles.required}>*</span>
                        </label>
                        <input
                          id="ri-postal"
                          type="text"
                          className={`${styles.input} ${errors.postal ? styles.inputError : ''}`}
                          value={state.postalCode}
                          inputMode={countryConfig.postalInputMode}
                          maxLength={countryConfig.postalMaxLength}
                          placeholder={countryConfig.postalPlaceholder}
                          autoComplete="postal-code"
                          aria-required="true"
                          aria-invalid={Boolean(errors.postal)}
                          aria-describedby={errors.postal ? 'ri-postal-error ri-postal-hint' : 'ri-postal-hint'}
                          onChange={(event) => {
                            update('postalCode', event.target.value);
                            clearError('postal');
                          }}
                        />
                        <p id="ri-postal-hint" className={styles.hint}>
                          {countryConfig.postalHint} Used for context only — no location lookup.
                        </p>
                        {errors.postal ? (
                          <p id="ri-postal-error" className={styles.error}>
                            <Icon name="alert" size={14} />
                            {errors.postal}
                          </p>
                        ) : null}
                      </div>

                      <div className={styles.fieldUnit}>
                        <span className={styles.label} id="ri-unit-label">
                          Measurement unit
                        </span>
                        <div className={styles.unitToggle} role="group" aria-labelledby="ri-unit-label">
                          {(['imperial', 'metric'] as Unit[]).map((unit) => (
                            <button
                              key={unit}
                              type="button"
                              className={`${styles.unitButton} ${state.unit === unit ? styles.unitActive : ''}`}
                              aria-pressed={state.unit === unit}
                              onClick={() => changeUnit(unit)}
                            >
                              {units[unit].label} ({units[unit].areaLabel})
                            </button>
                          ))}
                        </div>
                        <p className={styles.hint}>
                          Default for {countryConfig.name}: {units[countryConfig.defaultUnit].label.toLowerCase()}.
                        </p>
                      </div>
                    </div>

                    <fieldset className={styles.fieldset}>
                      <legend className={styles.label}>Roof area method</legend>
                      <div className={styles.methodGrid}>
                        <label
                          className={`${styles.methodCard} ${state.areaMethod === 'calculated' ? styles.methodCardActive : ''}`}
                        >
                          <input
                            type="radio"
                            name="ri-area-method"
                            className={styles.srOnly}
                            checked={state.areaMethod === 'calculated'}
                            onChange={() => changeAreaMethod('calculated')}
                          />
                          <span className={styles.methodRadio} aria-hidden="true">
                            {state.areaMethod === 'calculated' ? <span /> : null}
                          </span>
                          <span>
                            <span className={styles.methodTitle}>Calculate from footprint</span>
                            <span className={styles.methodDesc}>
                              Approximate roof surface from footprint × shape × slope × overhang.
                            </span>
                          </span>
                        </label>
                        <label
                          className={`${styles.methodCard} ${state.areaMethod === 'manual' ? styles.methodCardActive : ''}`}
                        >
                          <input
                            type="radio"
                            name="ri-area-method"
                            className={styles.srOnly}
                            checked={state.areaMethod === 'manual'}
                            onChange={() => changeAreaMethod('manual')}
                          />
                          <span className={styles.methodRadio} aria-hidden="true">
                            {state.areaMethod === 'manual' ? <span /> : null}
                          </span>
                          <span>
                            <span className={styles.methodTitle}>Enter roof area manually</span>
                            <span className={styles.methodDesc}>
                              Use a figure from a plan, survey or previous quote.
                            </span>
                          </span>
                        </label>
                      </div>
                    </fieldset>

                    {state.areaMethod === 'calculated' ? (
                      <div className={styles.field}>
                        <label htmlFor="ri-footprint" className={styles.label}>
                          Building footprint ({unitConfig.areaLabel}) <span className={styles.required}>*</span>
                        </label>
                        <input
                          id="ri-footprint"
                          type="number"
                          min="0"
                          step="any"
                          inputMode="decimal"
                          className={`${styles.input} ${styles.inputNarrow} ${errors.area ? styles.inputError : ''}`}
                          value={state.footprint}
                          placeholder={state.unit === 'metric' ? 'e.g. 140' : 'e.g. 1500'}
                          aria-required="true"
                          aria-invalid={Boolean(errors.area)}
                          aria-describedby={errors.area ? 'ri-area-error ri-footprint-hint' : 'ri-footprint-hint'}
                          onChange={(event) => {
                            update('footprint', event.target.value);
                            clearError('area');
                          }}
                        />
                        <p id="ri-footprint-hint" className={styles.hint}>
                          The building’s plan area (length × width), not the roof surface. Shape,
                          pitch and eaves are applied separately in the live calculation.
                        </p>
                        {errors.area ? (
                          <p id="ri-area-error" className={styles.error}>
                            <Icon name="alert" size={14} />
                            {errors.area}
                          </p>
                        ) : null}
                      </div>
                    ) : (
                      <div className={styles.field}>
                        <label htmlFor="ri-roof-area" className={styles.label}>
                          Roof surface area ({unitConfig.areaLabel}) <span className={styles.required}>*</span>
                        </label>
                        <input
                          id="ri-roof-area"
                          type="number"
                          min="0"
                          step="any"
                          inputMode="decimal"
                          className={`${styles.input} ${styles.inputNarrow} ${errors.area ? styles.inputError : ''}`}
                          value={state.roofAreaManual}
                          placeholder={state.unit === 'metric' ? 'e.g. 165' : 'e.g. 1780'}
                          aria-required="true"
                          aria-invalid={Boolean(errors.area)}
                          aria-describedby={errors.area ? 'ri-area-error ri-roof-area-hint' : 'ri-roof-area-hint'}
                          onChange={(event) => {
                            update('roofAreaManual', event.target.value);
                            clearError('area');
                          }}
                        />
                        <p id="ri-roof-area-hint" className={styles.hint}>
                          Enter the sloped roof surface area. This figure is used directly and is
                          not multiplied by pitch or overhang.
                        </p>
                        {errors.area ? (
                          <p id="ri-area-error" className={styles.error}>
                            <Icon name="alert" size={14} />
                            {errors.area}
                          </p>
                        ) : null}
                      </div>
                    )}

                    {state.propertyType === 'residential' ? (
                      <fieldset className={styles.fieldset}>
                        <legend className={styles.label}>Roof shape</legend>
                        <div className={styles.shapeGrid}>
                          {getRoofShapeOrder('residential').map((shapeId) => {
                            const shape = roofShapes[shapeId];
                            const active = state.roofShape === shapeId;
                            return (
                              <label
                                key={shapeId}
                                className={`${styles.shapeCard} ${active ? styles.shapeCardActive : ''}`}
                              >
                                <input
                                  type="radio"
                                  name="ri-roof-shape"
                                  className={styles.srOnly}
                                  checked={active}
                                  onChange={() => update('roofShape', shapeId)}
                                />
                                <span className={styles.shapeTop}>
                                  <span className={styles.shapeName}>{shape.name}</span>
                                  <span className={styles.shapeFactor}>× {shape.planFactor.toFixed(2)}</span>
                                </span>
                                <span className={styles.shapeDesc}>{shape.description}</span>
                              </label>
                            );
                          })}
                        </div>
                      </fieldset>
                    ) : (
                      <div className={styles.fixedShape}>
                        <span className={styles.fixedShapeIcon} aria-hidden="true">
                          <Icon name="building" size={20} />
                        </span>
                        <div>
                          <p className={styles.fixedShapeTitle}>Flat / low-slope roof</p>
                          <p className={styles.fixedShapeText}>
                            Commercial roofs use a single low-slope deck. Pitch does not apply, so
                            the slope factor stays at 1.00.
                          </p>
                        </div>
                      </div>
                    )}

                    {state.propertyType === 'residential' ? (
                      <fieldset className={styles.fieldset}>
                        <legend className={styles.label}>Roof pitch</legend>
                        <div className={styles.pitchGrid}>
                          {residentialPitchOrder.map((pitchId) => {
                            const pitch = pitches[pitchId];
                            const active = state.pitchId === pitchId;
                            return (
                              <label
                                key={pitchId}
                                className={`${styles.pitchCard} ${active ? styles.pitchCardActive : ''}`}
                              >
                                <input
                                  type="radio"
                                  name="ri-pitch"
                                  className={styles.srOnly}
                                  checked={active}
                                  onChange={() => update('pitchId', pitchId)}
                                />
                                <span className={styles.pitchValue}>{pitch.label}</span>
                                <span className={styles.pitchName}>
                                  {pitch.name} · {pitch.degrees}°
                                </span>
                                <span className={styles.pitchDesc}>{pitch.description}</span>
                              </label>
                            );
                          })}
                        </div>
                      </fieldset>
                    ) : null}

                    <fieldset className={styles.fieldset}>
                      <legend className={styles.label}>Number of storeys</legend>
                      <div className={styles.storyRow} role="presentation">
                        {storiesOptions.map((option) => {
                          const active = state.stories === option.value;
                          return (
                            <label
                              key={option.value}
                              className={`${styles.storyCard} ${active ? styles.storyCardActive : ''}`}
                            >
                              <input
                                type="radio"
                                name="ri-stories"
                                className={styles.srOnly}
                                checked={active}
                                onChange={() => update('stories', option.value)}
                              />
                              <span className={styles.storyValue}>{option.label}</span>
                              <span className={styles.storyFactor}>
                                access × {option.factor.toFixed(2)}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      <p className={styles.hint}>
                        Storeys adjust labor for access and staging. Choose “4 or more” for taller
                        buildings.
                      </p>
                    </fieldset>
                  </div>
                </div>

                <aside className={styles.sidePanel} aria-label="Roof area calculation">
                  <div className={`${styles.asideCard} ${styles.calcCard}`}>
                    <p className={styles.asideLabel}>Live area check</p>

                    {state.areaMethod === 'calculated' && geometry ? (
                      <>
                        <p className={styles.calcValue}>
                          {formatArea(geometry.roofArea, state.unit)}
                        </p>
                        <p className={styles.calcSub}>
                          Estimated roof surface · ≈ {formatArea(geometry.roofAreaAlt, otherUnit)}
                        </p>
                        <dl className={styles.calcBreakdown}>
                          <div>
                            <dt>Building footprint</dt>
                            <dd>{formatArea(parseFinite(state.footprint) ?? 0, state.unit)}</dd>
                          </div>
                          <div>
                            <dt>{shapeConfig.name} shape factor</dt>
                            <dd>× {geometry.planFactor.toFixed(2)}</dd>
                          </div>
                          <div>
                            <dt>
                              {state.roofShape === 'flat'
                                ? 'Low-slope factor'
                                : `Pitch factor (${pitches[state.pitchId].label}, ${geometry.pitchDegrees}°)`}
                            </dt>
                            <dd>× {geometry.slopeFactor.toFixed(3)}</dd>
                          </div>
                          <div>
                            <dt>
                              {state.propertyType === 'residential'
                                ? 'Eaves / overhang allowance'
                                : 'Perimeter overhang allowance'}
                            </dt>
                            <dd>× {geometry.overhangFactor.toFixed(2)}</dd>
                          </div>
                          <div className={styles.calcTotal}>
                            <dt>Estimated roof area</dt>
                            <dd>{formatArea(geometry.roofArea, state.unit)}</dd>
                          </div>
                        </dl>
                        <p className={styles.calcNote}>
                          <Icon name="info" size={15} />
                          <span>
                            Footprint is <strong>not</strong> roof surface area. The sloped surface
                            is estimated with the factors above.
                          </span>
                        </p>
                      </>
                    ) : state.areaMethod === 'manual' && manualDisplayArea !== null ? (
                      <>
                        <p className={styles.calcValue}>
                          {formatArea(manualDisplayArea, state.unit)}
                        </p>
                        <p className={styles.calcSub}>
                          Entered roof surface · ≈{' '}
                          {formatArea(convertArea(manualDisplayArea, state.unit, otherUnit), otherUnit)}
                        </p>
                        <dl className={styles.calcBreakdown}>
                          <div>
                            <dt>Method</dt>
                            <dd>Manual entry</dd>
                          </div>
                          <div>
                            <dt>Shape / pitch effect</dt>
                            <dd>None — figure used as entered</dd>
                          </div>
                          <div className={styles.calcTotal}>
                            <dt>Roof surface area</dt>
                            <dd>{formatArea(manualDisplayArea, state.unit)}</dd>
                          </div>
                        </dl>
                        <p className={styles.calcNote}>
                          <Icon name="info" size={15} />
                          <span>
                            Only enter the roof surface area here — not the building footprint.
                          </span>
                        </p>
                      </>
                    ) : (
                      <div className={styles.calcEmpty}>
                        <span className={styles.calcEmptyIcon} aria-hidden="true">
                          <Icon name="estimate" size={22} />
                        </span>
                        <p className={styles.calcEmptyTitle}>
                          {state.areaMethod === 'calculated'
                            ? 'Enter a footprint to see the calculation.'
                            : 'Enter a roof area to see the conversion.'}
                        </p>
                        <p className={styles.calcEmptyText}>
                          {state.areaMethod === 'calculated'
                            ? 'The live calculation shows each factor separately so you can check the working.'
                            : 'Your figure is converted between square feet and square metres automatically.'}
                        </p>
                      </div>
                    )}
                  </div>

                  {shapeDependentNote ? (
                    <div className={styles.asideNote}>
                      <Icon name="info" size={18} />
                      <p>{shapeDependentNote}</p>
                    </div>
                  ) : null}

                  <div className={styles.asideNote}>
                    <Icon name="info" size={18} />
                    <p>
                      This is a surface-area approximation for planning. Complex roof forms,
                      dormers, valleys and obstructions can change the real area.
                    </p>
                  </div>
                </aside>
              </div>
            ) : null}

            {/* ------------------------------------------------------------------ */}
            {/* Step 3 — Roof condition                                            */}
            {/* ------------------------------------------------------------------ */}
            {step === 2 ? (
              <div className={styles.stepLayoutWide}>
                <div className={styles.stepMain}>
                  <h2 id="ri-step-title" tabIndex={-1} className={styles.stepTitle}>
                    What is the roof’s condition<span className="accent">?</span>
                  </h2>
                  <p className={styles.stepLede}>
                    These answers tune the condition allowance in the estimate. They are your own
                    observations — not a professional roof inspection or diagnosis.
                  </p>

                  <div className={styles.formSection}>
                    <div className={styles.formRow}>
                      <div className={styles.fieldGrow}>
                        <label htmlFor="ri-roof-age" className={styles.label}>
                          Approximate roof age (years) <span className={styles.required}>*</span>
                        </label>
                        <input
                          id="ri-roof-age"
                          type="number"
                          min="0"
                          max="100"
                          step="1"
                          inputMode="numeric"
                          className={`${styles.input} ${styles.inputNarrow} ${errors.roofAge ? styles.inputError : ''}`}
                          value={state.roofAge}
                          placeholder="e.g. 12"
                          aria-required="true"
                          aria-invalid={Boolean(errors.roofAge)}
                          aria-describedby={errors.roofAge ? 'ri-roof-age-error ri-roof-age-hint' : 'ri-roof-age-hint'}
                          onChange={(event) => {
                            update('roofAge', event.target.value);
                            clearError('roofAge');
                          }}
                        />
                        <p id="ri-roof-age-hint" className={styles.hint}>
                          A rough figure is fine. Age bands used for context: {ageBands.map((band) => band.label).join(', ')}. For a new build, enter 0.
                        </p>
                        {errors.roofAge ? (
                          <p id="ri-roof-age-error" className={styles.error}>
                            <Icon name="alert" size={14} />
                            {errors.roofAge}
                          </p>
                        ) : null}
                      </div>

                      <div className={styles.fieldGrow}>
                        <label htmlFor="ri-existing-material" className={styles.label}>
                          Existing roof material <span className={styles.required}>*</span>
                        </label>
                        <select
                          id="ri-existing-material"
                          className={`${styles.select} ${errors.existingMaterial ? styles.inputError : ''}`}
                          value={state.existingMaterial}
                          aria-required="true"
                          aria-invalid={Boolean(errors.existingMaterial)}
                          aria-describedby={errors.existingMaterial ? 'ri-existing-error' : undefined}
                          onChange={(event) => {
                            update('existingMaterial', event.target.value as ExistingMaterial | '');
                            clearError('existingMaterial');
                          }}
                        >
                          <option value="">Select existing material…</option>
                          {existingMaterialOptions.map((option) => (
                            <option key={option.id} value={option.id}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        {errors.existingMaterial ? (
                          <p id="ri-existing-error" className={styles.error}>
                            <Icon name="alert" size={14} />
                            {errors.existingMaterial}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <fieldset className={styles.fieldset}>
                      <legend className={styles.label}>
                        Visible issues or concerns <span className={styles.optional}>select any that apply</span>
                      </legend>
                      <div className={styles.issueGrid}>
                        {issueOptions.map((issue) => {
                          const checked = state.issues.includes(issue.id);
                          return (
                            <label
                              key={issue.id}
                              className={`${styles.checkCard} ${checked ? styles.checkCardActive : ''}`}
                            >
                              <input
                                type="checkbox"
                                className={styles.srOnly}
                                checked={checked}
                                onChange={() => toggleIssue(issue.id)}
                              />
                              <OptionCheck checked={checked} />
                              <span className={styles.checkBody}>
                                <span className={styles.checkTitle}>{issue.label}</span>
                                <span className={styles.checkDesc}>{issue.description}</span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      <p className={styles.hint}>
                        Each selected issue adds a 2.5% condition allowance to material and labor
                        in repair or replacement estimates, capped at 15% overall. Nothing selected
                        means no issue allowance.
                      </p>
                    </fieldset>

                    <div className={styles.photoSection}>
                      <div className={styles.photoHeader}>
                        <div>
                          <p className={styles.label}>
                            Roof photos <span className={styles.optional}>optional · {state.photos.length} of {MAX_PHOTOS}</span>
                          </p>
                          <p className={styles.hint}>
                            JPG, PNG or WebP · up to 8 MB each · maximum {MAX_PHOTOS} photos. Files stay in this browser tab, are never uploaded, and are not analysed.
                          </p>
                        </div>
                      </div>

                      <div
                        className={`${styles.dropzone} ${state.photos.length >= MAX_PHOTOS ? styles.dropzoneFull : ''}`}
                        onDragOver={(event) => event.preventDefault()}
                        onDrop={handlePhotoDrop}
                      >
                        <input
                          id="ri-photos"
                          type="file"
                          className={styles.fileInput}
                          accept="image/jpeg,image/png,image/webp"
                          multiple
                          disabled={state.photos.length >= MAX_PHOTOS}
                          aria-describedby="ri-photo-help"
                          onChange={handlePhotoInput}
                        />
                        <span className={styles.dropzoneIcon} aria-hidden="true">
                          <Icon name="upload" size={22} />
                        </span>
                        <span className={styles.dropzoneTitle}>
                          {state.photos.length >= MAX_PHOTOS
                            ? 'Photo limit reached — remove one to add another'
                            : 'Add roof photos, or drag and drop them here'}
                        </span>
                        <span id="ri-photo-help" className={styles.dropzoneText}>
                          Optional. For your own reference only — no upload, no automated damage
                          detection and no diagnosis.
                        </span>
                      </div>

                      {photoError ? (
                        <p className={styles.photoError} role="alert">
                          <Icon name="alert" size={15} />
                          <span>{photoError}</span>
                        </p>
                      ) : null}

                      {state.photos.length > 0 ? (
                        <ul className={styles.photoGrid} aria-label="Added roof photos">
                          {state.photos.map((photo) => (
                            <li key={photo.id} className={styles.photoCard}>
                              <div className={styles.photoThumb}>
                                <img src={photo.url} alt={`Local preview of ${photo.name}`} />
                              </div>
                              <div className={styles.photoMeta}>
                                <p className={styles.photoName} title={photo.name}>
                                  {photo.name}
                                </p>
                                <p className={styles.photoSize}>
                                  {formatBytes(photo.size)} · local preview
                                </p>
                              </div>
                              <button
                                type="button"
                                className={styles.photoRemove}
                                aria-label={`Remove ${photo.name}`}
                                onClick={() => removePhoto(photo.id)}
                              >
                                <Icon name="trash" size={16} />
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  </div>
                </div>

                <aside className={styles.sidePanel} aria-label="About condition answers and photos">
                  <div className={styles.asideCard}>
                    <p className={styles.asideLabel}>How condition affects cost</p>
                    <ul className={styles.conditionList}>
                      <li>
                        <span className={styles.conditionMark} aria-hidden="true" />
                        <div>
                          <p className={styles.miniTitle}>Reported issues</p>
                          <p className={styles.miniText}>
                            Each selected issue adds 2.5% of material + labor to repair and
                            replacement estimates, up to a 15% cap.
                          </p>
                        </div>
                      </li>
                      <li>
                        <span className={styles.conditionMark} aria-hidden="true" />
                        <div>
                          <p className={styles.miniTitle}>Roof age over 20 years</p>
                          <p className={styles.miniText}>
                            Adds 3% to the condition allowance for repairs, replacements and
                            reinstalls of older roofs.
                          </p>
                        </div>
                      </li>
                      <li>
                        <span className={styles.conditionMark} aria-hidden="true" />
                        <div>
                          <p className={styles.miniTitle}>New installation</p>
                          <p className={styles.miniText}>
                            Condition allowances do not apply to new-build roofs, whatever the
                            age or issue answers show.
                          </p>
                        </div>
                      </li>
                    </ul>
                  </div>

                  <div className={styles.asideNote}>
                    <Icon name="info" size={18} />
                    <div>
                      <p>
                        <strong>Not a diagnosis.</strong> Photos are for your reference only.
                        Nothing is uploaded, sent to an AI service or checked automatically, and
                        no result here replaces an on-site assessment.
                      </p>
                    </div>
                  </div>
                </aside>
              </div>
            ) : null}

            {/* ------------------------------------------------------------------ */}
            {/* Step 4 — 3D Roof Studio                                            */}
            {/* ------------------------------------------------------------------ */}
            {step === 3 ? (
              <div>
                <h2 id="ri-step-title" tabIndex={-1} className={styles.stepTitle}>
                  Explore materials in 3D<span className="accent">.</span>
                </h2>
                <p className={`${styles.stepLede} ${styles.stepLedeWide}`}>
                  {state.propertyType === 'residential'
                    ? `A prebuilt ${state.roofShape === 'hip' ? 'hip-roof house' : state.roofShape === 'complex' ? 'gable house massing' : 'gable-roof house'} with rooftop details. Switch between asphalt shingles, metal, tile and slate, change the colour, and compare realistic and architectural views.`
                    : 'A prebuilt commercial low-slope building with rooftop plant. Switch between flat membrane and low-slope metal roofing, change the colour, and compare realistic and architectural views.'}
                </p>

                <Suspense
                  fallback={
                    <div className={styles.studioLoading} role="status" aria-live="polite">
                      <span className={styles.loadingSpinner} aria-hidden="true" />
                      <span>Loading the 3D studio…</span>
                      <span className={styles.studioLoadingNote}>
                        The 3D engine is only downloaded when you reach this step.
                      </span>
                    </div>
                  }
                >
                  <RoofStudio
                    propertyType={state.propertyType}
                    roofShape={state.roofShape}
                    materialId={state.materialId}
                    colorId={state.colorId}
                    viewMode={state.viewMode}
                    onMaterialChange={handleMaterialChange}
                    onColorChange={(colorId) => update('colorId', colorId)}
                    onViewModeChange={(mode) => update('viewMode', mode)}
                  />
                </Suspense>
              </div>
            ) : null}

            {/* ------------------------------------------------------------------ */}
            {/* Step 5 — Project configuration                                     */}
            {/* ------------------------------------------------------------------ */}
            {step === 4 ? (
              <div className={styles.stepLayoutWide}>
                <div className={styles.stepMain}>
                  <h2 id="ri-step-title" tabIndex={-1} className={styles.stepTitle}>
                    Shape the project scope<span className="accent">.</span>
                  </h2>
                  <p className={styles.stepLede}>
                    Choose the type of work and what it should include. Only options relevant to
                    your property type and project type are shown.
                  </p>

                  <div className={styles.formSection}>
                    <fieldset className={styles.fieldset}>
                      <legend className={styles.label}>Type of project</legend>
                      <div className={styles.projectTypeGrid}>
                        {projectTypes.map((project) => {
                          const active = state.projectType === project.id;
                          const icon: IconName =
                            project.id === 'repair' ? 'reset' : project.id === 'replacement' ? 'roof' : 'home';
                          return (
                            <label
                              key={project.id}
                              className={`${styles.projectTypeCard} ${active ? styles.projectTypeCardActive : ''}`}
                            >
                              <input
                                type="radio"
                                name="ri-project-type"
                                className={styles.srOnly}
                                checked={active}
                                onChange={() => changeProjectType(project.id)}
                              />
                              <span className={styles.projectTypeTop}>
                                <span className={styles.projectTypeIcon} aria-hidden="true">
                                  <Icon name={icon} size={20} />
                                </span>
                                <span className={styles.projectTypeRadio} aria-hidden="true">
                                  {active ? <span /> : null}
                                </span>
                              </span>
                              <span className={styles.projectTypeName}>{project.name}</span>
                              <span className={styles.projectTypeDesc}>{project.description}</span>
                            </label>
                          );
                        })}
                      </div>
                      <p className={styles.scopeNote}>
                        <Icon name="info" size={15} />
                        <span>
                          {projectTypes.find((project) => project.id === state.projectType)?.scopeNote}
                        </span>
                      </p>
                    </fieldset>

                    <fieldset className={`${styles.fieldset} ${styles.fieldsetSpaced}`}>
                      <legend className={styles.label}>
                        {state.projectType === 'repair' ? 'Include in the repair' : 'Included scope options'}
                      </legend>
                      <div className={styles.optionList}>
                        {projectTypeOptions.map((option) => {
                          const checked = Boolean(state.options[option.id]);
                          return (
                            <label
                              key={option.id}
                              className={`${styles.optionCard} ${checked ? styles.optionCardActive : ''}`}
                            >
                              <input
                                type="checkbox"
                                className={styles.srOnly}
                                checked={checked}
                                onChange={() => toggleOption(option.id)}
                              />
                              <OptionCheck checked={checked} />
                              <span className={styles.checkBody}>
                                <span className={styles.checkTitle}>{option.label}</span>
                                <span className={styles.checkDesc}>{option.description}</span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    {allowedAdditional.length > 0 ? (
                      <fieldset className={`${styles.fieldset} ${styles.fieldsetSpaced}`}>
                        <legend className={styles.label}>
                          Additional work <span className={styles.optional}>optional</span>
                        </legend>
                        <div className={styles.optionList}>
                          {allowedAdditional.map((item) => {
                            const checked = state.additionalWork.includes(item.id);
                            return (
                              <label
                                key={item.id}
                                className={`${styles.optionCard} ${checked ? styles.optionCardActive : ''}`}
                              >
                                <input
                                  type="checkbox"
                                  className={styles.srOnly}
                                  checked={checked}
                                  onChange={() => toggleAdditional(item.id)}
                                />
                                <OptionCheck checked={checked} />
                                <span className={styles.checkBody}>
                                  <span className={styles.checkTitle}>
                                    {item.label}
                                    <span className={styles.addonPrice}>
                                      {formatMoney(item.priceUsd, 'usa')} base
                                    </span>
                                  </span>
                                  <span className={styles.checkDesc}>{item.description}</span>
                                </span>
                              </label>
                            );
                          })}
                        </div>
                        <p className={styles.hint}>
                          Add-on allowances are fixed illustrative USD amounts, adjusted for the
                          selected country’s regional material index and currency.
                        </p>
                      </fieldset>
                    ) : null}
                  </div>
                </div>

                <aside className={styles.sidePanel} aria-label="Project summary">
                  <div className={`${styles.asideCard} ${styles.summaryCard}`}>
                    <p className={styles.asideLabel}>Your project so far</p>
                    <dl className={styles.summaryList}>
                      <div>
                        <dt>Property</dt>
                        <dd>
                          {state.propertyType === 'residential' ? 'Residential' : 'Commercial'} ·{' '}
                          {countryConfig.name}
                        </dd>
                      </div>
                      <div>
                        <dt>{countryConfig.postalLabel}</dt>
                        <dd>{normalizePostalCode(state.country, state.postalCode) || '—'}</dd>
                      </div>
                      <div>
                        <dt>Roof form</dt>
                        <dd>
                          {getShapeLabel(state)} · {state.stories}{' '}
                          {state.stories === 1 ? 'storey' : 'storeys'}
                        </dd>
                      </div>
                      <div>
                        <dt>Roof area</dt>
                        <dd>
                          {displayArea !== null
                            ? formatArea(displayArea, state.unit)
                            : '—'}{' '}
                          <span className={styles.summaryTag}>
                            {state.areaMethod === 'calculated' ? 'estimated from footprint' : 'entered manually'}
                          </span>
                        </dd>
                      </div>
                      <div>
                        <dt>Existing roof</dt>
                        <dd>
                          {state.roofAge ? `${state.roofAge} ${state.roofAge === '1' ? 'year' : 'years'}` : '—'} ·{' '}
                          {existingMaterialLabel}
                        </dd>
                      </div>
                      <div>
                        <dt>Reported issues</dt>
                        <dd>
                          {state.issues.length === 0
                            ? 'None reported'
                            : `${state.issues.length} selected`}
                        </dd>
                      </div>
                      <div>
                        <dt>Material</dt>
                        <dd>
                          {selectedMaterial.name} · {color.name}
                        </dd>
                      </div>
                      <div>
                        <dt>Project type</dt>
                        <dd>
                          {projectTypes.find((project) => project.id === state.projectType)?.name}
                        </dd>
                      </div>
                    </dl>
                    <p className={styles.summaryNote}>
                      Need to change the material or colour? Go back to the 3D studio. Earlier
                      answers stay saved while you move between steps.
                    </p>
                  </div>
                </aside>
              </div>
            ) : null}

            {/* ------------------------------------------------------------------ */}
            {/* Step 6 — Estimate                                                  */}
            {/* ------------------------------------------------------------------ */}
            {step === 5 && estimate ? (
              <div>
                <h2 id="ri-step-title" tabIndex={-1} className={styles.stepTitle}>
                  Your illustrative estimate<span className="accent">.</span>
                </h2>
                <p className={`${styles.stepLede} ${styles.stepLedeWide}`}>
                  Built from the answers you entered and fixed pricing rules for{' '}
                  {countryConfig.name}. Every line is shown so you can see exactly where the
                  figure comes from.
                </p>

                <div className={styles.estimateTop}>
                  <div className={styles.estimateRange}>
                    <p className={styles.estimateLabel}>Illustrative planning range</p>
                    <p className={styles.estimateValue}>
                      {formatMoney(estimate.low, state.country, { code: false })}
                      <span className={styles.estimateDash}>–</span>
                      {formatMoney(estimate.high, state.country)}
                    </p>
                    <p className={styles.estimateCentral}>
                      Central planning figure{' '}
                      <strong>{formatMoney(estimate.central, state.country)}</strong> · planning
                      range is −10% / +12%, rounded to the nearest 10&nbsp;{estimate.currency}
                    </p>
                    <ul className={styles.estimateChips} aria-label="Estimate context">
                      <li>{state.propertyType === 'residential' ? 'Residential' : 'Commercial'}</li>
                      <li>{projectTypes.find((project) => project.id === state.projectType)?.name}</li>
                      <li>{selectedMaterial.name}</li>
                      <li>
                        {formatArea(fromSqm(estimate.areaSqm, state.unit), state.unit)} roof
                      </li>
                    </ul>
                  </div>

                  <div className={styles.disclaimerBox} role="note">
                    <span className={styles.disclaimerIcon} aria-hidden="true">
                      <Icon name="alert" size={20} />
                    </span>
                    <div>
                      <p className={styles.disclaimerTitle}>Illustrative only — not a contractor quote.</p>
                      <p className={styles.disclaimerText}>{RI_DISCLAIMER}</p>
                    </div>
                  </div>
                </div>

                <div className={styles.formulaPanel}>
                  <p className={styles.asideLabel}>Estimate formula</p>
                  <code className={styles.formulaText}>{estimate.formula}</code>
                  <p className={styles.formulaNote}>
                    Each term is priced in USD per square metre of roof surface, then adjusted for
                    shape, pitch, access, region and currency. Terms that do not apply to your
                    scope contribute 0.
                  </p>
                </div>

                <div className={styles.estimateGrid}>
                  <div className={styles.breakdownCard}>
                    <div className={styles.breakdownHead}>
                      <h3 className={styles.blockTitle}>Cost breakdown</h3>
                      <span className={styles.currencyBadge}>
                        {countryConfig.currency} · {formatArea(fromSqm(estimate.billedAreaSqm, state.unit), state.unit)}{' '}
                        {state.projectType === 'repair' ? 'repair area' : 'roof area'}
                      </span>
                    </div>

                    <div className={styles.breakdownTable} role="table" aria-label="Estimate cost breakdown">
                      <div className={styles.breakdownRowHead} role="row">
                        <span role="columnheader">Line item</span>
                        <span role="columnheader">Basis</span>
                        <span role="columnheader" className={styles.amountHead}>
                          Amount ({estimate.currency})
                        </span>
                      </div>
                      {FORMULA_ROWS.map((row) => {
                        const line = estimate.lines.find((item) => item.id === row.key);
                        return (
                          <div
                            key={row.key}
                            className={`${styles.breakdownRow} ${line ? '' : styles.breakdownRowMuted}`}
                            role="row"
                          >
                            <span className={styles.lineLabel} role="cell">
                              {line?.label ?? row.base}
                            </span>
                            <span className={styles.lineBasis} role="cell">
                              {line?.basis ?? 'Not included in this scope'}
                            </span>
                            <span className={styles.lineAmount} role="cell">
                              {line ? formatMoney(line.local, state.country) : '—'}
                            </span>
                          </div>
                        );
                      })}
                      <div className={`${styles.breakdownRow} ${styles.breakdownTotal}`} role="row">
                        <span className={styles.lineLabel} role="cell">
                          Calculated total
                        </span>
                        <span className={styles.lineBasis} role="cell">
                          Sum of the applicable lines above, before range rounding
                        </span>
                        <span className={styles.lineAmount} role="cell">
                          {formatMoney(estimate.totalLocal, state.country)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className={styles.estimateSide}>
                    <div className={styles.assumptionCard}>
                      <h3 className={styles.blockTitle}>Pricing assumptions</h3>
                      <ul className={styles.assumptionList}>
                        <li>
                          <span>Base currency</span>
                          <strong>
                            {estimate.currency === 'USD'
                              ? 'USD (no conversion)'
                              : `1 USD = ${estimate.fx} ${estimate.currency}`}
                          </strong>
                        </li>
                        <li>
                          <span>Regional indices ({countryConfig.shortName})</span>
                          <strong>
                            Materials × {estimate.regionMaterial} · Labor × {estimate.regionLabor}
                          </strong>
                        </li>
                        <li>
                          <span>Pitch / access factors</span>
                          <strong>
                            × {estimate.pitchFactor.toFixed(2)} pitch · × {estimate.storiesFactor.toFixed(2)} access
                          </strong>
                        </li>
                        <li>
                          <span>Condition allowance</span>
                          <strong>{(estimate.conditionRate * 100).toFixed(1)}% of material + labor</strong>
                        </li>
                        <li>
                          <span>Repair labor premium</span>
                          <strong>× {estimate.repairLaborPremium.toFixed(2)}</strong>
                        </li>
                      </ul>
                    </div>

                    <div className={styles.assumptionCard}>
                      <h3 className={styles.blockTitle}>How this figure is built</h3>
                      <ol className={styles.methodList}>
                        {estimate.assumptions.map((assumption) => (
                          <li key={assumption}>{assumption}</li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </div>

                <div className={styles.estimateActions}>
                  <div className={styles.estimateActionRow}>
                    <Button variant="primary" size="lg" icon="arrowRight" onClick={handleSendToContact}>
                      Attach summary &amp; open contact form
                    </Button>
                    <Button variant="dark" size="lg" icon="copy" onClick={handleCopySummary}>
                      Copy summary
                    </Button>
                    <Button variant="outlineDark" size="lg" icon="check" onClick={handleSaveSummary}>
                      Save in this tab
                    </Button>
                  </div>
                  <p className={styles.actionNote}>
                    No data leaves your browser. Saving stores the summary in this tab’s session
                    storage so the contact form can include it.
                  </p>
                  {savedNotice ? (
                    <p className={styles.notice} role="status">
                      <Icon name="check" size={15} />
                      <span>{savedNotice}</span>
                    </p>
                  ) : null}
                  {copyNotice ? (
                    <p className={styles.notice} role="status">
                      <Icon name="copy" size={15} />
                      <span>{copyNotice}</span>
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}

            {step === 5 && !estimate ? (
              <div className={styles.estimateMissing} role="alert">
                <h2 id="ri-step-title" tabIndex={-1} className={styles.stepTitle}>
                  We need a valid roof area first<span className="accent">.</span>
                </h2>
                <p className={styles.stepLede}>
                  The estimate could not be calculated from the current answers. Return to the
                  property step and check the postal code, footprint or roof area.
                </p>
                <Button variant="dark" size="md" icon="chevronLeft" iconPosition="start" onClick={() => setStep(1)}>
                  Back to property details
                </Button>
              </div>
            ) : null}

            {/* Footer navigation */}
            {step < 5 ? (
              <div className={styles.navBar}>
                <div className={styles.navLeft}>
                  {step > 0 ? (
                    <Button
                      variant="outlineDark"
                      size="md"
                      icon="chevronLeft"
                      iconPosition="start"
                      onClick={goBack}
                    >
                      Back
                    </Button>
                  ) : null}
                </div>
                <div className={styles.navRight}>
                  <span className={styles.navHint}>
                    {step === 0
                      ? `${STEPS.length} short steps · about 2–3 minutes`
                      : `Step ${step + 1} of ${STEPS.length}`}
                  </span>
                  <Button
                    variant="primary"
                    size="lg"
                    icon={step === 4 ? 'estimate' : 'arrowRight'}
                    onClick={goNext}
                  >
                    {nextLabel}
                  </Button>
                </div>
              </div>
            ) : (
              <div className={styles.navBar}>
                <div className={styles.navLeft}>
                  <Button
                    variant="outlineDark"
                    size="md"
                    icon="chevronLeft"
                    iconPosition="start"
                    onClick={goBack}
                  >
                    Back to project
                  </Button>
                </div>
                <div className={styles.navRight}>
                  <span className={styles.navHint}>Want to explore other choices?</span>
                  <Button variant="outlineDark" size="md" icon="reset" onClick={startOver}>
                    Start over
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        <p className={styles.workspaceFoot}>
          <Icon name="info" size={15} />
          <span>
            {RI_DISCLAIMER} Roof Intelligence runs entirely in your browser using fixed rules —
            there are no AI models, chatbots, photo-analysis services or pricing APIs behind it.
          </span>
        </p>
      </div>
    </section>
  );
}
