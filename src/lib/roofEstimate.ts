import {
  countries,
  getAdditionalWork,
  getOptionDefinitions,
  getStoriesFactor,
  materials,
  pitches,
  projectTypes,
  roofShapes,
  units,
  type AreaMethod,
  type CountryCode,
  type CountryConfig,
  type ExistingMaterial,
  type IssueId,
  type MaterialId,
  type OptionId,
  type PitchId,
  type ProjectType,
  type PropertyType,
  type RoofShape,
  type Unit,
} from '../data/roofIntelligence';

export const SQFT_PER_SQM = 10.7639104167;
export const REPAIR_AREA_FACTOR = 0.15;
export const REPAIR_MIN_AREA_SQM = 6;
export const REPAIR_MAX_AREA_SQM = 40;
export const REPAIR_LABOR_PREMIUM = 1.35;
export const CONDITION_RATE_PER_ISSUE = 0.025;
export const CONDITION_AGE_LOADING = 0.03;
export const CONDITION_CAP = 0.15;
export const RANGE_LOW_FACTOR = 0.9;
export const RANGE_HIGH_FACTOR = 1.12;

export function toSqm(value: number, unit: Unit): number {
  return unit === 'metric' ? value : value / SQFT_PER_SQM;
}

export function fromSqm(value: number, unit: Unit): number {
  return unit === 'metric' ? value : value * SQFT_PER_SQM;
}

export function convertArea(value: number, from: Unit, to: Unit): number {
  if (from === to) return value;
  return from === 'metric' ? value * SQFT_PER_SQM : value / SQFT_PER_SQM;
}

export function getOverhangFactor(propertyType: PropertyType): number {
  return propertyType === 'residential' ? 1.08 : 1.03;
}

export function getSlopeFactor(shape: RoofShape, pitchId: PitchId): number {
  if (shape === 'flat' || pitchId === 'flat') return 1;
  const rise = pitches[pitchId].rise;
  return 1 / Math.cos(Math.atan(rise / 12));
}

export function getPitchLaborFactor(shape: RoofShape, pitchId: PitchId): number {
  if (shape === 'flat' || pitchId === 'flat') return 1;
  return pitches[pitchId].laborFactor;
}

export interface GeometryInput {
  propertyType: PropertyType;
  footprint: number;
  unit: Unit;
  shape: RoofShape;
  pitchId: PitchId;
}

export interface GeometryResult {
  footprintSqm: number;
  footprintArea: number;
  roofSqm: number;
  roofArea: number;
  roofAreaAlt: number;
  planFactor: number;
  slopeFactor: number;
  overhangFactor: number;
  pitchRise: number;
  pitchDegrees: number;
}

/**
 * Approximates roof surface area from the building footprint.
 * Footprint is NEVER treated as roof surface: shape, slope and overhang factors
 * are applied explicitly and returned so the UI can show its working.
 */
export function computeRoofGeometry(input: GeometryInput): GeometryResult | null {
  if (!Number.isFinite(input.footprint) || input.footprint <= 0) return null;
  const { propertyType, footprint, unit, shape, pitchId } = input;
  const footprintSqm = toSqm(footprint, unit);
  const shapeConfig = roofShapes[shape];
  const planFactor = shapeConfig.planFactor;
  const slopeFactor = getSlopeFactor(shape, pitchId);
  const overhangFactor = getOverhangFactor(propertyType);
  const roofSqm = footprintSqm * planFactor * slopeFactor * overhangFactor;
  const altUnit: Unit = unit === 'metric' ? 'imperial' : 'metric';
  const pitch = pitches[pitchId];
  return {
    footprintSqm,
    footprintArea: footprint,
    roofSqm,
    roofArea: fromSqm(roofSqm, unit),
    roofAreaAlt: fromSqm(roofSqm, altUnit),
    planFactor,
    slopeFactor,
    overhangFactor,
    pitchRise: shape === 'flat' ? 0 : pitch.rise,
    pitchDegrees: shape === 'flat' ? 2 : pitch.degrees,
  };
}

export function validatePostalCode(country: CountryCode, value: string): boolean {
  return countries[country].postalPattern.test(value.trim());
}

export function normalizePostalCode(country: CountryCode, value: string): string {
  const trimmed = value.trim();
  return country === 'canada' ? trimmed.toUpperCase() : trimmed;
}

export interface EstimateInput {
  propertyType: PropertyType;
  country: CountryCode;
  roofAreaSqm: number;
  areaMethod: AreaMethod;
  footprintSqm: number | null;
  roofShape: RoofShape;
  pitchId: PitchId;
  stories: number;
  projectType: ProjectType;
  materialId: MaterialId;
  options: Record<OptionId, boolean>;
  additionalWork: string[];
  roofAge: number;
  issues: IssueId[];
  existingMaterial: ExistingMaterial;
  unit?: Unit;
}

export interface EstimateLine {
  id: string;
  label: string;
  basis: string;
  usd: number;
  local: number;
}

export interface EstimateResult {
  country: CountryConfig;
  currency: string;
  fx: number;
  regionMaterial: number;
  regionLabor: number;
  areaSqm: number;
  areaSqft: number;
  billedAreaSqm: number;
  materialId: MaterialId;
  materialName: string;
  pitchFactor: number;
  storiesFactor: number;
  conditionRate: number;
  repairLaborPremium: number;
  lines: EstimateLine[];
  totalUsd: number;
  totalLocal: number;
  central: number;
  low: number;
  high: number;
  formula: string;
  assumptions: string[];
}

export const ESTIMATE_FORMULA_TERMS = [
  'Material Cost',
  'Labor Cost',
  'Removal & Disposal',
  'Underlayment',
  'Flashing',
  'Ventilation',
  'Gutters',
  'Additional Work',
  'Condition Allowance',
  'Mobilization',
] as const;

export const ESTIMATE_FORMULA = `Estimated Cost = ${ESTIMATE_FORMULA_TERMS.map((term) => `(${term})`).join(' + ')}`;

export function roundTo10(value: number): number {
  return Math.round(value / 10) * 10;
}

function usd(value: number): string {
  return `$${Math.round(value)} USD`;
}

function fixedRate(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

export function calculateEstimate(input: EstimateInput): EstimateResult {
  const country = countries[input.country];
  const material = materials[input.materialId];
  const projectType = projectTypes.find((item) => item.id === input.projectType);

  if (!material) throw new Error('Unknown roofing material.');
  if (!projectType) throw new Error('Unknown project type.');
  if (!material.allowedFor.includes(input.propertyType)) {
    throw new Error(`${material.name} is not available for ${input.propertyType} roofs.`);
  }
  if (!Number.isFinite(input.roofAreaSqm) || input.roofAreaSqm <= 0) {
    throw new Error('Roof area must be greater than zero.');
  }

  const isRepair = input.projectType === 'repair';
  const areaSqm = input.roofAreaSqm;
  const areaSqft = fromSqm(areaSqm, 'imperial');
  const billedAreaSqm = isRepair
    ? Math.min(REPAIR_MAX_AREA_SQM, Math.max(REPAIR_MIN_AREA_SQM, areaSqm * REPAIR_AREA_FACTOR))
    : areaSqm;

  const shape = input.roofShape;
  const pitchFactor = getPitchLaborFactor(shape, input.pitchId);
  const storiesFactor = getStoriesFactor(input.stories);
  const laborPremium = isRepair ? REPAIR_LABOR_PREMIUM : 1;

  const optionDefs = getOptionDefinitions(input.propertyType, input.projectType);
  const activeOptionIds = new Set(optionDefs.map((option) => option.id));
  const optionEnabled = (id: OptionId) => activeOptionIds.has(id) && Boolean(input.options[id]);

  const allowedAdditional = getAdditionalWork(input.propertyType, input.projectType);
  const selectedAdditional = allowedAdditional.filter((item) =>
    input.additionalWork.includes(item.id),
  );

  const lines: EstimateLine[] = [];
  const pushLine = (id: string, label: string, basis: string, amountUsd: number) => {
    if (amountUsd <= 0) return;
    lines.push({
      id,
      label,
      basis,
      usd: amountUsd,
      local: amountUsd * country.fxToLocal,
    });
  };

  // 1. Material Cost
  const materialCost = billedAreaSqm * material.materialRate * country.regionMaterial;
  pushLine(
    'material',
    'Material Cost',
    `${fixedRate(billedAreaSqm)} m² ${isRepair ? 'repair area' : 'roof area'} × ${usd(material.materialRate)}/m² × ${country.regionMaterial} regional material index`,
    materialCost,
  );

  // 2. Labor Cost
  const laborCost =
    billedAreaSqm *
    material.laborRate *
    laborPremium *
    pitchFactor *
    storiesFactor *
    country.regionLabor;
  pushLine(
    'labor',
    'Labor Cost',
    `${fixedRate(billedAreaSqm)} m² × ${usd(material.laborRate)}/m²${isRepair ? ' × 1.35 repair premium' : ''} × ${pitchFactor.toFixed(2)} pitch factor × ${storiesFactor.toFixed(2)} access factor × ${country.regionLabor} regional labor index`,
    laborCost,
  );

  // 3. Removal & Disposal (replacement only)
  if (optionEnabled('removal')) {
    const removalRate = shape === 'flat' ? 12 : 14;
    pushLine(
      'removal',
      input.propertyType === 'residential' ? 'Removal & Disposal' : 'Tear-off & Disposal',
      `${fixedRate(areaSqm)} m² × ${usd(removalRate)}/m² × ${country.regionLabor} regional labor index`,
      areaSqm * removalRate * country.regionLabor,
    );
  }

  // 4. Underlayment (replacement / new)
  if (optionEnabled('underlayment')) {
    const underlaymentRate = shape === 'flat' ? 9 : 7;
    pushLine(
      'underlayment',
      input.propertyType === 'residential' ? 'Underlayment' : 'Cover board & underlayment',
      `${fixedRate(areaSqm)} m² × ${usd(underlaymentRate)}/m² × ${country.regionMaterial} regional material index`,
      areaSqm * underlaymentRate * country.regionMaterial,
    );
  }

  // 5. Flashing
  if (optionEnabled('flashing')) {
    const flashingBase = isRepair
      ? input.propertyType === 'residential'
        ? 320
        : 480
      : input.propertyType === 'residential'
        ? 850
        : 1600;
    pushLine(
      'flashing',
      optionDefs.find((option) => option.id === 'flashing')?.label ?? 'Flashing',
      `Fixed allowance of ${usd(flashingBase)} × ${country.regionMaterial} regional material index`,
      flashingBase * country.regionMaterial,
    );
  }

  // 6. Ventilation (residential replacement / new only)
  if (optionEnabled('ventilation')) {
    pushLine(
      'ventilation',
      'Ventilation',
      `${fixedRate(areaSqm)} m² × ${usd(5)}/m² × ${country.regionMaterial} regional material index`,
      areaSqm * 5 * country.regionMaterial,
    );
  }

  // 7. Gutters
  if (optionEnabled('gutters')) {
    const gutterBase = isRepair
      ? input.propertyType === 'residential'
        ? 280
        : 520
      : input.propertyType === 'residential'
        ? 1250
        : 2400;
    pushLine(
      'gutters',
      optionDefs.find((option) => option.id === 'gutters')?.label ?? 'Gutters',
      `Fixed allowance of ${usd(gutterBase)} × ${country.regionMaterial} regional material index`,
      gutterBase * country.regionMaterial,
    );
  }

  // 8. Additional Work
  if (selectedAdditional.length > 0) {
    const additionalUsd =
      selectedAdditional.reduce((sum, item) => sum + item.priceUsd, 0) * country.regionMaterial;
    pushLine(
      'additional',
      'Additional Work',
      `${selectedAdditional.map((item) => `${item.label} (${usd(item.priceUsd)})`).join(', ')} × ${country.regionMaterial} regional material index`,
      additionalUsd,
    );
  }

  // 9. Condition Allowance (replacement / repair only)
  let conditionRate = 0;
  if (input.projectType !== 'new') {
    conditionRate = Math.min(
      CONDITION_CAP,
      input.issues.length * CONDITION_RATE_PER_ISSUE + (input.roofAge > 20 ? CONDITION_AGE_LOADING : 0),
    );
    if (conditionRate > 0) {
      const conditionUsd = (materialCost + laborCost) * conditionRate;
      const issueText =
        input.issues.length > 0
          ? `${input.issues.length} reported condition issue${input.issues.length === 1 ? '' : 's'} × 2.5%`
          : '';
      const ageText = input.roofAge > 20 ? 'roof age over 20 years +3%' : '';
      const parts = [issueText, ageText].filter(Boolean).join(' + ');
      pushLine(
        'condition',
        'Condition Allowance',
        `${parts} = ${(conditionRate * 100).toFixed(1)}% of material + labor (capped at 15%)`,
        conditionUsd,
      );
    }
  }

  // 10. Mobilization (repair only)
  if (isRepair) {
    const mobilizationBase = input.propertyType === 'residential' ? 450 : 650;
    pushLine(
      'mobilization',
      'Mobilization',
      `Repair call-out and site set-up allowance of ${usd(mobilizationBase)} × ${country.regionLabor} regional labor index`,
      mobilizationBase * country.regionLabor,
    );
  }

  const totalUsd = lines.reduce((sum, line) => sum + line.usd, 0);
  const totalLocal = totalUsd * country.fxToLocal;
  const central = roundTo10(totalLocal);
  const low = roundTo10(totalLocal * RANGE_LOW_FACTOR);
  const high = roundTo10(totalLocal * RANGE_HIGH_FACTOR);

  const displayUnit: Unit = input.unit ?? country.defaultUnit;
  const unitLabel = units[displayUnit].areaLabel;
  const areaDisplay = Math.round(fromSqm(areaSqm, displayUnit));
  const shapeConfig = roofShapes[shape];
  const slopeFactor = getSlopeFactor(shape, input.pitchId);
  const pitchDegrees = shape === 'flat' ? 2 : pitches[input.pitchId].degrees;
  const pitchLabel =
    shape === 'flat' ? 'flat / low-slope' : `${pitches[input.pitchId].label} pitch`;

  const assumptions: string[] = [];

  if (input.areaMethod === 'calculated' && input.footprintSqm && input.footprintSqm > 0) {
    const footprintDisplay = Math.round(fromSqm(input.footprintSqm, displayUnit));
    assumptions.push(
      `Roof surface area was estimated from a ${footprintDisplay.toLocaleString('en-US')} ${unitLabel} footprint: footprint × ${shapeConfig.planFactor.toFixed(2)} ${shapeConfig.name.toLowerCase()} shape factor × ${slopeFactor.toFixed(3)} slope factor (1 ÷ cos ${pitchDegrees}°) × ${getOverhangFactor(input.propertyType).toFixed(2)} overhang allowance = ${areaDisplay.toLocaleString('en-US')} ${unitLabel}. The footprint is not treated as roof surface area.`,
    );
  } else {
    assumptions.push(
      `Roof surface area of ${areaDisplay.toLocaleString('en-US')} ${unitLabel} (${Math.round(fromSqm(areaSqm, 'imperial')).toLocaleString('en-US')} sq ft / ${Math.round(fromSqm(areaSqm, 'metric')).toLocaleString('en-US')} m²) was entered manually.`,
    );
  }

  assumptions.push(
    `Labor factors: ${pitchLabel} pitch factor ${pitchFactor.toFixed(2)} and ${input.stories} ${input.stories === 1 ? 'storey' : 'storeys'} access factor ${storiesFactor.toFixed(2)}.`,
  );
  assumptions.push(
    `Base rates are illustrative USD rates per square metre of roof surface: ${material.name} material ${usd(material.materialRate)}/m² and labor ${usd(material.laborRate)}/m². ${country.name} regional indices: materials × ${country.regionMaterial}, labor × ${country.regionLabor}.`,
  );
  assumptions.push(
    `Currency conversion uses a fixed illustrative planning rate: 1 USD = ${country.fxToLocal} ${country.currency}. No live exchange rates or local pricing feeds are used.`,
  );
  assumptions.push(projectType.scopeNote);

  if (isRepair) {
    assumptions.push(
      `Repair scope uses ${fixedRate(billedAreaSqm)} m² (15% of the roof area, minimum 6 m², maximum 40 m²), a 1.35× labor premium and a mobilization allowance. Full-roof removal, underlayment and ventilation are not included in a repair scope.`,
    );
  }

  if (input.projectType === 'new') {
    assumptions.push(
      'Condition allowance does not apply to new installations, and no removal or disposal line is included.',
    );
  } else {
    const conditionParts: string[] = [];
    if (input.issues.length > 0) {
      conditionParts.push(`${input.issues.length} reported condition issue${input.issues.length === 1 ? '' : 's'} at 2.5% each`);
    }
    if (input.roofAge > 20) conditionParts.push('3% age loading for a roof over 20 years');
    assumptions.push(
      conditionParts.length > 0
        ? `Condition allowance: ${conditionParts.join(' + ')} = ${(conditionRate * 100).toFixed(1)}% of material + labor (capped at 15%).`
        : 'Condition allowance: no issues reported and roof age is 20 years or under, so no condition allowance is applied.',
    );
  }

  assumptions.push(
    `Planning range = central estimate −10% / +12%, rounded to the nearest 10 ${country.currency}. Rates are fictional demo values.`,
  );
  assumptions.push(
    'No AI, automated photo analysis, live pricing feed or site inspection is used. Every figure comes from fixed rules and the answers you entered.',
  );

  return {
    country,
    currency: country.currency,
    fx: country.fxToLocal,
    regionMaterial: country.regionMaterial,
    regionLabor: country.regionLabor,
    areaSqm,
    areaSqft,
    billedAreaSqm,
    materialId: material.id,
    materialName: material.name,
    pitchFactor,
    storiesFactor,
    conditionRate,
    repairLaborPremium: laborPremium,
    lines,
    totalUsd,
    totalLocal,
    central,
    low,
    high,
    formula: ESTIMATE_FORMULA,
    assumptions,
  };
}

export function formatMoney(
  value: number,
  country: CountryCode,
  options: { code?: boolean } = {},
): string {
  const config = countries[country];
  const formatted = new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.currency,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(value));
  return options.code === false ? formatted : `${formatted} ${config.currency}`;
}

export function formatArea(value: number, unit: Unit, decimals = 0): string {
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: decimals,
    minimumFractionDigits: 0,
  }).format(value);
  return `${formatted} ${units[unit].areaLabel}`;
}

export function formatNumberInput(value: number, decimals = 2): string {
  const rounded = Math.round(value * 10 ** decimals) / 10 ** decimals;
  return String(rounded);
}

export interface SummaryInput {
  propertyType: PropertyType;
  country: CountryCode;
  postalCode: string;
  unit: Unit;
  roofArea: number;
  areaMethod: AreaMethod;
  roofShape: RoofShape;
  pitchId: PitchId;
  stories: number;
  projectType: ProjectType;
  materialId: MaterialId;
  colorName: string;
  estimate: EstimateResult;
}

/** Plain-text summary stored locally for optional attachment to the contact form. */
export function buildSummaryText(input: SummaryInput): string {
  const { estimate } = input;
  const propertyLabel = input.propertyType === 'residential' ? 'Residential' : 'Commercial';
  const projectLabel =
    projectTypes.find((item) => item.id === input.projectType)?.name ?? input.projectType;
  const pitchLabel =
    input.roofShape === 'flat'
      ? 'Flat / low-slope'
      : `${pitches[input.pitchId].label} (${pitches[input.pitchId].name})`;

  const lines = [
    'Roof Intelligence summary (illustrative estimate — not a quote)',
    `Property: ${propertyLabel} · ${countries[input.country].name} · ${input.postalCode}`,
    `Roof area: ${formatArea(estimate.areaSqm, input.unit === 'metric' ? 'metric' : 'imperial')} (${input.areaMethod === 'calculated' ? 'estimated from footprint' : 'entered manually'})`,
    `Roof form: ${roofShapes[input.roofShape].name} · ${pitchLabel} · ${input.stories} ${input.stories === 1 ? 'storey' : 'storeys'}`,
    `Project: ${projectLabel} · ${materials[input.materialId].name} (${input.colorName})`,
    `Planning range: ${formatMoney(estimate.low, input.country)} – ${formatMoney(estimate.high, input.country)} (central ${formatMoney(estimate.central, input.country)})`,
    '',
    'Breakdown:',
    ...estimate.lines.map(
      (line) => `- ${line.label}: ${formatMoney(line.local, input.country)}`,
    ),
    '',
    'This summary is an illustrative planning estimate generated from fixed rules in the browser. It is not a contractor quote or inspection.',
  ];

  return lines.join('\n');
}
