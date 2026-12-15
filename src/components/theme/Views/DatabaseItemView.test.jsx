import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import configureStore from 'redux-mock-store';
import '@testing-library/jest-dom';
import { Provider } from 'react-intl-redux';
import DatabaseItemView from './DatabaseItemView';
import renderer from 'react-test-renderer';
import config from '@plone/volto/registry';

config.blocks = {
  blocksConfig: {
    title: {
      view: () => <div>Title Block Component</div>,
    },
  },
};

const mockStore = configureStore();

const baseContent = {
  title: 'My DatabaseItemView',
  long_description: {
    'content-type': null,
    data: '<p>Nam commodo suscipit quam. Praesent egestas neque eu enim. Quisque rutrum.</p>',
    encoding: 'utf-8',
  },
  publication_date: '2022-06-24',
  geochars:
    '{\r\n "geoElements":{"element":"GLOBAL",\r\n "macrotrans":null,"biotrans":null,"countries":[],\r\n "subnational":[],"city":""}}',
  keywords: ['keyword 1', 'keyword 2'],
  websites: ['https://example.org/'],
  contributions: [
    {
      title: 'Contributor 1',
      url: '/contributor-1',
    },
    {
      title: 'Contributor 2',
      url: '/contributor-2',
    },
  ],
};

const visualizationEmbedCode =
  '<div class="flourish-embed" data-src="visualisation/12345"></div>';

const getVisualization = (overrides = {}) => ({
  title: '',
  description: '',
  embed_code: visualizationEmbedCode,
  height: '',
  full_width: false,
  ...overrides,
});

const renderDatabaseItemView = (content = baseContent) => {
  const store = mockStore({
    userSession: { token: '1234' },
    intl: {
      locale: 'en',
      messages: {},
    },
  });

  return renderer.create(
    <Provider store={store}>
      <MemoryRouter>
        <DatabaseItemView content={content} />
      </MemoryRouter>
    </Provider>,
  );
};

const findColumnByClassName = (component, className) =>
  component.root.findAll(
    (node) =>
      typeof node.props.className === 'string' &&
      node.props.className.includes(className),
  )[0];

jest.mock('semantic-ui-react', () => ({
  ...jest.requireActual('semantic-ui-react'),
}));

jest.mock('@eeacms/volto-embed', () => {
  return {
    PrivacyProtection: jest.fn(({ children }) => <div>{children}</div>),
  };
});

describe('DatabaseItemView', () => {
  it('should render the component', () => {
    const component = renderDatabaseItemView();
    const output = JSON.stringify(component.toJSON());

    expect(output).toContain('db-item-view');
    expect(output).toContain('https://example.org/');
    expect(output).toContain('/contributor-1');
    expect(output).toContain('Contributor 1');
    expect(output).toContain('/contributor-2');
    expect(output).toContain('Contributor 2');
  });

  it('renders the visualizations field in the left column by default', () => {
    const component = renderDatabaseItemView({
      ...baseContent,
      visualizations: [getVisualization()],
    });
    const colLeft = findColumnByClassName(component, 'col-left');
    const fullWidthColumns = component.root.findAll(
      (node) => node.props.computer === 12,
    );

    expect(colLeft.findAllByType('iframe')).toHaveLength(1);
    expect(component.root.findByType('iframe').props.src).toBe(
      'https://flo.uri.sh/visualisation/12345/embed',
    );
    expect(fullWidthColumns).toHaveLength(0);
  });

  it('renders the visualizations field full width when enabled', () => {
    const component = renderDatabaseItemView({
      ...baseContent,
      visualizations: [getVisualization({ full_width: true })],
    });
    const colLeft = findColumnByClassName(component, 'col-left');
    const fullWidthColumn = component.root.findAll(
      (node) => node.props.computer === 12,
    )[0];

    expect(colLeft.findAllByType('iframe')).toHaveLength(0);
    expect(fullWidthColumn.findAllByType('iframe')).toHaveLength(1);
  });

  it('renders visualization descriptions', () => {
    const component = renderDatabaseItemView({
      ...baseContent,
      visualizations: [
        getVisualization({ description: 'Visualization summary text.' }),
      ],
    });

    expect(
      component.root.findByProps({
        className: 'visualization-description',
      }).children,
    ).toEqual(['Visualization summary text.']);
  });

  it('preserves visualization order when full-width and column items are mixed', () => {
    const component = renderDatabaseItemView({
      ...baseContent,
      visualizations: [
        getVisualization({ title: 'First', full_width: true }),
        getVisualization({ title: 'Second' }),
        getVisualization({ title: 'Third', full_width: true }),
      ],
    });

    const headings = component.root
      .findAllByType('h2')
      .map((heading) => heading.children.join(''))
      .filter((title) => ['First', 'Second', 'Third'].includes(title));

    expect(headings).toEqual(['First', 'Second', 'Third']);
  });

  it('does not render a visualization when the visualizations field is empty', () => {
    const component = renderDatabaseItemView({
      ...baseContent,
      visualizations: [],
    });

    expect(component.root.findAllByType('iframe')).toHaveLength(0);
    const fullWidthColumns = component.root.findAll(
      (node) => node.props.computer === 12,
    );
    expect(fullWidthColumns).toHaveLength(0);
  });
});
