import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';

import TagOverflowPopup from './TagOverflowPopup';

describe('TagOverflowPopup', () => {
  it('renders nothing when there are no overflow items', () => {
    const { container } = render(<TagOverflowPopup items={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('renders an accessible trigger with the overflow count', () => {
    render(
      <TagOverflowPopup
        items={['Flooding', 'Drought']}
        className="metadata-tag metadata-tag-more"
        ariaLabel="Additional hazards"
        title="Show additional hazards"
      />,
    );

    const trigger = screen.getByRole('button', {
      name: 'Additional hazards',
    });

    expect(trigger).toHaveTextContent('+ 2');
    expect(trigger).toHaveClass('metadata-tag', 'metadata-tag-more');
    expect(trigger).toHaveAttribute('title', 'Show additional hazards');
  });

  it('shows every overflow item in a list on hover', async () => {
    render(
      <TagOverflowPopup
        items={['Flooding', 'Drought']}
        ariaLabel="Additional hazards"
      />,
    );

    expect(screen.queryByText('Flooding')).not.toBeInTheDocument();

    fireEvent.mouseOver(
      screen.getByRole('button', { name: 'Additional hazards' }),
    );

    expect(await screen.findByText('Flooding')).toBeInTheDocument();
    expect(screen.getByText('Drought')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });
});
