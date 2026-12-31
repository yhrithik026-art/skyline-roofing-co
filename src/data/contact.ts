export const contactProjectOptions = [
  { value: 'repair', label: 'Roof repair or leak' },
  { value: 'replacement', label: 'Roof replacement' },
  { value: 'new', label: 'New roof installation' },
  { value: 'materials', label: 'Material advice' },
  { value: 'maintenance', label: 'Maintenance planning' },
  { value: 'unsure', label: 'Not sure yet' },
] as const;

export const contactTimingOptions = [
  { value: 'asap', label: 'As soon as possible' },
  { value: '3-months', label: 'Within 3 months' },
  { value: '6-12-months', label: 'In 6–12 months' },
  { value: 'planning', label: 'Just planning ahead' },
] as const;

export const contactNextSteps = [
  {
    index: '01',
    title: 'Tell us about the property',
    description:
      'Share the property type, market, postal code and what you have noticed. A few clear details make the first conversation far more useful.',
  },
  {
    index: '02',
    title: 'We review the details',
    description:
      'In a live service, an enquiry would be read against the property and project type, and any missing information would be requested before an assessment is arranged.',
  },
  {
    index: '03',
    title: 'Arrange a property assessment',
    description:
      'Real scope is set only after the roof has been assessed. Any estimate from Roof Intelligence is an illustrative starting point, not a quote.',
  },
] as const;
