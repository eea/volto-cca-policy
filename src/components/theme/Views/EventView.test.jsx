import React from 'react';
import renderer from 'react-test-renderer';
import { Provider } from 'react-intl-redux';
import configureStore from 'redux-mock-store';
import EventView from './EventView';
import config from '@plone/volto/registry';

config.blocks = {
  blocksConfig: {
    title: {
      view: () => <div>Title Block Component</div>,
    },
  },
};

const mockStore = configureStore();

const store = mockStore({
  intl: {
    locale: 'en',
    messages: {},
  },
});

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: () => ({
    pathname: '/',
    hash: '',
    search: '',
    state: undefined,
  }),
}));

jest.mock('@plone/volto/helpers/Loadable/Loadable');
beforeAll(
  async () =>
    await require('@plone/volto/helpers/Loadable/Loadable').__setLoadables(),
);

const { settings } = config;

test('renders an event view component with all props', () => {
  const component = renderer.create(
    <Provider store={store}>
      <EventView
        content={{
          '@id': 'http://localhost:8080/Plone/my-page',
          title: 'Hello World!',
          description: 'Hi',
          text: {
            data: '<p>Hello World!</p>',
          },
          attendees: ['John Doe', 'Mario Rossi'],
          contact_email: 'test@example.com',
          contact_name: 'John Doe',
          contact_phone: '0123456789',
          end: '2019-06-24T15:20:00+00:00',
          event_url: 'https://www.example.com',
          location: 'Volto, Plone',
          open_end: false,
          recurrence: 'RRULE:FREQ=DAILY;INTERVAL=7;COUNT=7',
          start: '2019-06-23T15:20:00+00:00',
          subjects: ['Volto'],
          whole_day: false,
          blocks: {
            '6cc87646-cbd3-40ea-8b18-8a737b4ec803': {
              '@type': 'title',
              copyrightIcon: 'ri-copyright-line',
              styles: {},
            },
          },
          blocks_layout: {
            items: ['6cc87646-cbd3-40ea-8b18-8a737b4ec803'],
          },
        }}
      />
    </Provider>,
  );

  expect(
    component.root.findByProps({ className: 'cca-event-view' }),
  ).toBeDefined();
  expect(component.root.findByProps({ className: 'event-when' })).toBeDefined();
  expect(
    component.root.findByProps({ href: 'https://www.example.com' }),
  ).toBeDefined();
  expect(
    component.root.findByProps({
      href: 'http://localhost:8080/Plone/++api++/my-page/ics_view',
    }),
  ).toBeDefined();
  expect(
    component.root.findAll(
      (node) => node.type === 'div' && node.children.includes('Volto'),
    ),
  ).not.toHaveLength(0);
});

test('renders an event view component with only required props', () => {
  const component = renderer.create(
    <Provider store={store}>
      <EventView
        content={{
          '@id': 'http://localhost:8080/Plone/my-page',
          title: 'Hello World!',
          attendees: [],
          end: '2019-06-23T16:20:00+00:00',
          start: '2019-06-23T15:20:00+00:00',
          subjects: ['Volto'],
          blocks: {
            '6cc87646-cbd3-40ea-8b18-8a737b4ec803': {
              '@type': 'title',
              copyrightIcon: 'ri-copyright-line',
              styles: {},
            },
          },
          blocks_layout: {
            items: ['6cc87646-cbd3-40ea-8b18-8a737b4ec803'],
          },
        }}
      />
    </Provider>,
  );

  expect(
    component.root.findByProps({ className: 'event-when same-day' }),
  ).toBeDefined();
  expect(
    component.root.findAllByProps({ href: 'https://www.example.com' }),
  ).toHaveLength(0);
  expect(
    component.root.findByProps({
      title: 'Download this event in iCal format',
    }),
  ).toBeDefined();
});

test('renders internal text links using the configured API path', () => {
  const component = renderer.create(
    <Provider store={store}>
      <EventView
        content={{
          '@id': 'http://localhost:8080/Plone/my-page',
          title: 'Hello World!',
          attendees: [],
          end: '2019-06-23T16:20:00+00:00',
          start: '2019-06-23T15:20:00+00:00',
          subjects: ['Volto'],
          text: {
            data: `<p>Hello World!</p><p>This is an <a href="${settings.apiPath}/foo/bar">internal link</a> and a <a href="${settings.apiPath}/foo/baz">second link</a></p>`,
          },
          blocks: {
            '6cc87646-cbd3-40ea-8b18-8a737b4ec803': {
              '@type': 'title',
              copyrightIcon: 'ri-copyright-line',
              styles: {},
            },
            metadata: {
              '@type': 'metadataSection',
            },
          },
          blocks_layout: {
            items: ['6cc87646-cbd3-40ea-8b18-8a737b4ec803', 'metadata'],
          },
        }}
      />
    </Provider>,
  );

  const html = component.root.find(
    (node) => node.type === 'div' && node.props.className === 'content-text',
  ).props.dangerouslySetInnerHTML.__html;

  expect(html).toContain(`href="${settings.apiPath}/foo/bar"`);
  expect(html).toContain(`href="${settings.apiPath}/foo/baz"`);
  expect(html).not.toContain('/++api++/foo');
});
