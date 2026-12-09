import React from 'react'
import { render } from '@testing-library/react'
import { RadioGroup } from 'ho-react-components';

const checkedInputs = container => Array.from(container.querySelectorAll('input')).filter(i => i.checked);

describe('RadioGroup', () => {

  it('renders radio buttons', () => {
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
        label: 'three',
        value: 3,
        reveal: <p className="revealed">Hello</p>
      }
    ];
    const { container } = render(<RadioGroup
      label="test"
      name="date"
      options={options}
      value={2}
    />);
    expect(container.querySelectorAll('input[type="radio"]')).toHaveLength(3);
    expect(checkedInputs(container)).toHaveLength(1);
    expect(checkedInputs(container)[0].value).toEqual('2');
  });

  it('should not render reveals if `initialHideReveals` is true', () => {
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
        label: 'three',
        value: 3,
        reveal: <p className="revealed">Hello</p>
      }
    ];
    const { container } = render(<RadioGroup
      label="test"
      name="date"
      options={options}
      value={1}
      initialHideReveals={true}
    />);
    expect(container.querySelectorAll('.govuk-reveal')).toHaveLength(0);
    expect(container.querySelectorAll('p.revealed')).toHaveLength(0);
  });

  it('should render reveals if `initialHideReveals` is false', () => {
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
        label: 'three',
        value: 3,
        reveal: <p className="revealed">Hello</p>
      }
    ];
    const { container } = render(<RadioGroup
      label="test"
      name="date"
      options={options}
      value={1}
      initialHideReveals={false}
    />);
    expect(container.querySelectorAll('.govuk-reveal')).toHaveLength(1);
    expect(container.querySelectorAll('p.revealed')).toHaveLength(1);
  });

});
