import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Table, StatusCell, type Column, type QCStatus } from './Table';

type Sample = { id: string; name: string; dcc: string; status: QCStatus };

// One page of sample data (15 rows = the default page size).
const STATUSES: QCStatus[] = [
  'FAIL', 'FAIL', 'FAIL', 'CAUTION', 'PASS', 'PASS', 'PASS', 'PASS',
  'CAUTION', 'PASS', 'PASS', 'PASS', 'CAUTION', 'PASS', 'PASS',
];

const data: Sample[] = STATUSES.map((status, i) => ({
  id: String(i + 1),
  name: `Sample ${String(i + 1).padStart(3, '0')}`,
  dcc: `DCC${String(i + 1).padStart(8, '0')}.dcc`,
  status,
}));

const columns: Column<Sample>[] = [
  { key: 'name', header: 'Sample Name', render: (r) => r.name },
  { key: 'dcc', header: 'DCC File', render: (r) => r.dcc },
  {
    key: 'status',
    header: 'QC Status',
    cellClassName: 'table__col--status',
    render: (r) => <StatusCell status={r.status} />,
  },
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
