import {
  WIDGET_BIOGEOGRAPHICAL_REGIONS,
  WIDGET_MACRO_TRANS_REGIONS,
  WIDGET_SUBNATIONAL_REGIONS_OPTIONS,
} from './utils';

describe('Geochars widget region options', () => {
  [
    ['macro transnational regions', WIDGET_MACRO_TRANS_REGIONS],
    ['biogeographical regions', WIDGET_BIOGEOGRAPHICAL_REGIONS],
    ['subnational regions', WIDGET_SUBNATIONAL_REGIONS_OPTIONS],
  ].forEach(([name, options]) => {
    it(`sorts ${name} alphabetically by text`, () => {
      const texts = options.map((option) => option.text);
      expect(texts.length).toBeGreaterThan(0);
      expect(texts).toEqual([...texts].sort((a, b) => a.localeCompare(b)));
    });
  });
});
