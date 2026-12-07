import React from 'react';

import { euCountryNames } from '@eeacms/volto-cca-policy/helpers';
import { useMapContext } from '@eeacms/volto-openlayers-map/api';

const euCountryNamesFiltered = euCountryNames.filter(
  (countryName) => countryName !== 'United Kingdom',
);
const tooltipOffset = 10;

function getTooltipPixel(map, feature) {
  const geometry = feature.getGeometry();
  let interiorPoint;

  if (geometry.getType() === 'MultiPolygon') {
    const largestPolygon = geometry
      .getPolygons()
      .reduce(
        (largest, polygon) =>
          !largest || polygon.getArea() > largest.getArea() ? polygon : largest,
        null,
      );
    interiorPoint = largestPolygon?.getInteriorPoint();
  } else if (geometry.getType() === 'Polygon') {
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
    node.innerHTML = label;
    node.style.visibility = 'visible';
    node.style.left = `${Math.floor(pixel[0] + tooltipOffset)}px`;
    node.style.top = `${Math.floor(pixel[1] + tooltipOffset)}px`;
  } else {
    node.innerHTML = '';
    node.style.visibility = 'hidden';
  }
}

export const Interactions = ({ overlaySource, tooltipRef, onFeatureClick }) => {
  const map = useMapContext().map;

  React.useEffect(() => {
    if (!map) return;

    let highlight = null;

    const onPointerMove = (evt) => {
      if (evt.dragging) {
        return;
      }
      const pixel = evt.pixel || map.getEventPixel(evt.originalEvent);
      const feature = map.forEachFeatureAtPixel(pixel, function (feature) {
        return feature;
      });
      const isCountry =
        feature && euCountryNamesFiltered.includes(feature.get('na'));

      if (feature !== highlight) {
        if (highlight) {
          try {
            map.getTargetElement().style.cursor = '';
            overlaySource.removeFeature(highlight);
          } catch {}
        }
        if (isCountry) {
          overlaySource.addFeature(feature);
          map.getTargetElement().style.cursor = 'pointer';
          highlight = feature;
        } else {
          map.getTargetElement().style.cursor = '';
          highlight = null;
        }
      }

      setTooltipVisibility(
        tooltipRef.current,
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
    };
  }, [map, overlaySource, tooltipRef, onFeatureClick]);

  return null;
};
