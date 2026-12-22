import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tooltip } from './Tooltip';

const meta: Meta<typeof Tooltip> = {
  title: 'Components/Tooltip',
  component: Tooltip,
  parameters: { layout: 'centered' },
};
export default meta;

type Story = StoryObj<typeof Tooltip>;

const blurb =
  'Shows the frequency and total count for each sample in the selected time window — the last 90, 60 or 30 days, or all available data.';

export const Label: Story = {
  render: () => <Tooltip>Sequence coverage: 98.2%</Tooltip>,
};

export const BodyOnly: Story = {
  render: () => <Tooltip variant="body">{blurb}</Tooltip>,
};

export const TitleAndBody: Story = {
  render: () => <Tooltip title="Sequence Coverage">{blurb}</Tooltip>,
};

export const TitleAndFields: Story = {
  render: () => (
    <Tooltip
      title="Percent Sequence"
      fields={[
        { label: '% Seq 90d', value: '73.884' },
        { label: '% Seq 60d', value: '75.495' },
        { label: '% Seq 30d', value: '41.462' },
        { label: '% Seq All', value: '26.065%' },
      ]}
    />
  ),
};

export const WithLegend: Story = {
  render: () => (
    <Tooltip
      title="Collection Site"
      titleSwatch="var(--color-yellow-500)"
      fields={[
        { label: 'Sample Location', value: 'Treatment plant' },
        { label: 'Jurisdiction', value: 'Statewide' },
        { label: 'County', value: 'Example County' },
        { label: 'Population Served', value: '2,200,000' },
        { label: 'First Sampling Date', value: '2022-08-07' },
      ]}
      legend={[
        { color: 'var(--color-yellow-500)', label: 'Lineage A', value: '90%' },
        { color: 'var(--color-blue-500)', label: 'Lineage B', value: '9%' },
        { color: 'var(--color-violet-500)', label: 'Lineage C', value: '1%' },
      ]}
    />
  ),
};

export const PlacementBottom: Story = {
  render: () => (
    <Tooltip placement="bottom" title="Sequence Coverage">
      {blurb}
    </Tooltip>
  ),
};
