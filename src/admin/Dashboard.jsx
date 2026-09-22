import { useEffect, useState } from 'react'
import { adminApi } from './adminApi'
import { formatINR, formatDate } from '../lib/format'
import BarChart from './BarChart.jsx'
import './Dashboard.css'

const GRANULARITIES = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
]

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  const [granularity, setGranularity] = useState('day')
  const [series, setSeries] = useState(null)
  const [seriesLoading, setSeriesLoading] = useState(true)
  const [seriesError, setSeriesError] = useState('')

  useEffect(() => {
    adminApi.getDashboard().then(setData).catch(err => setError(err.message))
  }, [])

  useEffect(() => {
    setSeriesLoading(true)
    adminApi.getDashboardTimeseries(granularity)
      .then(result => {
        setSeries(result)
        setSeriesError('')
      })
      .catch(err => setSeriesError(err.message))
      .finally(() => setSeriesLoading(false))
  }, [granularity])

  const revenueData = series?.buckets.map(b => ({ label: b.label, value: b.revenue })) || []
  const occupancyData = series?.buckets.map(b => ({ label: b.label, value: b.roomsFilled })) || []

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      {data && <p className="dashboard__date">{formatDate(data.date)}</p>}

      {error && <p className="dashboard__error">{error}</p>}

      {data && (
        <div className="dashboard__grid">
          <div className="dashboard__tile">
            <span className="dashboard__tile-label">Today's Revenue</span>
            <span className="dashboard__tile-value">{formatINR(data.todayRevenue)}</span>
            <span className="dashboard__tile-note">Cash received today</span>
          </div>

          <div className="dashboard__tile">
            <span className="dashboard__tile-label">Rooms Filled Today</span>
            <span className="dashboard__tile-value">{data.roomsFilledToday} / {data.roomsTotal}</span>
            <span className="dashboard__tile-note">Units booked or blocked today</span>
          </div>

          <div className="dashboard__tile">
            <span className="dashboard__tile-label">Rooms Available Today</span>
            <span className="dashboard__tile-value">{data.roomsAvailableToday}</span>
            <span className="dashboard__tile-note">Units still open to book today</span>
          </div>

          <div className="dashboard__tile">
            <span className="dashboard__tile-label">Guests Staying Today</span>
            <span className="dashboard__tile-value">{data.guestsStayingToday}</span>
            <span className="dashboard__tile-note">Across all active bookings</span>
          </div>

          <div className="dashboard__tile dashboard__tile--wide">
            <span className="dashboard__tile-label">Pending Payments</span>
            <span className="dashboard__tile-value">{formatINR(data.pendingPayments.amount)}</span>
            <span className="dashboard__tile-note">
              {data.pendingPayments.count} booking{data.pendingPayments.count === 1 ? '' : 's'} awaiting cash payment
            </span>
          </div>
        </div>
      )}

      <div className="dashboard__filters">
        {GRANULARITIES.map(g => (
          <button
            key={g.value}
            className={granularity === g.value ? 'active' : ''}
            onClick={() => setGranularity(g.value)}
          >
            {g.label}
          </button>
        ))}
      </div>

      {seriesError && <p className="dashboard__error">{seriesError}</p>}

      <div className="dashboard__charts">
        <div className="dashboard__chart-card">
          <h3>Revenue</h3>
          <BarChart data={revenueData} color="#a87f47" formatValue={formatINR} loading={seriesLoading} />
        </div>

        <div className="dashboard__chart-card">
          <h3>Rooms Filled</h3>
          <BarChart data={occupancyData} color="#4a5240" formatValue={v => String(v)} loading={seriesLoading} />
        </div>
      </div>
    </div>
  )
}
