import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Select, type SelectOption } from './Select';

const options: SelectOption[] = [
  { value: '1', label: 'Item 1' },
  { value: '2', label: 'Item 2' },
  { value: '3', label: 'Item 3' },
  { value: '4', label: 'Item 4' },
  { value: '5', label: 'Item 5' },
];

const detailedOptions: SelectOption[] = [
  { value: 'bg',   label: 'Change background color', description: 'Lorem ipsum dolor sit amet consectetur adipiscing elit' },
  { value: 'fg',   label: 'Change foreground color', description: 'Lorem ipsum dolor sit amet consectetur adipiscing elit' },
  { value: 'text', label: 'Replace with new text',   description: 'Lorem ipsum dolor sit amet consectetur adipiscing elit' },
  { value: 'img',  label: 'Replace with image',      description: 'Lorem ipsum dolor sit amet consectetur adipiscing elit' },
];

const meta: Meta<typeof Select> = {
  title: 'Components/Select',
  component: Select,
};
export default meta;

type Story = StoryObj<typeof Select>;

export const Default: Story = {
  render: () => {
    const [value, setValue] = useState<string | null>('2');
    return <Select label="Simple Drop Down" options={options} value={value} onChange={setValue} />;
  },
};

export const Placeholder: Story = {
  render: () => {
    const [value, setValue] = useState<string | null>(null);
    return (
      <Select label="Region" placeholder="Select item" options={options} value={value} onChange={setValue} />
    );
  },
};

export const Detailed: Story = {
  render: () => {
    const [value, setValue] = useState<string | null>(null);
    return (
      <Select
        variant="detailed"
        label="Detailed Drop Down"
        placeholder="Select Item"
        options={detailedOptions}
        value={value}
        onChange={setValue}
      />
    );
  },
};