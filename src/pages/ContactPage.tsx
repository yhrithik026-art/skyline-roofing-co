import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { PageHero } from '../components/pages/PageHero';
import { Button, ButtonLink } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { Reveal } from '../components/ui/Reveal';
import { contactNextSteps, contactProjectOptions, contactTimingOptions } from '../data/contact';
import { countries, countryOrder, type CountryCode, type PropertyType } from '../data/roofIntelligence';
import { readRiSummary, clearRiSummary, type StoredRiSummary } from '../lib/riStorage';
import { normalizePostalCode, validatePostalCode } from '../lib/roofEstimate';
import { usePageMeta } from '../lib/usePageMeta';
import styles from './ContactPage.module.css';

type FieldName =
  | 'fullName'
  | 'email'
  | 'phone'
  | 'country'
  | 'postalCode'
  | 'propertyType'
  | 'projectType'
  | 'timing'
  | 'message';

type FormErrors = Partial<Record<FieldName, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ContactPage() {
  usePageMeta({
    title: 'Contact — Request a Roofing Quote | Skyline Roofing Co.',
    description:
      'Start a roofing conversation with Skyline Roofing Co. Use the accessible demo quote form to outline your property, project and timing. Demo form only — nothing is sent.',
    path: '/contact',
  });

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState<CountryCode>('usa');
  const [postalCode, setPostalCode] = useState('');
  const [propertyType, setPropertyType] = useState<PropertyType>('residential');
  const [projectType, setProjectType] = useState('replacement');
  const [timing, setTiming] = useState('3-months');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [success, setSuccess] = useState<{
    name: string;
    payload: string;
    attachedSummary: boolean;
    summaryNote: string | null;
  } | null>(null);

  const [riSummary, setRiSummary] = useState<StoredRiSummary | null>(null);
  const [attachSummary, setAttachSummary] = useState(true);

  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = readRiSummary();
    setRiSummary(stored);
    if (!stored) setAttachSummary(false);
  }, []);

  const countryConfig = countries[country];

  const fieldRefs = useMemo(
    () => ({
      fullName: 'contact-full-name',
      email: 'contact-email',
      phone: 'contact-phone',
      country: 'contact-country',
      postalCode: 'contact-postal',
      propertyType: 'contact-property-residential',
      projectType: 'contact-project',
      timing: 'contact-timing',
      message: 'contact-message',
    }),
    [],
  );

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedPostal = normalizePostalCode(country, postalCode);
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      next.fullName = 'Enter your full name (at least 2 characters).';
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      next.email = 'Enter a valid email address, such as name@example.com.';
    }
    if (trimmedPhone && (trimmedPhone.replace(/\D/g, '').length < 7 || trimmedPhone.replace(/\D/g, '').length > 15)) {
      next.phone = 'Enter a phone number with 7 to 15 digits, or leave it blank.';
    }
    if (!trimmedPostal) {
      next.postalCode = `Enter your ${countryConfig.postalLabel.toLowerCase()}.`;
    } else if (!validatePostalCode(country, trimmedPostal)) {
      next.postalCode = countryConfig.postalError;
    }
    if (!trimmedMessage || trimmedMessage.length < 10) {
      next.message = 'Tell us a little about the roof (at least 10 characters).';
    } else if (trimmedMessage.length > 1500) {
      next.message = 'Please keep the message under 1,500 characters.';
    }
    return next;
  };

  const clearError = (field: FieldName) => {
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const focusFirstError = (nextErrors: FormErrors) => {
    const firstField = (Object.keys(fieldRefs) as FieldName[]).find((field) => nextErrors[field]);
    if (!firstField) return;
    const id = fieldRefs[firstField];
    const target = document.getElementById(id);
    target?.focus();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(nextErrors);
      return;
    }

    const projectLabel =
      contactProjectOptions.find((option) => option.value === projectType)?.label ?? projectType;
    const timingLabel = contactTimingOptions.find((option) => option.value === timing)?.label ?? timing;
    const propertyLabel = propertyType === 'residential' ? 'Residential' : 'Commercial';
    const summaryText = riSummary?.text ?? '';
    const includeSummary = Boolean(riSummary && attachSummary);
    const trimmedMessage = message.trim();

    const payloadLines = [
      `Name: ${fullName.trim()}`,
      `Email: ${email.trim()}`,
      phone.trim() ? `Phone: ${phone.trim()}` : 'Phone: not provided',
      `Country: ${countryConfig.name}`,
      `${countryConfig.postalLabel}: ${normalizePostalCode(country, postalCode)}`,
      `Property type: ${propertyLabel}`,
      `Project: ${projectLabel}`,
      `Timing: ${timingLabel}`,
      '',
      'Message:',
      trimmedMessage,
    ];

    if (includeSummary) {
      payloadLines.push('', '--- Attached Roof Intelligence summary ---', summaryText);
    }

    setSuccess({
      name: fullName.trim().split(/\s+/)[0] ?? fullName.trim(),
      payload: payloadLines.join('\n'),
      attachedSummary: includeSummary,
      summaryNote: includeSummary ? (riSummary?.label ?? null) : null,
    });

    window.requestAnimationFrame(() => {
      successRef.current?.focus();
      successRef.current?.scrollIntoView({ block: 'start', behavior: 'auto' });
    });
  };

  const resetForm = () => {
    setFullName('');
    setEmail('');
    setPhone('');
    setCountry('usa');
    setPostalCode('');
    setPropertyType('residential');
    setProjectType('replacement');
    setTiming('3-months');
    setMessage('');
    setErrors({});
    setSubmitted(false);
    setSuccess(null);
    const stored = readRiSummary();
    setRiSummary(stored);
    setAttachSummary(Boolean(stored));
  };

  const removeStoredSummary = () => {
    clearRiSummary();
    setRiSummary(null);
    setAttachSummary(false);
  };

  const errorId = (field: FieldName) => `contact-${field}-error`;

  const describedBy = (hintId: string | undefined, errorField: FieldName) => {
    const error = errors[errorField];
    return [hintId, error ? errorId(errorField) : null].filter(Boolean).join(' ') || undefined;
  };

  return (
    <>
      <PageHero
        eyebrow="Contact — Start a conversation"
        title={
          <>
            Tell us about the roof
            <br />
            above you<span className="accent">.</span>
          </>
        }
        lede="Share a few details about the property and what you need from the roof. This demo form shows how a real enquiry would be structured — no message is sent and no personal details are stored."
        image={{
          base: 'contact-hero',
          widths: [640, 960],
          width: 960,
          height: 1200,
          sizes: '(max-width: 900px) 94vw, 42vw',
          alt: 'Modern building facade with a slatted timber canopy and tall glazing',
        }}
        caption="Representative photography — clean roof lines and sheltering canopies."
        actions={
          <>
            <a href="#quote-form" className={styles.heroPrimary}>
              <span>Go to the quote form</span>
              <Icon name="arrowRight" size={18} />
            </a>
            <ButtonLink to="/roof-intelligence" variant="outlineDark" size="lg">
              Try Roof Intelligence first
            </ButtonLink>
          </>
        }
        highlights={[
          { label: 'Form status', value: 'Demo only — nothing is sent' },
          { label: 'Markets', value: 'USA · Canada · Australia' },
          { label: 'Before any quote', value: 'A property assessment' },
        ]}
      />

      <section className={styles.contact} id="quote-form" aria-labelledby="quote-title">
        <div className="container">
          <div className={styles.grid}>
            <Reveal className={styles.formWrap}>
              <div className={styles.formHeader}>
                <div>
                  <p className={styles.eyebrow}>Quote request</p>
                  <h2 id="quote-title" className={styles.sectionTitle}>
                    Tell us what you’re working with.
                  </h2>
                </div>
                <span className={styles.demoBadge}>
                  <span className={styles.demoDot} aria-hidden="true" />
                  Demo form — not connected
                </span>
              </div>

              <p className={styles.formIntro}>
                Fields marked <span aria-hidden="true">*</span>
                <span className="sr-only">with an asterisk</span> are required. Your answers are
                validated in the browser only. Nothing is transmitted, saved to a server or shared
                with anyone.
              </p>

              {success ? (
                <div
                  className={styles.success}
                  ref={successRef}
                  tabIndex={-1}
                  role="status"
                  aria-live="polite"
                >
                  <span className={styles.successIcon} aria-hidden="true">
                    <Icon name="check" size={22} />
                  </span>
                  <p className={styles.successBadge}>Demo complete — nothing was sent</p>
                  <h3 className={styles.successTitle}>Thanks, {success.name}.</h3>
                  <p className={styles.successText}>
                    Your answers passed the browser-side checks, and then stopped right here. No
                    message left this page and no data was stored. On a live site, the details
                    below would be delivered to the Skyline team and a real person would follow up.
                  </p>

                  {success.attachedSummary ? (
                    <p className={styles.successSummary}>
                      <Icon name="layers" size={16} />
                      <span>
                        Roof Intelligence summary included{success.summaryNote ? `: ${success.summaryNote}` : ''}.
                      </span>
                    </p>
                  ) : (
                    <p className={styles.successSummary}>
                      <Icon name="info" size={16} />
                      <span>No Roof Intelligence summary was attached.</span>
                    </p>
                  )}

                  <details className={styles.payload}>
                    <summary>Preview what a real submission would contain</summary>
                    <pre>{success.payload}</pre>
                  </details>

                  <div className={styles.successActions}>
                    <Button variant="dark" size="md" icon="reset" onClick={resetForm}>
                      Start another enquiry
                    </Button>
                    <ButtonLink to="/roof-intelligence" variant="outlineDark" size="md">
                      Open Roof Intelligence
                    </ButtonLink>
                  </div>
                </div>
              ) : (
                <form ref={formRef} className={styles.form} noValidate onSubmit={handleSubmit}>
                  <div className={styles.fieldGrid}>
                    <div className={styles.field}>
                      <label htmlFor={fieldRefs.fullName} className={styles.label}>
                        Full name <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id={fieldRefs.fullName}
                        name="fullName"
                        type="text"
                        className={`${styles.input} ${errors.fullName ? styles.inputError : ''}`}
                        value={fullName}
                        autoComplete="name"
                        placeholder="e.g. Alex Morgan"
                        aria-required="true"
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={describedBy(undefined, 'fullName')}
                        onChange={(event) => {
                          setFullName(event.target.value);
                          clearError('fullName');
                        }}
                      />
                      {errors.fullName ? (
                        <p id={errorId('fullName')} className={styles.error}>
                          <Icon name="alert" size={14} />
                          {errors.fullName}
                        </p>
                      ) : null}
                    </div>

                    <div className={styles.field}>
                      <label htmlFor={fieldRefs.email} className={styles.label}>
                        Email <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id={fieldRefs.email}
                        name="email"
                        type="email"
                        className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                        value={email}
                        autoComplete="email"
                        inputMode="email"
                        placeholder="e.g. alex@example.com"
                        aria-required="true"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={describedBy(undefined, 'email')}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          clearError('email');
                        }}
                      />
                      {errors.email ? (
                        <p id={errorId('email')} className={styles.error}>
                          <Icon name="alert" size={14} />
                          {errors.email}
                        </p>
                      ) : null}
                    </div>

                    <div className={styles.field}>
                      <label htmlFor={fieldRefs.phone} className={styles.label}>
                        Phone <span className={styles.optional}>optional</span>
                      </label>
                      <input
                        id={fieldRefs.phone}
                        name="phone"
                        type="tel"
                        className={`${styles.input} ${errors.phone ? styles.inputError : ''}`}
                        value={phone}
                        autoComplete="tel"
                        inputMode="tel"
                        placeholder="Include country code if outside the USA"
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={describedBy(undefined, 'phone')}
                        onChange={(event) => {
                          setPhone(event.target.value);
                          clearError('phone');
                        }}
                      />
                      {errors.phone ? (
                        <p id={errorId('phone')} className={styles.error}>
                          <Icon name="alert" size={14} />
                          {errors.phone}
                        </p>
                      ) : null}
                    </div>

                    <div className={styles.field}>
                      <label htmlFor={fieldRefs.country} className={styles.label}>
                        Country <span aria-hidden="true">*</span>
                      </label>
                      <select
                        id={fieldRefs.country}
                        name="country"
                        className={styles.select}
                        value={country}
                        onChange={(event) => {
                          setCountry(event.target.value as CountryCode);
                          clearError('postalCode');
                        }}
                      >
                        {countryOrder.map((code) => (
                          <option key={code} value={code}>
                            {countries[code].name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className={styles.field}>
                      <label htmlFor={fieldRefs.postalCode} className={styles.label}>
                        {countryConfig.postalLabel} <span aria-hidden="true">*</span>
                      </label>
                      <input
                        id={fieldRefs.postalCode}
                        name="postalCode"
                        type="text"
                        className={`${styles.input} ${errors.postalCode ? styles.inputError : ''}`}
                        value={postalCode}
                        autoComplete="postal-code"
                        inputMode={countryConfig.postalInputMode}
                        maxLength={countryConfig.postalMaxLength}
                        placeholder={countryConfig.postalPlaceholder}
                        aria-required="true"
                        aria-invalid={Boolean(errors.postalCode)}
                        aria-describedby={describedBy('contact-postal-hint', 'postalCode')}
                        onChange={(event) => {
                          setPostalCode(event.target.value);
                          clearError('postalCode');
                        }}
                      />
                      <p id="contact-postal-hint" className={styles.hint}>
                        {countryConfig.postalHint}
                      </p>
                      {errors.postalCode ? (
                        <p id={errorId('postalCode')} className={styles.error}>
                          <Icon name="alert" size={14} />
                          {errors.postalCode}
                        </p>
                      ) : null}
                    </div>

                    <fieldset className={styles.fieldset}>
                      <legend className={styles.label}>
                        Property type <span aria-hidden="true">*</span>
                      </legend>
                      <div className={styles.choiceRow}>
                        {(
                          [
                            { id: 'residential', label: 'Residential', icon: 'home' },
                            { id: 'commercial', label: 'Commercial', icon: 'building' },
                          ] as const
                        ).map((option) => (
                          <label
                            key={option.id}
                            className={`${styles.choice} ${
                              propertyType === option.id ? styles.choiceActive : ''
                            }`}
                          >
                            <input
                              id={option.id === 'residential' ? fieldRefs.propertyType : undefined}
                              type="radio"
                              name="propertyType"
                              value={option.id}
                              checked={propertyType === option.id}
                              onChange={() => setPropertyType(option.id)}
                            />
                            <Icon name={option.icon} size={17} />
                            <span>{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    <div className={styles.field}>
                      <label htmlFor={fieldRefs.projectType} className={styles.label}>
                        What do you need? <span aria-hidden="true">*</span>
                      </label>
                      <select
                        id={fieldRefs.projectType}
                        name="projectType"
                        className={styles.select}
                        value={projectType}
                        onChange={(event) => setProjectType(event.target.value)}
                      >
                        {contactProjectOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className={styles.field}>
                      <label htmlFor={fieldRefs.timing} className={styles.label}>
                        Timing <span aria-hidden="true">*</span>
                      </label>
                      <select
                        id={fieldRefs.timing}
                        name="timing"
                        className={styles.select}
                        value={timing}
                        onChange={(event) => setTiming(event.target.value)}
                      >
                        {contactTimingOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className={`${styles.field} ${styles.fieldFull}`}>
                      <label htmlFor={fieldRefs.message} className={styles.label}>
                        About the roof <span aria-hidden="true">*</span>
                      </label>
                      <textarea
                        id={fieldRefs.message}
                        name="message"
                        className={`${styles.textarea} ${errors.message ? styles.inputError : ''}`}
                        value={message}
                        rows={5}
                        maxLength={1500}
                        placeholder="Roof age, visible issues, leaks, material you have in mind, access notes — anything that helps describe the project."
                        aria-required="true"
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={describedBy('contact-message-hint', 'message')}
                        onChange={(event) => {
                          setMessage(event.target.value);
                          clearError('message');
                        }}
                      />
                      <div className={styles.messageFoot}>
                        <p id="contact-message-hint" className={styles.hint}>
                          Please don’t include sensitive personal or financial information.
                        </p>
                        <span className={styles.counter}>{message.length} / 1500</span>
                      </div>
                      {errors.message ? (
                        <p id={errorId('message')} className={styles.error}>
                          <Icon name="alert" size={14} />
                          {errors.message}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className={styles.attach}>
                    {riSummary ? (
                      <>
                        <label className={styles.checkbox}>
                          <input
                            type="checkbox"
                            checked={attachSummary}
                            onChange={(event) => setAttachSummary(event.target.checked)}
                          />
                          <span>
                            <strong>Attach my Roof Intelligence summary</strong>
                            <span className={styles.attachMeta}>
                              {riSummary.label} · saved in this browser tab
                            </span>
                          </span>
                        </label>
                        <button
                          type="button"
                          className={styles.attachRemove}
                          onClick={removeStoredSummary}
                        >
                          Remove
                        </button>
                      </>
                    ) : (
                      <div className={styles.attachEmpty}>
                        <Icon name="layers" size={18} />
                        <p>
                          <strong>No Roof Intelligence summary attached.</strong> Run the estimator
                          first and you can carry an illustrative summary into this form.{' '}
                          <ButtonLink to="/roof-intelligence" variant="outlineDark" size="sm">
                            Open Roof Intelligence
                          </ButtonLink>
                        </p>
                      </div>
                    )}
                  </div>

                  {submitted && Object.keys(errors).length > 0 ? (
                    <p className={styles.formAlert} role="alert">
                      <Icon name="alert" size={16} />
                      <span>
                        Please check the {Object.keys(errors).length === 1 ? 'highlighted field' : `${Object.keys(errors).length} highlighted fields`} above.
                      </span>
                    </p>
                  ) : null}

                  <div className={styles.formActions}>
                    <Button type="submit" variant="primary" size="lg" icon="arrowRight">
                      Send demo enquiry
                    </Button>
                    <p className={styles.formNote}>
                      Demo form — no data is sent, stored or shared. Submitting only shows what a
                      real request would contain.
                    </p>
                  </div>
                </form>
              )}
            </Reveal>

            <aside className={styles.aside} aria-label="What happens next and contact information">
              <Reveal delay={80}>
                <div className={styles.asideCard}>
                  <p className={styles.eyebrow}>What happens next</p>
                  <h2 className={styles.asideTitle}>A clear path from enquiry to assessment.</h2>
                  <ol className={styles.steps}>
                    {contactNextSteps.map((step) => (
                      <li key={step.index} className={styles.step}>
                        <span className={styles.stepIndex} aria-hidden="true">
                          {step.index}
                        </span>
                        <div>
                          <h3 className={styles.stepTitle}>{step.title}</h3>
                          <p className={styles.stepText}>{step.description}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </Reveal>

              <Reveal delay={130}>
                <div className={`${styles.asideCard} ${styles.asideDark}`}>
                  <p className={`${styles.eyebrow} ${styles.eyebrowLight}`}>Contact details</p>
                  <h2 className={styles.asideTitle}>No invented phone numbers or addresses.</h2>
                  <p className={styles.asideText}>
                    Skyline Roofing Co. is a fictional demo brand. No real phone line, email inbox
                    or office exists for it, so none are published here. On a live site, verified
                    contact details and a connected enquiry endpoint would appear in this panel.
                  </p>
                  <div className={styles.asideLinks}>
                    <ButtonLink to="/roof-intelligence" variant="primary" size="md">
                      Build an illustrative estimate
                    </ButtonLink>
                    <ButtonLink to="/projects" variant="ghostLight" size="md">
                      Browse concept studies
                    </ButtonLink>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={170}>
                <div className={styles.asideCard}>
                  <p className={styles.eyebrow}>Before you enquire</p>
                  <ul className={styles.tips}>
                    <li>
                      <Icon name="check" size={16} />
                      <span>Note the roof’s approximate age and any rooms that show damp or leaks.</span>
                    </li>
                    <li>
                      <Icon name="check" size={16} />
                      <span>Photographs help, but this demo form does not upload or analyse files.</span>
                    </li>
                    <li>
                      <Icon name="check" size={16} />
                      <span>Have a material preference or budget in mind? Mention it — it helps frame options.</span>
                    </li>
                  </ul>
                </div>
              </Reveal>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
