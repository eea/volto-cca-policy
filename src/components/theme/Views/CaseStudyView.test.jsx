import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import configureStore from 'redux-mock-store';
import '@testing-library/jest-dom';
import { Provider } from 'react-intl-redux';
import CaseStudyView from './CaseStudyView';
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

jest.mock('semantic-ui-react', () => ({
  ...jest.requireActual('semantic-ui-react'),
}));

describe('CaseStudyView', () => {
  it('should render the component', () => {
    const content = {
      title: 'CaseStudyView',
      cca_gallery: [],
      cca_published: '2022-06-24T12:52:50+00:00',
      geochars:
        '{\r\n "geoElements":{"element":"GLOBAL",\r\n "macrotrans":null,"biotrans":null,"countries":[],\r\n "subnational":[],"city":""}}',
    };

    const store = mockStore({
      userSession: { token: '1234' },
      intl: {
        locale: 'en',
        messages: {},
      },
    });

    const component = renderer.create(
      <Provider store={store}>
        <MemoryRouter>
          <CaseStudyView content={content} />
        </MemoryRouter>
      </Provider>,
    );

    expect(
      component.root.findByProps({
        className: 'db-item-view case-study-view',
      }),
    ).toBeDefined();
    expect(
      component.root.findAll(
        (node) =>
          node.type === 'div' &&
          node.children.includes('Title Block Component'),
      ),
    ).toHaveLength(1);
    expect(
      component.root.findByProps({
        href: 'mailto:climate.adapt@eea.europa.eu',
      }),
    ).toBeDefined();
    expect(
      component.root.findByProps({ className: 'adaptation-details' }),
    ).toBeDefined();
  });
});
