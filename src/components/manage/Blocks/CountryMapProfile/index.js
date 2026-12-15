import worldSVG from '@plone/volto/icons/world.svg';
import Edit from './Edit';
import View from './OLView';

export default function installCountryMapProfile(config) {
  config.blocks.blocksConfig.countryMapProfile = {
    id: 'countryMapProfile',
    title: 'Country Map Profile',
    icon: worldSVG,
    group: 'site',
    edit: Edit,
    view: View,
    sidebarTab: 1,
    security: {
      addPermission: [],
      view: [],
    },
    restricted: false,
  };

  return config;
}
