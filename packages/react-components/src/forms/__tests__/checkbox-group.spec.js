import React from 'react';
import { render } from '@testing-library/react';
import { CheckboxGroup } from 'ho-react-components';

const EXAMPLE_OPTIONS = [
  {
    label: 'one',
    value: 1
  },
  {
    label: 'two',
    value: 2
  },
  {
    label: 'three',
    value: 3,
    reveal: <p className="revealed">Hello</p>
  }
];
const checkedInputs = container => Array.from(container.querySelectorAll('input')).filter(i => i.checked);

describe('CheckboxGroup', () => {

  it('renders checkboxes', () => {
    const { container } = render(<CheckboxGroup
      label="test"
      name="date"
      options={EXAMPLE_OPTIONS}
      value={[ 1, 2 ]}
    />);
    expect(container.querySelectorAll('input[type="checkbox"]')).toHaveLength(3);
    expect(checkedInputs(container)).toHaveLength(2);
    expect(checkedInputs(container)[0].value).toEqual('1');
    expect(checkedInputs(container)[1].value).toEqual('2');
  });

  it('should not render reveals if `initialHideReveals` is true', () => {
    const { container } = render(<CheckboxGroup
      label="test"
      name="date"
      options={EXAMPLE_OPTIONS}
      value={1}
      initialHideReveals={true}
    />);
    expect(container.querySelectorAll('.govuk-reveal')).toHaveLength(0);
    expect(container.querySelectorAll('p.revealed')).toHaveLength(0);
  });

  it('should render reveals if `initialHideReveals` is false', () => {
    const { container } = render(<CheckboxGroup
      label="test"
      name="date"
      options={EXAMPLE_OPTIONS}
      value={1}
      initialHideReveals={false}
    />);
    expect(container.querySelectorAll('.govuk-reveal')).toHaveLength(1);
    expect(container.querySelectorAll('p.revealed')).toHaveLength(1);
  });

  it('should render a divider', () => {
    const options = [
      {
        label: 'one',
        value: 1
      },
      {
        label: 'two',
        value: 2
      },
      {
        id: 'divider',
        divider: 'or'},
      {
        label: 'three',
        value: 3,
      }
    ];
    const { container } = render(<CheckboxGroup
        label="test"
        name="date"
        options={options}
        value={1}
        initialHideReveals={false}
    />);
    expect(container.querySelectorAll('.govuk-checkboxes__divider')).toHaveLength(1);
    expect(container.querySelector('.govuk-checkboxes__divider').textContent).toEqual('or');
  })

  it('should render a divider with a long name and custom class', () => {
    const options = [
      {
        label: 'one',
        value: 1
      },
      {
        label: 'two',
        value: 2
      },
      {
        id: 'divider',
        divider: 'Or select each that applies:',
        className: 'govuk-checkboxes__divider govuk-checkboxes__divider-wide'
      },
      {
        label: 'three',
        value: 3,
      }
    ];
    const { container } = render(<CheckboxGroup
        label="test"
        name="date"
        options={options}
        value={1}
        initialHideReveals={false}
    />);
    expect(container.querySelectorAll('.govuk-checkboxes__divider-wide')).toHaveLength(1);
    expect(container.querySelector('.govuk-checkboxes__divider-wide').textContent).toEqual('Or select each that applies:');
  })

  it('renders a default hint wrapper', () => {
    const { container } = render(<CheckboxGroup
        label="test"
        name="date"
        options={[
          {
            label: 'one',
            value: 1,
            ['aria-describedby']: 'date-hint',
          }
        ]}
        value={1}
        hint='Hint in a span'
    />);

    expect(container.querySelector('span#date-hint.govuk-hint').textContent).toEqual('Hint in a span');
  })

  it('should render a custom hint wrapper', () => {
    const { container } = render(<CheckboxGroup
        label="test"
        name="date"
        options={[
          {
            label: 'one',
            value: 1,
            ['aria-describedby']: 'date-hint',
          }
        ]}
        value={1}
        hint={<p>Hint in a paragraph</p>}
        hintWrapper={({id, children}) => <div id={id}>{children}</div>}
    />);

    expect(container.querySelector('div#date-hint > p').textContent).toEqual('Hint in a paragraph');
  })

});
