import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox } from './Checkbox';

const meta: Meta<typeof Checkbox> = {
  title: 'Components/Checkbox',
  component: Checkbox,
  args: { label: 'Accept', variant: 'default', onChange: () => {} },
  argTypes: {
    variant: { control: 'inline-radio', options: ['default', 'danger'] },
    checked: { control: 'boolean' },
    indeterminate: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
};
export default meta;

type Story = StoryObj<typeof Checkbox>;

export const Default: Story = {};
export const Checked: Story = { args: { checked: true } };
export const Indeterminate: Story = { args: { indeterminate: true } };
export const Danger: Story = { args: { variant: 'danger', checked: true, label: 'Remove' } };
export const Disabled: Story = { args: { disabled: true } };
