import { createFileRoute } from '@tanstack/react-router'
import OfferBot from '../../components/sections/OfferBot'

export const Route = createFileRoute('/crm/deal-maker')({
  component: OfferBot,
})
