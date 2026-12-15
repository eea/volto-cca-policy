import zoomSVG from '@plone/volto/icons/zoom.svg';
import FilterAceContentEdit from './FilterAceContentEdit';
import FilterAceContentView from './FilterAceContentView';

export default function installBlock(config) {
  config.blocks.blocksConfig.filterAceContent = {
    id: 'filterAceContent',
    title: 'Filter AceContent',
    icon: zoomSVG,
    group: 'site',
    view: FilterAceContentView,
    edit: FilterAceContentEdit,
    sidebarTab: 1,
    security: {
      addPermission: [],
      view: [],
    },
    variations: [
      {
        id: 'simpleListing',
        title: 'Listing',
        isDefault: true,
        fullobjects: true,
      },
      {
        id: 'simpleCards',
        title: 'Cards',
        isDefault: false,
        fullobjects: true,
      },
    ],
    restricted: false,
  };

  return config;
}
