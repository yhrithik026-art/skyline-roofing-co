import {
  Component,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import {
  getColor,
  getAllowedMaterials,
  materials,
  type MaterialId,
  type PropertyType,
  type RoofShape,
  type ViewMode,
} from '../../data/roofIntelligence';
import { Icon } from '../ui/Icon';
import { StudioCanvas, type StudioHandle } from './StudioCanvas';
import styles from './RoofStudio.module.css';

interface RoofStudioProps {
  propertyType: PropertyType;
  roofShape: RoofShape;
  materialId: MaterialId;
  colorId: string;
  viewMode: ViewMode;
  onMaterialChange: (materialId: MaterialId) => void;
  onColorChange: (colorId: string) => void;
  onViewModeChange: (mode: ViewMode) => void;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((char) => char + char)
          .join('')
      : clean;
  const value = Number.parseInt(full, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function shadeHex(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  const target = amount >= 0 ? 255 : 0;
  const t = Math.abs(amount);
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const toHex = (n: number) => clamp(n).toString(16).padStart(2, '0');
  return `#${toHex(r + (target - r) * t)}${toHex(g + (target - g) * t)}${toHex(b + (target - b) * t)}`;
}

function getModelLabel(propertyType: PropertyType, roofShape: RoofShape): string {
  if (propertyType === 'commercial') return 'Commercial low-slope building';
  if (roofShape === 'hip') return 'Residential hip-roof house';
  return 'Residential gable-roof house';
}

class StudioErrorBoundary extends Component<
  { children: ReactNode; fallback: (retry: () => void) => ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback(() => this.setState({ hasError: false }));
    }
    return this.props.children;
  }
}

interface FallbackProps {
  propertyType: PropertyType;
  roofShape: RoofShape;
  colorHex: string;
  title: string;
  message: string;
  onRetry?: () => void;
}

function StudioFallback({ propertyType, roofShape, colorHex, title, message, onRetry }: FallbackProps) {
  const dark = shadeHex(colorHex, -0.26);
  const light = shadeHex(colorHex, 0.2);
  const deep = shadeHex(colorHex, -0.42);

  return (
    <div className={styles.fallback}>
      <div className={styles.fallbackArt} role="img" aria-label={`Static preview of a ${getModelLabel(propertyType, roofShape).toLowerCase()} with the selected roof colour`}>
        <svg viewBox="0 0 520 330" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
          <ellipse cx="260" cy="288" rx="162" ry="18" fill="#000000" opacity="0.32" />

          {propertyType === 'commercial' ? (
            <g>
              {/* Roof plane */}
              <polygon points="102,164 150,124 448,124 418,164" fill={colorHex} />
              <polygon points="102,164 150,124 448,124 418,164" fill="url(#fallbackSheen)" />
              <path
                d="M174 157 212 128M224 161 262 128M276 164 314 128M330 164 368 128"
                stroke={light}
                strokeOpacity="0.45"
                strokeWidth="2"
              />
              {/* Rooftop units */}
              <rect x="322" y="92" width="52" height="36" fill="#d4d5d3" />
              <rect x="322" y="92" width="52" height="8" fill="#b3b5b4" />
              <rect x="330" y="106" width="36" height="14" fill="#8d9194" />
              <ellipse cx="348" cy="113" rx="10" ry="4" fill="#4b4e51" />
              <rect x="400" y="108" width="22" height="18" fill="#bfc1c1" />
              {/* Building body */}
              <rect x="106" y="164" width="310" height="112" fill="#ddd8cf" />
              <rect x="106" y="164" width="310" height="12" fill={deep} />
              <rect x="138" y="198" width="170" height="56" fill="#3c5765" />
              <path d="M180 198v56M222 198v56M264 198v56" stroke="#22282c" strokeWidth="3" />
              <rect x="136" y="196" width="174" height="60" stroke="#282a2c" strokeWidth="4" />
              <rect x="344" y="204" width="42" height="72" fill="#5d4635" />
              <rect x="300" y="176" width="64" height="8" fill="#a66436" />
              <path d="M106 276h310" stroke="#b7b0a5" strokeWidth="3" />
            </g>
          ) : roofShape === 'hip' ? (
            <g>
              {/* Side hip planes */}
              <polygon points="104,168 196,98 124,182" fill={dark} />
              <polygon points="324,98 416,168 396,182" fill={deep} />
              {/* Main front plane */}
              <polygon points="124,182 196,98 324,98 396,182" fill={colorHex} />
              <path d="M196 98 124 182M324 98 396 182" stroke={light} strokeOpacity="0.45" strokeWidth="2" />
              <path d="M204 182 232 98M260 182V98M316 182 288 98" stroke={deep} strokeOpacity="0.32" strokeWidth="2" />
              <path d="M122 182h276" stroke="#2c2d2f" strokeWidth="5" />
              {/* Body */}
              <rect x="150" y="182" width="220" height="94" fill="#e8e2d8" />
              <rect x="150" y="182" width="220" height="5" fill="#c9c1b5" />
              <rect x="164" y="204" width="46" height="46" fill="#3c5765" stroke="#2c2d2f" strokeWidth="3" />
              <path d="M187 204v46M164 227h46" stroke="#2c2d2f" strokeWidth="2" />
              <rect x="310" y="204" width="46" height="46" fill="#3c5765" stroke="#2c2d2f" strokeWidth="3" />
              <path d="M333 204v46M310 227h46" stroke="#2c2d2f" strokeWidth="2" />
              <rect x="238" y="222" width="44" height="54" fill="#5d4635" />
              <circle cx="272" cy="250" r="2.5" fill="#d9d2c7" />
            </g>
          ) : (
            <g>
              {/* Chimney */}
              <rect x="322" y="76" width="24" height="52" fill="#9d978d" />
              <rect x="319" y="73" width="30" height="7" fill="#2c2d2f" />
              {/* Roof planes */}
              <polygon points="260,96 140,176 154,188 260,116" fill={colorHex} />
              <polygon points="260,96 380,176 366,188 260,116" fill={dark} />
              <path d="M260 100 152 180M260 100 368 180" stroke={light} strokeOpacity="0.4" strokeWidth="2" />
              <path d="M250 106 160 170M270 106 360 170" stroke={deep} strokeOpacity="0.38" strokeWidth="2" />
              <path d="M260 96v20" stroke={deep} strokeWidth="4" />
              {/* Body */}
              <rect x="168" y="176" width="184" height="98" fill="#e8e2d8" />
              <polygon points="168,176 260,112 352,176" fill="#e1dbd1" />
              <path d="M138 182 260 100l122 82" stroke="#2c2d2f" strokeWidth="5" strokeLinecap="round" />
              <rect x="188" y="200" width="42" height="46" fill="#3c5765" stroke="#2c2d2f" strokeWidth="3" />
              <path d="M209 200v46M188 223h42" stroke="#2c2d2f" strokeWidth="2" />
              <rect x="290" y="200" width="42" height="46" fill="#3c5765" stroke="#2c2d2f" strokeWidth="3" />
              <path d="M311 200v46M290 223h42" stroke="#2c2d2f" strokeWidth="2" />
              <rect x="238" y="220" width="44" height="54" fill="#5d4635" />
              <circle cx="272" cy="248" r="2.5" fill="#d9d2c7" />
              <rect x="164" y="272" width="192" height="6" fill="#c5beb2" />
            </g>
          )}

          <defs>
            <linearGradient id="fallbackSheen" x1="150" y1="124" x2="418" y2="164" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ffffff" stopOpacity="0.16" />
              <stop offset="1" stopColor="#000000" stopOpacity="0.12" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className={styles.fallbackCopy}>
        <p className={styles.fallbackBadge}>Static 2D preview</p>
        <h3 className={styles.fallbackTitle}>{title}</h3>
        <p className={styles.fallbackText}>{message}</p>
        <p className={styles.fallbackNote}>
          Your material and colour choices are still recorded, and the assessment and estimate
          continue to work normally.
        </p>
        {onRetry ? (
          <button type="button" className={styles.retryButton} onClick={onRetry}>
            <Icon name="reset" size={15} />
            <span>Try loading 3D again</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}

export default function RoofStudio({
  propertyType,
  roofShape,
  materialId,
  colorId,
  viewMode,
  onMaterialChange,
  onColorChange,
  onViewModeChange,
}: RoofStudioProps) {
  const availableMaterials = getAllowedMaterials(propertyType);
  const material = materials[materialId];
  const color = getColor(materialId, colorId);
  const modelLabel = getModelLabel(propertyType, roofShape);

  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const studioRef = useRef<StudioHandle>(null);

  useEffect(() => {
    let supported = false;
    try {
      const probe = document.createElement('canvas');
      supported = Boolean(
        window.WebGLRenderingContext && (probe.getContext('webgl2') || probe.getContext('webgl')),
      );
    } catch {
      supported = false;
    }
    setWebgl(supported);
  }, []);

  useEffect(() => {
    setReady(false);
  }, [propertyType, roofShape, retryKey]);

  const canvasLabel = `${modelLabel} in ${viewMode} view, with ${material.name} roofing in ${color.name}. Interactive 3D model. Use the rotate, zoom and reset buttons to change the view, or drag, scroll and pan on the canvas.`;

  return (
    <div className={styles.studio}>
      <div className={styles.topBar}>
        <div className={styles.materialGroup} role="group" aria-label="Roof material">
          <span className={styles.groupLabel}>Material</span>
          <div className={styles.materialTabs}>
            {availableMaterials.map((option) => {
              const active = option.id === materialId;
              return (
                <button
                  key={option.id}
                  type="button"
                  className={`${styles.materialTab} ${active ? styles.materialTabActive : ''}`}
                  aria-pressed={active}
                  onClick={() => onMaterialChange(option.id)}
                >
                  <span
                    className={styles.materialSwatch}
                    style={{ backgroundColor: option.colors[0]?.hex ?? '#3b3d40' }}
                    aria-hidden="true"
                  />
                  <span className={styles.materialTabIndex} aria-hidden="true">
                    {option.index}
                  </span>
                  <span>{option.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.modeGroup} role="group" aria-label="View mode">
          <button
            type="button"
            className={`${styles.modeButton} ${viewMode === 'realistic' ? styles.modeActive : ''}`}
            aria-pressed={viewMode === 'realistic'}
            onClick={() => onViewModeChange('realistic')}
          >
            Realistic
          </button>
          <button
            type="button"
            className={`${styles.modeButton} ${viewMode === 'architectural' ? styles.modeActive : ''}`}
            aria-pressed={viewMode === 'architectural'}
            onClick={() => onViewModeChange('architectural')}
          >
            Architectural
          </button>
        </div>
      </div>

      <div className={styles.main}>
        <div className={styles.stageArea}>
          {webgl === null ? (
            <div className={styles.checking} role="status">
              <span className={styles.spinner} aria-hidden="true" />
              Checking 3D support…
            </div>
          ) : webgl ? (
            <StudioErrorBoundary
              key={`${propertyType}-${roofShape}-${retryKey}`}
              fallback={(retry) => (
                <StudioFallback
                  propertyType={propertyType}
                  roofShape={roofShape}
                  colorHex={color.hex}
                  title="The interactive 3D view couldn’t load."
                  message="There may be a network hiccup or a problem with the 3D model file. You can try again, or carry on with the static preview."
                  onRetry={() => {
                    setReady(false);
                    retry();
                    setRetryKey((value) => value + 1);
                  }}
                />
              )}
            >
              <div className={styles.canvasHolder} role="img" aria-label={canvasLabel}>
                <StudioCanvas
                  ref={studioRef}
                  propertyType={propertyType}
                  roofShape={roofShape}
                  materialId={materialId}
                  colorId={colorId}
                  viewMode={viewMode}
                  onReady={() => setReady(true)}
                />
              </div>

              {!ready ? (
                <div className={styles.loadingOverlay} role="status" aria-live="polite">
                  <span className={styles.spinner} aria-hidden="true" />
                  <span>Preparing 3D studio…</span>
                </div>
              ) : null}

              <p className={styles.stageTag} aria-hidden="true">
                <span className={styles.stageDot} />
                {modelLabel}
              </p>

              <div className={styles.viewControls} role="group" aria-label="3D view controls">
                <button
                  type="button"
                  className={styles.viewButton}
                  aria-label="Rotate view left"
                  title="Rotate left"
                  onClick={() => studioRef.current?.rotate(-1)}
                >
                  <Icon name="rotateLeft" size={18} />
                </button>
                <button
                  type="button"
                  className={styles.viewButton}
                  aria-label="Rotate view right"
                  title="Rotate right"
                  onClick={() => studioRef.current?.rotate(1)}
                >
                  <Icon name="rotateRight" size={18} />
                </button>
                <span className={styles.viewDivider} aria-hidden="true" />
                <button
                  type="button"
                  className={styles.viewButton}
                  aria-label="Zoom in"
                  title="Zoom in"
                  onClick={() => studioRef.current?.zoom(0.82)}
                >
                  <Icon name="zoomIn" size={18} />
                </button>
                <button
                  type="button"
                  className={styles.viewButton}
                  aria-label="Zoom out"
                  title="Zoom out"
                  onClick={() => studioRef.current?.zoom(1.22)}
                >
                  <Icon name="zoomOut" size={18} />
                </button>
                <span className={styles.viewDivider} aria-hidden="true" />
                <button
                  type="button"
                  className={styles.viewButton}
                  aria-label="Reset 3D view"
                  title="Reset view"
                  onClick={() => studioRef.current?.reset()}
                >
                  <Icon name="reset" size={18} />
                </button>
              </div>

              <p className={styles.viewHint} aria-hidden="true">
                Drag to orbit · Scroll or pinch to zoom · Right-drag to pan
              </p>
            </StudioErrorBoundary>
          ) : (
            <StudioFallback
              propertyType={propertyType}
              roofShape={roofShape}
              colorHex={color.hex}
              title="3D viewing isn’t available in this browser."
              message="WebGL appears to be unavailable or switched off, so the interactive model cannot be shown here. The static preview reflects the selected roof colour."
            />
          )}
        </div>

        <div className={styles.panel}>
          <div className={styles.panelBlock}>
            <p className={styles.panelLabel}>Finish</p>
            <div className={styles.colorRow}>
              <div
                className={styles.colorPreview}
                style={{ '--swatch': color.hex } as CSSProperties}
                aria-hidden="true"
              />
              <div>
                <p className={styles.colorName}>{color.name}</p>
                <p className={styles.colorMeta}>{material.name}</p>
              </div>
            </div>

            <div className={styles.colorGroup} role="group" aria-label={`${material.name} colour`}>
              {material.colors.map((option) => {
                const active = option.id === color.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    className={`${styles.colorButton} ${active ? styles.colorButtonActive : ''}`}
                    style={{ '--swatch': option.hex } as CSSProperties}
                    aria-pressed={active}
                    aria-label={`${option.name}${active ? ' (selected)' : ''}`}
                    title={option.name}
                    onClick={() => onColorChange(option.id)}
                  >
                    {active ? <Icon name="check" size={15} strokeWidth={2.4} /> : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={styles.panelBlock}>
            <p className={styles.panelLabel}>Selected material</p>
            <h3 className={styles.panelTitle}>{material.name}</h3>
            <p className={styles.panelText}>{material.description}</p>
            <dl className={styles.facts}>
              <div>
                <dt>Surface</dt>
                <dd>{material.finishNote}</dd>
              </div>
              <div>
                <dt>Typical use</dt>
                <dd>
                  {propertyType === 'residential'
                    ? 'Pitched residential roofs'
                    : material.id === 'metal'
                      ? 'Low-slope commercial roofs'
                      : 'Flat & low-slope commercial roofs'}
                </dd>
              </div>
              <div>
                <dt>View mode</dt>
                <dd>
                  {viewMode === 'realistic'
                    ? 'Textured material with daylight and shadow'
                    : 'Clay massing with edge lines for form and junctions'}
                </dd>
              </div>
            </dl>
          </div>

          <div className={styles.panelNote}>
            <Icon name="info" size={16} />
            <div>
              {propertyType === 'commercial' ? (
                <p>
                  <strong>Commercial systems:</strong> flat membrane and low-slope metal are
                  available. Asphalt shingle, tile and slate are reserved for pitched residential
                  roofs.
                </p>
              ) : (
                <p>
                  <strong>Pitched house roof:</strong> flat membrane roofing is intentionally not
                  available here. Flat roofing is only offered for commercial flat and low-slope
                  roofs.
                </p>
              )}
              {propertyType === 'residential' && roofShape === 'complex' ? (
                <p className={styles.panelNoteSecond}>
                  <strong>Complex roof:</strong> shown using the closest prebuilt gable massing.
                  The model is an illustrative volume, not a survey of your property.
                </p>
              ) : null}
            </div>
          </div>

          <p className={styles.srStatus} aria-live="polite">
            Showing {material.name} in {color.name}, {viewMode} view.
          </p>
        </div>
      </div>
    </div>
  );
}
