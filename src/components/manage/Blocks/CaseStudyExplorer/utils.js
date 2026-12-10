export function getFeatures(cases, ol) {
  const Feature = ol.ol.Feature;

  return cases.map((c, index) => {
    const {
      geometry: { coordinates },
    } = c;
    const point = new Feature(
      new ol.geom.Point(ol.proj.fromLonLat(coordinates)),
    );
    point.setId(index);
    point.setProperties(
      {
        title: c.properties.title,
        image: c.properties.image,
        adaptations: c.properties.sectors_str,
        impacts: c.properties.impacts_str,
        adaptation_options_links: c.properties.adaptation_options_links,
        index: index,
        url: c.properties.url,
        origin_adaptecca: c.properties.origin_adaptecca,
        color: c.properties.origin_adaptecca === 20 ? '#005c96' : '#00FFFF',
      },
      false,
    );
    return point;
  });
}

export function filterCases(cases, activeFilters) {
  const data = cases.filter((_case) => {
    if (
      activeFilters.sectors.length === 0 &&
      activeFilters.measures.length === 0 &&
      activeFilters.elements.length === 0 &&
      activeFilters.impacts.length === 0
    )
      return _case;

    let flag = {
      sectors: false,
      elements: false,
      measures: false,
      impacts: false,
    };

    flag.sectors = activeFilters.sectors.every((sub) =>
      _case.properties.sectors.includes(sub),
    );
    flag.elements = activeFilters.elements.every((sub) =>
      _case.properties.elements.includes(sub),
    );

    flag.impacts = activeFilters.impacts.every((sub) =>
      _case.properties.impacts.includes(sub),
    );
    flag.measures = activeFilters.measures.every((sub) =>
      _case.properties.ktms.includes(sub),
    );

    return (activeFilters.sectors.length ? flag.sectors : true) &&
      (activeFilters.elements.length ? flag.elements : true) &&
      (activeFilters.impacts.length ? flag.impacts : true) &&
      (activeFilters.measures.length ? flag.measures : true)
      ? _case
      : false;
  });

  return data;
}

function addFilterOptions(target, rawKeys, rawNames) {
  const keys = rawKeys?.split(',').slice(1) || [];
  const names = rawNames?.split(',') || [];

  names.forEach((name, index) => {
    const key = keys[index];

    if (key && !Object.prototype.hasOwnProperty.call(target, key)) {
      target[key] = name;
    }
  });
}

export function getFilters(cases) {
  const filters = { sectors: {}, impacts: {}, elements: {}, measures: {} };

  Object.values(cases).forEach(({ properties }) => {
    addFilterOptions(
      filters.sectors,
      properties.sectors,
      properties.sectors_str,
    );
    addFilterOptions(
      filters.impacts,
      properties.impacts,
      properties.impacts_str,
    );
    addFilterOptions(
      filters.elements,
      properties.elements,
      properties.elements_str,
    );
  });

  return filters;
}
