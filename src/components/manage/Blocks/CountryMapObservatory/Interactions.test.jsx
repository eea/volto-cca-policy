import React from 'react';
import { act, render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Interactions } from './Interactions';

const mockTarget = { style: {} };
const mockMap = {
  forEachFeatureAtPixel: jest.fn(),
  getEventPixel: jest.fn(),
  getPixelFromCoordinate: jest.fn(() => [100, 200]),
  getTargetElement: jest.fn(() => mockTarget),
  on: jest.fn(),
  un: jest.fn(),
};

jest.mock(
  '@eeacms/volto-openlayers-map/api',
  () => ({ useMapContext: () => ({ map: mockMap }) }),
  { virtual: true },
);
jest.mock(
  '@eeacms/volto-cca-policy/helpers',
  () => ({ euCountryNames: ['France', 'United Kingdom'] }),
  { virtual: true },
);

describe('CountryMapObservatory Interactions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockTarget.style = {};
  });

  it('keeps the tooltip anchored to the country interior', () => {
    const feature = {
      get: jest.fn(() => 'France'),
      getGeometry: () => ({
        getType: () => 'Polygon',
        getInteriorPoint: () => ({ getCoordinates: () => [1, 2] }),
      }),
    };
    mockMap.forEachFeatureAtPixel.mockReturnValue(feature);
    const overlaySource = {
      addFeature: jest.fn(),
      removeFeature: jest.fn(),
    };
    const tooltip = document.createElement('div');
    const { unmount } = render(
      <Interactions
        overlaySource={overlaySource}
        tooltipRef={{ current: tooltip }}
        onFeatureClick={jest.fn()}
      />,
    );
    const moveHandler = mockMap.on.mock.calls.find(
      ([event]) => event === 'pointermove',
    )[1];

    act(() => {
      moveHandler({
        dragging: false,
        pixel: [12, 34],
        originalEvent: { layerX: 500, layerY: 600 },
      });
    });
    expect(tooltip).toHaveTextContent('France');
    expect(tooltip.style.left).toBe('110px');
    expect(tooltip.style.top).toBe('210px');
    expect(mockMap.getPixelFromCoordinate).toHaveBeenCalledWith([1, 2]);

    act(() => {
      moveHandler({ dragging: false, pixel: [20, 40] });
    });
    expect(tooltip.style.left).toBe('110px');
    expect(tooltip.style.top).toBe('210px');
    expect(overlaySource.addFeature).toHaveBeenCalledTimes(1);

    act(() => {
      moveHandler({ dragging: true });
    });
    expect(tooltip.style.visibility).toBe('hidden');

    mockMap.forEachFeatureAtPixel.mockReturnValue(null);
    act(() => {
      moveHandler({ dragging: false, pixel: [30, 50] });
    });
    expect(tooltip.style.visibility).toBe('hidden');

    unmount();
    expect(mockMap.un).toHaveBeenCalledWith('pointermove', moveHandler);
  });
});
