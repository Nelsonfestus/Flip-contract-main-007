import { createFileRoute } from '@tanstack/react-router'
import { CrmItemList } from '../../components/crm/CrmItemList'

export const Route = createFileRoute('/crm/leads')({
  component: LeadsRoute,
})

function LeadsRoute() {
  return (
    <CrmItemList
      type="lead"
      title="Lead Management"
      subtitle="Track and manage your motivated seller leads"
      singular="Lead"
    />
  )
}
