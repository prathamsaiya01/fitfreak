import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import type { WeeklyData } from '@/types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: 'rgba(10, 10, 15, 0.9)',
      borderColor: 'rgba(50, 255, 126, 0.3)',
      borderWidth: 1,
      padding: 12,
      titleColor: '#32FF7E',
      bodyColor: '#fff',
      callbacks: {
        label: (ctx: { parsed: { y: number | null } }) => `${(ctx.parsed.y ?? 0).toLocaleString()} steps`,
      },
    },
  },
  scales: {
    x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.5)' } },
    y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: 'rgba(255,255,255,0.5)' } },
  },
};

export function WeeklyActivityChart({ data }: { data: WeeklyData[] }) {
  const chartData = {
    labels: data.map((entry) => entry.day),
    datasets: [
      {
        label: 'Steps',
        data: data.map((entry) => entry.steps),
        backgroundColor: (ctx: { chart: { ctx: CanvasRenderingContext2D } }) => {
          const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, 300);
          gradient.addColorStop(0, 'rgba(50, 255, 126, 0.6)');
          gradient.addColorStop(1, 'rgba(50, 255, 126, 0.05)');
          return gradient;
        },
        borderColor: '#32FF7E',
        borderWidth: 2,
        borderRadius: 8,
        borderSkew: true,
      },
    ],
  };

  return <Bar data={chartData} options={chartOptions} />;
}
