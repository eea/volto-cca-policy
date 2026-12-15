import worldSVG from '@plone/volto/icons/world.svg';
import CaseStudyExplorerEdit from './CaseStudyExplorerEdit';
import CaseStudyExplorerView from './CaseStudyExplorerView';

export default function installCaseStudyExplorerBlock(config) {
  config.blocks.blocksConfig.caseStudyExplorer = {
    id: 'caseStudyExplorer',
    title: 'Case Study Explorer',
    icon: worldSVG,
    group: 'site',
    edit: CaseStudyExplorerEdit,
    view: CaseStudyExplorerView,
    sidebarTab: 1,
    security: {
      addPermission: [],
      view: [],
    },
    restricted: false,
  };

  return config;
}
