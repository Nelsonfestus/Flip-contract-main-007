import { createFileRoute } from '@tanstack/react-router'
import ActivityFeed from '../../components/sections/ActivityFeed'

export const Route = createFileRoute('/crm/activity-feed')({
  component: ActivityFeed,
})
