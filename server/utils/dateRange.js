import dayjs from 'dayjs'

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function isValidDateString(value) {
  return typeof value === 'string' && DATE_RE.test(value) && dayjs(value).isValid()
}

export function nightsBetween(checkin, checkout) {
  return dayjs(checkout).diff(dayjs(checkin), 'day')
}

export function todayIST() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
}
