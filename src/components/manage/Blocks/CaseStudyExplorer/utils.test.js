import { getFilters } from './utils';

describe('getFilters', () => {
  it('builds filter options and keeps the first label for duplicate keys', () => {
    const cases = [
      {
        properties: {
          sectors: ',sector-a,sector-b',
          sectors_str: 'Sector A,Sector B',
          impacts: ',impact-a',
          impacts_str: 'Impact A',
          elements: ',element-a',
          elements_str: 'Element A',
        },
      },
      {
        properties: {
          sectors: ',sector-a,sector-c',
          sectors_str: 'Changed sector A,Sector C',
          impacts: ',impact-b',
          impacts_str: 'Impact B',
        },
      },
    ];

    expect(getFilters(cases)).toEqual({
      sectors: {
        'sector-a': 'Sector A',
        'sector-b': 'Sector B',
        'sector-c': 'Sector C',
      },
      impacts: {
        'impact-a': 'Impact A',
        'impact-b': 'Impact B',
      },
      elements: { 'element-a': 'Element A' },
      measures: {},
    });
  });

  it('ignores filter keys and labels that do not have a matching pair', () => {
    const cases = [
      {
        properties: {
          sectors: ',',
          sectors_str: 'Sector without a key',
          impacts: ',',
          impacts_str: 'Impact without a key',
          elements: ',element-without-a-label',
        },
      },
    ];

    expect(getFilters(cases)).toEqual({
      sectors: {},
      impacts: {},
      elements: {},
      measures: {},
    });
  });
});
