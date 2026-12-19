import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from './input-otp';

import preview from '#.storybook/preview';

/**
 * The root is a discriminated union (`render` or `children`), so the meta
 * exposes only the plain field props and each render function reads them
 * explicitly.
 */
const meta = preview
  .type<{
    args: {
      maxLength?: number;
      disabled?: boolean;
      pattern?: string;
      containerClassName?: string;
    };
  }>()
  .meta({
    title: 'Components/Input OTP',
    component: InputOTP,
    subcomponents: { InputOTPGroup, InputOTPSlot, InputOTPSeparator },
    tags: ['autodocs'],
    parameters: {
      docs: {
        description: {
          component:
            'A one-time-code field split into visible slots. Paste works, and the underlying input keeps mobile numeric keyboards and password managers working.',
        },
      },
    },
    argTypes: {
      maxLength: {
        control: { type: 'number', min: 1, max: 8 },
        description: 'Number of digits.',
        table: { category: 'Behaviour' },
      },
      disabled: { control: 'boolean', table: { category: 'State' } },
      pattern: {
        control: 'text',
        description: 'Regex the value must match, e.g. `^[0-9]+$`.',
        table: { category: 'Validation' },
      },
      containerClassName: { control: 'text', table: { category: 'Styling' } },
    },
    args: { maxLength: 6, disabled: false, children: null },
  });

export const Default = meta.story({
  // The one composition Chromatic snapshots for this component.
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => (
    <InputOTP
      aria-label="Verification code"
      maxLength={Number(args.maxLength)}
      disabled={Boolean(args.disabled)}
      pattern={args.pattern}
      containerClassName={args.containerClassName}
    >
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        <InputOTPSlot index={3} />
        <InputOTPSlot index={4} />
        <InputOTPSlot index={5} />
      </InputOTPGroup>
    </InputOTP>
  ),
});

export const FourDigits = meta.story({
  parameters: { controls: { disable: true } },
  render: () => (
    <InputOTP aria-label="Verification code" maxLength={4}>
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
        <InputOTPSlot index={3} />
      </InputOTPGroup>
    </InputOTP>
  ),
});

/** `InputOTPSeparator` is decorative; it takes no props, so it has no controls. */
export const WithSeparator = meta.story({
  parameters: { controls: { disable: true } },
  render: () => (
    <InputOTP aria-label="Gift card code" maxLength={8}>
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
        <InputOTPSlot index={3} />
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        <InputOTPSlot index={4} />
        <InputOTPSlot index={5} />
        <InputOTPSlot index={6} />
        <InputOTPSlot index={7} />
      </InputOTPGroup>
    </InputOTP>
  ),
});

/** A `pattern` is the only validation the field does itself; letters are rejected here. */
export const Alphanumeric = meta.story({
  args: { pattern: '^[A-Z0-9]+$', maxLength: 6 },
  render: Default.input.render,
});

/** An invalid code is two attributes: `aria-invalid` on the field, and the message below. */
export const Invalid = meta.story({
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col gap-2">
      <InputOTP aria-label="Verification code" maxLength={6} defaultValue="000000" aria-invalid>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
      <p className="text-sm font-bold text-destructive">That code is expired.</p>
    </div>
  ),
});

export const Disabled = meta.story({
  args: { disabled: true },
  render: Default.input.render,
});
