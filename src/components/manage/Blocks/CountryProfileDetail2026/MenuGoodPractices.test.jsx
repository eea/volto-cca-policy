import React from 'react';
import { render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import MenuGoodPractices from './MenuGoodPractices';

jest.mock('semantic-ui-react', () => ({
  Tab: ({ panes }) => (
    <div>
      {panes.map((pane) => (
        <section key={pane.menuItem} aria-label={pane.menuItem}>
          <h3>{pane.menuItem}</h3>
          {pane.render()}
        </section>
      ))}
    </div>
  ),
}));

describe('MenuGoodPractices', () => {
  const national = {
    BiogeophysicalCharacteristics: '<p>National biogeophysical text</p>',
    DemographicSituation: '<p>National demographic text</p>',
    EconomicInfrastructuralSituation: '<p>National economic text</p>',
  };
  const cooperation = {
    DescribeSynergiesAdaptation: '<p>International cooperation text</p>',
    DescribeDetailShareInformation: '<p>Science cooperation text</p>',
    DescribeDetailCooperationEnhance: '<p>Policy cooperation text</p>',
  };

  it('renders cooperation fields as HTML in the corresponding tabs', () => {
    const { container } = render(
      <MenuGoodPractices
        dataJson={JSON.stringify({
          National_Circumstances: national,
          Cooperation_Experience: cooperation,
        })}
      />,
    );

    const tabs = [
      ['International frameworks', 'International cooperation text'],
      ['Science', 'Science cooperation text'],
      ['Policy', 'Policy cooperation text'],
    ];
    tabs.forEach(([label, text]) => {
      const tab = screen.getByRole('region', { name: label });
      expect(within(tab).getByText(text).tagName).toBe('P');
      expect(container.innerHTML).toContain(`<p>${text}</p>`);
    });

    expect(container.innerHTML).toContain('<p>');
    expect(container.innerHTML).not.toContain('&lt;p&gt;');
    expect(container.textContent).not.toContain('National biogeophysical');
    expect(container.textContent).not.toContain('National demographic');
    expect(container.textContent).not.toContain('National economic');
  });

  it('renders cooperation tabs when national circumstances are absent', () => {
    render(
      <MenuGoodPractices
        dataJson={JSON.stringify({ Cooperation_Experience: cooperation })}
      />,
    );

    expect(
      screen.getByText('International cooperation text'),
    ).toBeInTheDocument();
    expect(screen.getByText('Science cooperation text')).toBeInTheDocument();
    expect(screen.getByText('Policy cooperation text')).toBeInTheDocument();
  });

  it('does not show national circumstances when cooperation data is absent', () => {
    const { container } = render(
      <MenuGoodPractices
        dataJson={JSON.stringify({
          National_Circumstances: national,
          Cooperation_Experience: null,
        })}
      />,
    );

    expect(
      screen.queryByText('International frameworks'),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('Science')).not.toBeInTheDocument();
    expect(screen.queryByText('Policy')).not.toBeInTheDocument();
    expect(container.textContent).not.toContain('National biogeophysical');
  });
});
