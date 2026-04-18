import { createFileRoute } from '@tanstack/react-router'
import { CrmItemList } from '../../components/crm/CrmItemList'

export const Route = createFileRoute('/crm/sent')({
  component: SentRoute,
})

function SentRoute() {
  return (
    <CrmItemList
      type="sent"
      title="Outreach"
      subtitle="Every touchpoint you've sent out the door"
      singular="Outreach"
    />
  )
}
