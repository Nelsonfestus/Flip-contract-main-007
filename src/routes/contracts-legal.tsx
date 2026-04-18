import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { FileText, XCircle, Handshake, Scale } from 'lucide-react'
import SectionLayout from '../components/SectionLayout'
import ContractTemplates from '../components/sections/ContractTemplates'
import CancellationContracts from '../components/sections/CancellationContracts'
import JVResources from '../components/sections/JVResources'
import StateLaws from '../components/sections/StateLaws'

export const Route = createFileRoute('/contracts-legal')({
  component: ContractsLegalPage,
  head: () => ({
    meta: [
      { title: 'Contracts & Legal — 50-State Wholesale Templates & Laws | Flip the Contract' },
      { name: 'description', content: '50-state purchase agreements, assignment contracts, double close agreements, LOIs, cancellation templates, JV resources, and state-by-state wholesaling laws. Everything you need to close legally and confidently.' },
      { name: 'keywords', content: 'wholesale real estate contracts, assignment contract template, double close agreement, letter of intent LOI, purchase agreement, JV agreement, state wholesaling laws, cancellation contract' },
      { property: 'og:title', content: 'Contracts & Legal — 50-State Wholesale Templates | Flip the Contract' },
      { property: 'og:description', content: 'Purchase agreements, assignment contracts, double close templates, LOIs, and state-by-state wholesaling laws for all 50 states.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: 'Contracts & Legal | Flip the Contract' },
      { name: 'twitter:description', content: '50-state wholesale contracts, assignment agreements, LOIs, JV resources, and state law guides.' },
    ],
  }),
})

const TABS = [
  { id: 'contracts', label: 'Contract Templates', icon: FileText },
  { id: 'cancellation', label: 'Cancellation Contracts', icon: XCircle },
  { id: 'jv', label: 'JV Resources', icon: Handshake },
  { id: 'laws', label: 'State Laws & Rules', icon: Scale },
]

function ContractsLegalPage() {
  const [activeTab, setActiveTab] = useState('contracts')

  return (
    <SectionLayout
      title="Contracts & Legal"
      subtitle="50-state purchase agreements, assignment contracts, double close agreements, LOIs, cancellation templates, JV resources, and state-by-state wholesaling laws."
      badge="All 50 States"
      badgeColor="orange"
      tabs={TABS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'contracts' && <ContractTemplates />}
      {activeTab === 'cancellation' && <CancellationContracts />}
      {activeTab === 'jv' && <JVResources />}
      {activeTab === 'laws' && <StateLaws />}
    </SectionLayout>
  )
}
