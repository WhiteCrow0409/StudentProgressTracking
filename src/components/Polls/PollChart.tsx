import React from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js'
import { Bar, Pie } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
)

interface Poll {
  id: string
  title: string
  type: 'choice' | 'number'
  poll_options: Array<{
    id: string
    text: string
  }>
}

interface PollResponse {
  option_id: string | null
  number_value: number | null
}

interface PollChartProps {
  poll: Poll
  responses: PollResponse[]
}

export function PollChart({ poll, responses }: PollChartProps) {
  if (poll.type === 'choice') {
    // Choice poll - Professional horizontal bar chart
    const optionCounts = poll.poll_options.reduce((acc, option) => {
      acc[option.id] = responses.filter(r => r.option_id === option.id).length
      return acc
    }, {} as Record<string, number>)

    const data = {
      labels: poll.poll_options.map(option => option.text),
      datasets: [
        {
          label: 'Responses',
          data: poll.poll_options.map(option => optionCounts[option.id]),
          backgroundColor: [
            'rgba(59, 130, 246, 0.8)',
            'rgba(139, 92, 246, 0.8)',
            'rgba(16, 185, 129, 0.8)',
            'rgba(245, 158, 11, 0.8)',
            'rgba(239, 68, 68, 0.8)',
            'rgba(168, 85, 247, 0.8)',
          ],
          borderColor: [
            'rgba(59, 130, 246, 1)',
            'rgba(139, 92, 246, 1)',
            'rgba(16, 185, 129, 1)',
            'rgba(245, 158, 11, 1)',
            'rgba(239, 68, 68, 1)',
            'rgba(168, 85, 247, 1)',
          ],
          borderWidth: 2,
          borderRadius: 8,
          barThickness: 32,
          maxBarThickness: 36,
        },
      ],
    }

    const options = {
      indexAxis: 'y' as const,
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const total = responses.length
              const percentage = total > 0 ? ((context.parsed.x / total) * 100).toFixed(1) : 0
              return `${context.parsed.x} responses (${percentage}%)`
            },
          },
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
            color: '#374151',
            font: {
              size: 12,
              weight: 'bold' as const,
            },
          },
          grid: {
            color: 'rgba(156, 163, 175, 0.2)',
          },
          title: {
            display: true,
            text: 'Number of Responses',
            color: '#1F2937',
            font: {
              size: 14,
              weight: 'bold' as const,
            },
          },
        },
        y: {
          ticks: {
            color: '#1F2937',
            font: {
              size: 13,
              weight: 'bold' as const,
            },
            maxRotation: 0,
          },
          grid: {
            display: false,
          },
          title: {
            display: true,
            text: 'Poll Options',
            color: '#1F2937',
            font: {
              size: 14,
              weight: 'bold' as const,
            },
          },
        },
      },
    }

    return (
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="h-64">
          <Bar data={data} options={options} />
        </div>
      </div>
    )
  } else {
    // Number poll - Bar chart showing distribution
    const numberValues = responses
      .map(r => r.number_value)
      .filter((value): value is number => value !== null)
      .sort((a, b) => a - b)

    if (numberValues.length === 0) {
      return (
        <div className="bg-gray-50 rounded-lg p-6 text-center">
          <p className="text-gray-500">No numeric responses yet</p>
        </div>
      )
    }

    // Create frequency distribution
    const frequency: Record<number, number> = {}
    numberValues.forEach(value => {
      frequency[value] = (frequency[value] || 0) + 1
    })

    const data = {
      labels: Object.keys(frequency).map(Number),
      datasets: [
        {
          label: 'Frequency',
          data: Object.values(frequency),
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 2,
        },
      ],
    }

    const options = {
      responsive: true,
      plugins: {
        legend: {
          display: false,
        },
        title: {
          display: true,
          text: 'Number Distribution',
          font: {
            size: 16,
            weight: 'bold' as const,
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
          },
        },
        x: {
          title: {
            display: true,
            text: 'Values',
          },
        },
      },
    }

    return (
      <div className="bg-gray-50 rounded-lg p-6">
        <Bar data={data} options={options} />
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="text-center">
            <div className="text-lg font-semibold text-blue-600">
              {Math.min(...numberValues)}
            </div>
            <div className="text-gray-500">Min</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-purple-600">
              {Math.max(...numberValues)}
            </div>
            <div className="text-gray-500">Max</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-green-600">
              {(numberValues.reduce((a, b) => a + b, 0) / numberValues.length).toFixed(1)}
            </div>
            <div className="text-gray-500">Average</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-orange-600">
              {numberValues.length}
            </div>
            <div className="text-gray-500">Total</div>
          </div>
        </div>
      </div>
    )
  }
}