import { createFileRoute } from '@tanstack/react-router'
import SmartLeadImporter from '../../components/sections/SmartLeadImporter'

export const Route = createFileRoute('/crm/lead-importer')({
  component: SmartLeadImporter,
})
