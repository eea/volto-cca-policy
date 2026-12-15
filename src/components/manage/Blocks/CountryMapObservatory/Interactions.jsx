import React from 'react';

import { euCountryNames } from '@eeacms/volto-cca-policy/helpers';
import { useMapContext } from '@eeacms/volto-openlayers-map/api';

const supportedCountries = new Set(
  euCountryNames.filter((countryName) => countryName !== 'United Kingdom'),
);
const tooltipOffset = 10;

function getTooltipPixel(map, feature) {
  const geometry = feature.getGeometry();
  const geometryType = geometry.getType();
  let interiorPoint;

  if (geometryType === 'MultiPolygon') {
    const largestPolygon = geometry
      .getPolygons()
      .reduce(
        (largest, polygon) =>
          !largest || polygon.getArea() > largest.getArea() ? polygon : largest,
        null,
      );
    interiorPoint = largestPolygon?.getInteriorPoint();
  } else if (geometryType === 'Polygon') {
    interiorPoint = geometry.getInteriorPoint();
  }

  if (interiorPoint) {
    return map.getPixelFromCoordinate(interiorPoint.getCoordinates());
  }

  const extent = geometry.getExtent();
  return map.getPixelFromCoordinate([
    (extent[0] + extent[2]) / 2,
    (extent[1] + extent[3]) / 2,
  ]);
}

function setTooltipVisibility(node, label, pixel, visible) {
  if (!node) return;
  if (visible) {
    node.textContent = label;
    node.style.visibility = 'visible';
    node.style.left = `${Math.floor(pixel[0] + tooltipOffset)}px`;
    node.style.top = `${Math.floor(pixel[1] + tooltipOffset)}px`;
  } else {
    node.textContent = '';
    node.style.visibility = 'hidden';
  }
}

export const Interactions = ({ overlaySource, tooltipRef, onFeatureClick }) => {
  const map = useMapContext().map;

  React.useEffect(() => {
    if (!map) return;

    let highlight = null;
    const mapTarget = map.getTargetElement();
    const tooltipNode = tooltipRef.current;

    const onPointerMove = (evt) => {
      if (evt.dragging) {
        setTooltipVisibility(tooltipNode, '', null, false);
        return;
      }
      const pixel = evt.pixel || map.getEventPixel(evt.originalEvent);
      const feature = map.forEachFeatureAtPixel(pixel, function (feature) {
        return feature;
      });
      const isCountry = feature && supportedCountries.has(feature.get('na'));
      const nextHighlight = isCountry ? feature : null;

      if (nextHighlight !== highlight) {
        if (highlight) {
          overlaySource.removeFeature(highlight);
        }
        if (nextHighlight) {
          overlaySource.addFeature(nextHighlight);
        }
        highlight = nextHighlight;
        mapTarget.style.cursor = highlight ? 'pointer' : '';
      }

      setTooltipVisibility(
        tooltipNode,
        isCountry ? feature.get('na') : '',
        isCountry ? getTooltipPixel(map, feature) : pixel,
        isCountry,
      );
    };

    const onClick = (evt) => {
      if (evt.dragging) {
        return;
      }
      const pixel = evt.pixel || map.getEventPixel(evt.originalEvent);
      const feature = map.forEachFeatureAtPixel(pixel, function (feature) {
        return feature;
      });
      if (feature) {
        onFeatureClick(feature);
      }
    };

    map.on('pointermove', onPointerMove);
    map.on('click', onClick);

    return () => {
      map.un('pointermove', onPointerMove);
      map.un('click', onClick);
      if (highlight) {
        overlaySource.removeFeature(highlight);
      }
      mapTarget.style.cursor = '';
      setTooltipVisibility(tooltipNode, '', null, false);
    };
  }, [map, overlaySource, tooltipRef, onFeatureClick]);

  return null;
};
