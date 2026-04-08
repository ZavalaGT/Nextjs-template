import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SubmitButton } from '@/components/form-fields/submit-button';

describe('SubmitButton', () => {
  it('should render children when not loading', () => {
    render(<SubmitButton>Submit</SubmitButton>);

    expect(screen.getByRole('button', { name: 'Submit' })).toBeInTheDocument();
  });

  it('should render loading text when loading', () => {
    render(
      <SubmitButton isLoading loadingText="Submitting...">
        Submit
      </SubmitButton>,
    );

    expect(screen.getByText('Submitting...')).toBeInTheDocument();
    expect(screen.queryByText('Submit')).not.toBeInTheDocument();
  });

  it('should render default loading text when no loadingText provided', () => {
    render(<SubmitButton isLoading>Submit</SubmitButton>);

    expect(screen.getByText('Cargando...')).toBeInTheDocument();
  });

  it('should be disabled when loading', () => {
    render(<SubmitButton isLoading>Submit</SubmitButton>);

    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('should be disabled when disabled prop is true', () => {
    render(<SubmitButton disabled>Submit</SubmitButton>);

    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('should not be disabled when not loading and not disabled', () => {
    render(<SubmitButton>Submit</SubmitButton>);

    expect(screen.getByRole('button')).not.toBeDisabled();
  });

  it('should have type submit', () => {
    render(<SubmitButton>Submit</SubmitButton>);

    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });

  it('should apply default className w-full', () => {
    render(<SubmitButton>Submit</SubmitButton>);

    expect(screen.getByRole('button')).toHaveClass('w-full');
  });

  it('should apply custom className', () => {
    render(<SubmitButton className="custom-class">Submit</SubmitButton>);

    expect(screen.getByRole('button')).toHaveClass('custom-class');
  });

  it('should show spinner icon when loading', () => {
    render(<SubmitButton isLoading>Submit</SubmitButton>);

    // Loader2 icon should be present
    const button = screen.getByRole('button');
    const svg = button.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveClass('animate-spin');
  });
});
