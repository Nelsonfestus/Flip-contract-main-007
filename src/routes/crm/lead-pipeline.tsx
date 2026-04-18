import { createFileRoute } from '@tanstack/react-router'
import LeadPipeline from '../../components/sections/LeadPipeline'

export const Route = createFileRoute('/crm/lead-pipeline')({
  component: LeadPipeline,
})
