import { createFileRoute } from '@tanstack/react-router'
import DealTracker from '../../components/sections/DealTracker'

export const Route = createFileRoute('/crm/deal-tracker')({
  component: DealTracker,
})
