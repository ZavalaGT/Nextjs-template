import { zodResolver } from '@hookform/resolvers/zod';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FormProvider as Form, useForm } from 'react-hook-form';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { FormInputField } from '@/components/form-fields/form-input-field';
import { FormOTPField } from '@/components/form-fields/form-otp-field';
import { FormPasswordField } from '@/components/form-fields/form-password-field';

// Test schema
const testSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  code: z.string().length(6),
});

type TestFormData = z.infer<typeof testSchema>;

// Wrapper component for testing form fields
function FormWrapper({
  children,
  onSubmit = () => {},
}: {
  children: (form: ReturnType<typeof useForm<TestFormData>>) => React.ReactNode;
  onSubmit?: (data: TestFormData) => void;
}) {
  const form = useForm<TestFormData>({
    resolver: zodResolver(testSchema),
    defaultValues: {
      email: '',
      password: '',
      code: '',
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>{children(form)}</form>
    </Form>
  );
}

describe('FormInputField', () => {
  it('should render input with label', () => {
    render(
      <FormWrapper>
        {(form) => <FormInputField form={form} name="email" label="Email" />}
      </FormWrapper>,
    );

    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('should render input with placeholder', () => {
    render(
      <FormWrapper>
        {(form) => (
          <FormInputField
            form={form}
            name="email"
            label="Email"
            placeholder="Enter email"
          />
        )}
      </FormWrapper>,
    );

    expect(screen.getByPlaceholderText('Enter email')).toBeInTheDocument();
  });

  it('should render input with description', () => {
    render(
      <FormWrapper>
        {(form) => (
          <FormInputField
            form={form}
            name="email"
            label="Email"
            description="We will never share your email"
          />
        )}
      </FormWrapper>,
    );

    expect(screen.getByText('We will never share your email')).toBeInTheDocument();
  });

  it('should render input with correct type', () => {
    render(
      <FormWrapper>
        {(form) => <FormInputField form={form} name="email" label="Email" type="email" />}
      </FormWrapper>,
    );

    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
  });

  it('should be disabled when disabled prop is true', () => {
    render(
      <FormWrapper>
        {(form) => <FormInputField form={form} name="email" label="Email" disabled />}
      </FormWrapper>,
    );

    expect(screen.getByLabelText('Email')).toBeDisabled();
  });

  it('should accept user input', async () => {
    const user = userEvent.setup();

    render(
      <FormWrapper>
        {(form) => <FormInputField form={form} name="email" label="Email" />}
      </FormWrapper>,
    );

    const input = screen.getByLabelText('Email');
    await user.type(input, 'test@example.com');

    expect(input).toHaveValue('test@example.com');
  });
});

describe('FormPasswordField', () => {
  it('should render password input with label', () => {
    render(
      <FormWrapper>
        {(form) => <FormPasswordField form={form} name="password" label="Password" />}
      </FormWrapper>,
    );

    expect(screen.getByText('Password')).toBeInTheDocument();
    const input = screen.getByPlaceholderText('********');
    expect(input).toHaveAttribute('type', 'password');
  });

  it('should toggle password visibility when button clicked', async () => {
    const user = userEvent.setup();

    render(
      <FormWrapper>
        {(form) => <FormPasswordField form={form} name="password" label="Password" />}
      </FormWrapper>,
    );

    const input = screen.getByPlaceholderText('********');
    const toggleButton = screen.getByRole('button', { name: /mostrar contrasena/i });

    expect(input).toHaveAttribute('type', 'password');

    await user.click(toggleButton);
    expect(input).toHaveAttribute('type', 'text');

    await user.click(toggleButton);
    expect(input).toHaveAttribute('type', 'password');
  });

  it('should not show toggle when showToggle is false', () => {
    render(
      <FormWrapper>
        {(form) => (
          <FormPasswordField
            form={form}
            name="password"
            label="Password"
            showToggle={false}
          />
        )}
      </FormWrapper>,
    );

    expect(
      screen.queryByRole('button', { name: /mostrar contrasena/i }),
    ).not.toBeInTheDocument();
  });

  it('should render label action when provided', () => {
    render(
      <FormWrapper>
        {(form) => (
          <FormPasswordField
            form={form}
            name="password"
            label="Password"
            labelAction={<a href="/forgot">Forgot?</a>}
          />
        )}
      </FormWrapper>,
    );

    expect(screen.getByRole('link', { name: 'Forgot?' })).toBeInTheDocument();
  });

  it('should be disabled when disabled prop is true', () => {
    render(
      <FormWrapper>
        {(form) => (
          <FormPasswordField form={form} name="password" label="Password" disabled />
        )}
      </FormWrapper>,
    );

    const input = screen.getByPlaceholderText('********');
    expect(input).toBeDisabled();
    expect(screen.getByRole('button', { name: /mostrar contrasena/i })).toBeDisabled();
  });

  it('should have default placeholder', () => {
    render(
      <FormWrapper>
        {(form) => <FormPasswordField form={form} name="password" label="Password" />}
      </FormWrapper>,
    );

    expect(screen.getByPlaceholderText('********')).toBeInTheDocument();
  });
});

describe('FormOTPField', () => {
  it('should render OTP input with correct number of slots', () => {
    render(
      <FormWrapper>
        {(form) => <FormOTPField form={form} name="code" length={6} />}
      </FormWrapper>,
    );

    // Should have 6 OTP slots
    const slots = document.querySelectorAll('[data-slot="input-otp-slot"]');
    expect(slots).toHaveLength(6);
  });

  it('should render with custom length', () => {
    render(
      <FormWrapper>
        {(form) => <FormOTPField form={form} name="code" length={4} />}
      </FormWrapper>,
    );

    const slots = document.querySelectorAll('[data-slot="input-otp-slot"]');
    expect(slots).toHaveLength(4);
  });

  it('should render description when provided', () => {
    render(
      <FormWrapper>
        {(form) => (
          <FormOTPField
            form={form}
            name="code"
            description="Enter the code from your email"
          />
        )}
      </FormWrapper>,
    );

    expect(screen.getByText('Enter the code from your email')).toBeInTheDocument();
  });
});
