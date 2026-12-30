import React from 'react';
import { Button, Card, Icon, Popup } from 'semantic-ui-react';
import { defineMessages, useIntl } from 'react-intl';
import { Term } from '@eeacms/search/components';
import { useSearchContext, useViews } from '@eeacms/search/lib/hocs';
import { markSelectedFacetValuesFromFilters } from '@eeacms/search/lib/search/helpers';
import {
  CHARACTERISATION_FIELD,
  COUNTRIES_FIELD,
  geographicScopeLabels,
  TRANSNATIONAL_REGION_FIELD,
} from '../../../search/navigator_catalogue/geographicCoverage';

const messages = defineMessages({
  geographicCoverageDescription: {
    id: 'Defines the largest geographic extent for which the tool is relevant',
    defaultMessage:
      'Defines the largest geographic extent for which the tool is relevant',
  },
  noOptionsAvailable: {
    id: 'No options available',
    defaultMessage: 'No options available',
  },
  activeFilters: {
    id: 'Active filters',
    defaultMessage: 'Active filters',
  },
  clearAll: {
    id: 'Clear all',
    defaultMessage: 'Clear all',
  },
});

const valueAsText = (value) =>
  value && typeof value === 'object' && value.name
    ? value.name
    : String(value ?? '');

const formatFacetValue = (intl, field, value) => {
  const label =
    field === CHARACTERISATION_FIELD
      ? geographicScopeLabels[value] || value
      : value;
  return intl.formatMessage({ id: label || 'no-id', defaultMessage: label });
};

export const getFacetOptions = (facets, filters, field) => {
  const facetValue = facets?.[field];
  const facet = Array.isArray(facetValue) ? facetValue[0] : facetValue;

  return facet?.data
    ? markSelectedFacetValuesFromFilters(facet, filters || [], field, 'any')
        .data
    : [];
};

const FacetOption = ({ field, option, onChange }) => {
  const intl = useIntl();
  const value = valueAsText(option.value);
  const label = formatFacetValue(intl, field, value);
  const inputId = `navigator-geographic-${field}-${value}`.replace(
    /[^a-zA-Z0-9_-]/g,
    '-',
  );

  return (
    <label htmlFor={inputId} className="sui-multi-checkbox-facet__option-label">
      <span className="sui-multi-checkbox-facet__option-input-wrapper">
        <input
          id={inputId}
          type="checkbox"
          aria-label={label}
          className="sui-multi-checkbox-facet__checkbox"
          checked={Boolean(option.selected)}
          onChange={() => onChange(option)}
        />
        <span className="checkmark" />
        <span className="sui-multi-checkbox-facet__input-text">
          <Term term={label} field={field} />
        </span>
      </span>
      <span className="sui-multi-checkbox-facet__option-count">
        ({Number(option.count || 0).toLocaleString('en')})
      </span>
    </label>
  );
};

const ExpandableFacetGroup = ({
  defaultOpen = false,
  field,
  id,
  label,
  options,
  emptyMessage,
  onChange,
}) => {
  const hasSelection = options.some(({ selected }) => selected);
  const [isOpen, setIsOpen] = React.useState(hasSelection || defaultOpen);

  React.useEffect(() => {
    if (hasSelection || defaultOpen) setIsOpen(true);
  }, [defaultOpen, hasSelection]);

  return (
    <div className="navigator-geographic-facet-group">
      <button
        type="button"
        className={`navigator-geographic-facet-group-toggle${
          isOpen ? ' active' : ''
        }`}
        aria-expanded={isOpen}
        aria-controls={id}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span>{label}</span>
        <Icon name={isOpen ? 'chevron up' : 'chevron down'} />
      </button>
      {isOpen &&
        (options.length > 0 ? (
          <div id={id} className="sui-multi-checkbox-facet">
            {options.map((option) => (
              <FacetOption
                key={valueAsText(option.value)}
                field={field}
                option={option}
                onChange={onChange}
              />
            ))}
          </div>
        ) : (
          <div id={id} className="navigator-geographic-facet-empty">
            {emptyMessage}.
          </div>
        ))}
    </div>
  );
};

const NavigatorActiveFilters = ({ fields, filters, onRemove }) => {
  const intl = useIntl();
  const activeFilters = filters.filter(
    ({ field, values }) => fields.includes(field) && values?.length > 0,
  );

  if (!activeFilters.length) return null;

  return (
    <div className="active-filters">
      <h5>{intl.formatMessage(messages.activeFilters)}:</h5>
      <div className="facets-wrapper">
        {activeFilters.flatMap(({ field, values, type }) =>
          values.map((value, index) => (
            <Card key={`${field}-${index}`} className="term active-term">
              <Card.Content>
                <Card.Header className="card-header">
                  <Term
                    term={formatFacetValue(intl, field, value)}
                    field={field}
                  />
                  <Button
                    className="clear-filters"
                    onClick={() => onRemove(field, value, type)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        onRemove(field, value, type);
                      }
                    }}
                  >
                    <Icon name="close" role="button" />
                  </Button>
                </Card.Header>
              </Card.Content>
            </Card>
          )),
        )}
      </div>
      <Button
        size="mini"
        className="clear-btn"
        content={intl.formatMessage(messages.clearAll)}
        onClick={() =>
          activeFilters.forEach(({ field, values, type }) =>
            values.forEach((value) => onRemove(field, value, type)),
          )
        }
      />
    </div>
  );
};

const NavigatorGeographicCoverageFacet = ({
  className = '',
  countriesLabel,
  onRemove,
  onSelect,
  options = [],
  transnationalRegionsLabel,
}) => {
  const intl = useIntl();
  const { addFilter, facets, filters = [], removeFilter } = useSearchContext();
  const { activeViewId } = useViews();
  const isMapView = activeViewId === 'map';
  const geographicCoverageDescription = intl.formatMessage(
    messages.geographicCoverageDescription,
  );
  const transnationalOptions = getFacetOptions(
    facets,
    filters,
    TRANSNATIONAL_REGION_FIELD,
  );
  const countryOptions = getFacetOptions(facets, filters, COUNTRIES_FIELD);
  const selectedDirectValues =
    filters.find(({ field }) => field === CHARACTERISATION_FIELD)?.values || [];

  const clearFilter = (field) => removeFilter(field, null, 'any');

  const updateDirectFilter = (option) => {
    if (option.selected) {
      onRemove(option.value);
      return;
    }

    clearFilter(COUNTRIES_FIELD);
    clearFilter(TRANSNATIONAL_REGION_FIELD);
    onSelect(option.value);
  };

  const updateChildFilter = (field, option) => {
    if (option.selected) {
      removeFilter(field, option.value, 'any');
      return;
    }

    clearFilter(CHARACTERISATION_FIELD);
    if (isMapView) clearFilter(TRANSNATIONAL_REGION_FIELD);
    addFilter(field, option.value, 'any');
  };

  return (
    <fieldset
      className={`sui-facet searchlib-multiterm-facet navigator-geographic-facet ${className}`}
    >
      <div className="navigator-geographic-facet-heading">
        <Popup
          className="compare-criteria-popup navigator-geographic-facet-popup"
          content={geographicCoverageDescription}
          position="top left"
          trigger={
            <button
              type="button"
              className="info-tooltip"
              aria-label={geographicCoverageDescription}
            >
              <Icon className="ri-information-line" aria-hidden="true" />
            </button>
          }
        />
      </div>
      {!isMapView && (
        <div className="sui-multi-checkbox-facet navigator-geographic-facet-direct-options">
          {options.map((option) => {
            const directOption = {
              ...option,
              selected:
                option.selected || selectedDirectValues.includes(option.value),
            };

            return (
              <FacetOption
                key={valueAsText(option.value)}
                field={CHARACTERISATION_FIELD}
                option={directOption}
                onChange={updateDirectFilter}
              />
            );
          })}
        </div>
      )}
      <ExpandableFacetGroup
        defaultOpen={isMapView}
        field={COUNTRIES_FIELD}
        id="navigator-geographic-countries"
        label={intl.formatMessage(countriesLabel)}
        emptyMessage={intl.formatMessage(messages.noOptionsAvailable)}
        options={countryOptions}
        onChange={(option) => updateChildFilter(COUNTRIES_FIELD, option)}
      />
      {!isMapView && (
        <ExpandableFacetGroup
          field={TRANSNATIONAL_REGION_FIELD}
          id="navigator-geographic-transnational-regions"
          label={intl.formatMessage(transnationalRegionsLabel)}
          emptyMessage={intl.formatMessage(messages.noOptionsAvailable)}
          options={transnationalOptions}
          onChange={(option) =>
            updateChildFilter(TRANSNATIONAL_REGION_FIELD, option)
          }
        />
      )}
      <NavigatorActiveFilters
        fields={[
          CHARACTERISATION_FIELD,
          TRANSNATIONAL_REGION_FIELD,
          COUNTRIES_FIELD,
        ]}
        filters={filters}
        onRemove={(field, value, type) => removeFilter(field, value, type)}
      />
    </fieldset>
  );
};

export default NavigatorGeographicCoverageFacet;
