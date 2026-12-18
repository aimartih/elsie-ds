import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Table, StatusCell, type Column, type QCStatus } from './Table';

type Sample = { id: string; name: string; dcc: string; status: QCStatus };

const data: Sample[] = [
  { id: '1', name: 'Sample 001', dcc: 'DCC00000001.dcc', status: 'FAIL' },
  { id: '2', name: 'Sample 002', dcc: 'DCC00000002.dcc', status: 'FAIL' },
  { id: '3', name: 'Sample 003', dcc: 'DCC00000003.dcc', status: 'FAIL' },
  { id: '4', name: 'Sample 004', dcc: 'DCC00000004.dcc', status: 'CAUTION' },
  { id: '5', name: 'Sample 005', dcc: 'DCC00000005.dcc', status: 'PASS' },
  { id: '6', name: 'Sample 006', dcc: 'DCC00000006.dcc', status: 'PASS' },
];

const columns: Column<Sample>[] = [
  { key: 'name', header: 'Sample Name', render: (r) => r.name },
  { key: 'dcc', header: 'DCC File', render: (r) => r.dcc },
  { key: 'status', header: 'QC Status', render: (r) => <StatusCell status={r.status} /> },
];

const meta: Meta<typeof Table<Sample>> = {
  title: 'Components/Table',
  component: Table,
  parameters: { layout: 'padded' },
};
export default meta;

type Story = StoryObj<typeof Table<Sample>>;

export const Default: Story = {
  render: () => {
    const [selected, setSelected] = useState<string[]>(['1', '2', '3']);
    return (
      <Table
        columns={columns}
        data={data}
        getRowId={(r) => r.id}
        selectable
        selectionVariant="danger"
        selectAllLabel="Remove"
        selectedIds={selected}
        onToggleRow={(id) =>
          setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
        }
        onToggleAll={(all) => setSelected(all ? data.map((r) => r.id) : [])}
      />
    );
  },
};
