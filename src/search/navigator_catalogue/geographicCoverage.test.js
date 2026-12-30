import {
  CHARACTERISATION_FIELD,
  GEOGRAPHIC_SCOPE_VALUES,
  geographicCoverageRuntimeMappings,
  getGeographicCoverageFacetValue,
} from './geographicCoverage';

describe('geographic coverage runtime mapping', () => {
  it('defines an exclusive keyword scope from all specific location fields', () => {
    const mapping = geographicCoverageRuntimeMappings[CHARACTERISATION_FIELD];

    expect(mapping.type).toBe('keyword');
    expect(mapping.script.source).toContain(
      "doc['cca_geographic_countries.keyword']",
    );
    expect(mapping.script.source).toContain(
      "doc['cca_geographic_transnational_region.keyword']",
    );
    expect(mapping.script.source).toContain("doc['cca_sub_nationals.keyword']");
    expect(mapping.script.source).toContain("doc['cca_city.keyword']");
    expect(mapping.script.source).toContain(
      "doc['cca_geographic_characterisation.keyword']",
    );
    expect(mapping.script.source).toContain("emit('Transnational regions')");
    expect(mapping.script.source).toContain("emit('Others')");
    expect(GEOGRAPHIC_SCOPE_VALUES).toEqual({
      europe: 'Europe',
      global: 'Global',
      transnational: 'Transnational regions',
      others: 'Others',
    });
  });
});

describe('geographic coverage facet value', () => {
  it('keeps the facet available with zero counts when its buckets are empty', () => {
    expect(
      getGeographicCoverageFacetValue({
        aggregations: {
          [CHARACTERISATION_FIELD]: { buckets: [] },
        },
        fieldName: CHARACTERISATION_FIELD,
      }),
    ).toEqual([
      {
        field: CHARACTERISATION_FIELD,
        type: 'value',
        data: [
          { value: 'Europe', count: 0 },
          { value: 'Global', count: 0 },
          { value: 'Others', count: 0 },
        ],
      },
    ]);
  });

  it('returns the direct scopes with their counts, including the map fallback', () => {
    expect(
      getGeographicCoverageFacetValue({
        aggregations: {
          [CHARACTERISATION_FIELD]: {
            buckets: [
              { key: 'Others', doc_count: 6 },
              { key: 'Transnational regions', doc_count: 12 },
              { key: 'Global', doc_count: 25 },
              { key: 'Europe', doc_count: 20 },
            ],
          },
        },
        fieldName: CHARACTERISATION_FIELD,
      })[0].data,
    ).toEqual([
      { value: 'Europe', count: 20 },
      { value: 'Global', count: 25 },
      { value: 'Others', count: 6 },
    ]);
  });
});
