import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import SectionLayout from '../components/SectionLayout'
import FirstDealWizard from '../components/sections/FirstDealWizard'

export const Route = createFileRoute('/first-deal')({
  component: FirstDealPage,
  head: () => ({
    meta: [
      { title: 'First Deal in 15 Days — Guided Wholesale Wizard | Flip the Contract' },
      { name: 'description', content: 'A guided, step-by-step wizard to close your first wholesale real estate deal in 15 days — from choosing your market to sending buyer outreach. Built for new wholesalers.' },
      { name: 'keywords', content: 'first wholesale deal, how to close first wholesale deal, 15 day wholesale challenge, wholesale deal wizard, wholesale real estate workflow' },
      { property: 'og:title', content: 'First Deal in 15 Days — Guided Wizard | Flip the Contract' },
      { property: 'og:description', content: 'Step-by-step guided workflow to go from zero to your first wholesale real estate deal in just 15 days.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: 'First Deal in 15 Days | Flip the Contract' },
      { name: 'twitter:description', content: 'A guided workflow to close your first wholesale deal in 15 days.' },
    ],
  }),
})

const TABS = [
  { id: 'wizard', label: 'Deal Wizard', icon: Sparkles },
]

function FirstDealPage() {
  const [activeTab, setActiveTab] = useState('wizard')

  return (
    <SectionLayout
      title="First Deal in 15 Days"
      subtitle="A guided step-by-step workflow to go from choosing your market to sending your first buyer outreach. Complete each step to build toward your first wholesale deal."
      badge="Guided Workflow"
      badgeColor="orange"
      tabs={TABS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      <FirstDealWizard />
    </SectionLayout>
  )
}
