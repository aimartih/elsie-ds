import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { TableToolbar } from './Toolbar';

const meta: Meta<typeof TableToolbar> = {
  title: 'Components/TableToolbar',
  component: TableToolbar,
  parameters: { layout: 'padded' },
};
export default meta;

type Story = StoryObj<typeof TableToolbar>;

export const Default: Story = {
  render: () => {
    const [pressed, setPressed] = useState(false);
    return (
      <TableToolbar
        filterPlaceholder="Filter samples…"
        filterLabel="Filter samples"
        onFilter={() => {}}
        selectAll={{
          label: 'Select All Samples (100)',
          pressed,
          onToggle: () => setPressed((p) => !p),
        }}
      />
    );
  },
};
