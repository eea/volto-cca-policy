import installMainSearch from './cca/config';
import installHealthSearch from './health_observatory/config-health';
import installNavigatorCatalogueSearch from './navigator_catalogue/config';
import installNavigatorGuideSearch from './navigator_guide/config';

const extraQueryParams = {
  text_fields: [
    'title^4',
    'subject^1.5',
    'description^1.5',
    'all_fields_for_freetext',
  ],
  functions: [
    {
      exp: {
        'issued.date': {
          offset: '1800d',
          scale: '3600d',
        },
      },
    },
  ],
  score_mode: 'sum',
};

const applyConfig = (config) => {
  config.settings.searchlib = [
    installMainSearch,
    installHealthSearch,
    installNavigatorCatalogueSearch,
    installNavigatorGuideSearch,
  ].reduce((acc, cur) => cur(acc), config.settings.searchlib);

  const searchui = config.settings.searchlib.searchui;
  searchui.ccaSearch.extraQueryParams = extraQueryParams;
  searchui.ccaHealthSearch.extraQueryParams = extraQueryParams;
  searchui.navigatorCatalogueSearch.extraQueryParams = extraQueryParams;
  searchui.navigatorGuideSearch.extraQueryParams = extraQueryParams;

  return config;
};
export default applyConfig;
