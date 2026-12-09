import React from 'react'
import { render } from '@testing-library/react'
import { DateInput } from 'ho-react-components';

describe('DateInput', () => {

  it('should render three input fields', () => {
    const { container } = render(<DateInput label="test" name="date" />);
    expect(container.querySelectorAll('input')).toHaveLength(3);
    expect(container.querySelectorAll('input[name="date-day"]')).toHaveLength(1);
    expect(container.querySelectorAll('input[name="date-month"]')).toHaveLength(1);
    expect(container.querySelectorAll('input[name="date-day"]')).toHaveLength(1);
  });

  it('populates fields with date provided as `value`', () => {
    const { container } = render(<DateInput label="test" name="date" value="2017-06-28" />);
    expect(container.querySelector('input[name="date-day"]').value).toEqual('28');
    expect(container.querySelector('input[name="date-month"]').value).toEqual('06');
    expect(container.querySelector('input[name="date-year"]').value).toEqual('2017');
  });

  it('populates fields with a full ISO8601 date provided as `value`', () => {
    const { container } = render(<DateInput label="test" name="date" value="2017-06-28T17:53:12.456Z" />);
    expect(container.querySelector('input[name="date-day"]').value).toEqual('28');
    expect(container.querySelector('input[name="date-month"]').value).toEqual('06');
    expect(container.querySelector('input[name="date-year"]').value).toEqual('2017');
  });

});
