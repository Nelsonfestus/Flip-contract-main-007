import { createFileRoute } from '@tanstack/react-router'
import { CrmItemList } from '../../components/crm/CrmItemList'

export const Route = createFileRoute('/crm/offers')({
  component: OffersRoute,
})

function OffersRoute() {
  return (
    <CrmItemList
      type="offer"
      title="Offer Management"
      subtitle="Track every offer you've drafted, submitted, and negotiated"
      singular="Offer"
    />
  )
}
