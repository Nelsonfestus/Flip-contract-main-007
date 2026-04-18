import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Flame, GraduationCap, BookOpen, ClipboardCheck } from 'lucide-react'
import SectionLayout from '../components/SectionLayout'
import DailyMotivation from '../components/sections/DailyMotivation'
import WholesaleGlossary from '../components/sections/WholesaleGlossary'
import KeyVerbiage from '../components/sections/KeyVerbiage'
import DealChecklist from '../components/sections/DealChecklist'

export const Route = createFileRoute('/getting-started')({
  component: GettingStartedPage,
  head: () => ({
    meta: [
      { title: 'Getting Started — Wholesale Glossary, Scripts & Deal Checklist | Flip the Contract' },
      { name: 'description', content: 'New to wholesale real estate? Start here with daily motivation, an A-to-Z wholesale glossary, key negotiation verbiage, and a step-by-step deal checklist built for beginners.' },
      { name: 'keywords', content: 'wholesale real estate beginner, wholesale glossary, real estate negotiation scripts, deal checklist, how to start wholesaling, beginner wholesaler' },
      { property: 'og:title', content: 'Getting Started with Wholesale Real Estate | Flip the Contract' },
      { property: 'og:description', content: 'Daily motivation, a full wholesale glossary, key verbiage, and a deal checklist — the beginner-friendly on-ramp to wholesaling.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: 'Getting Started | Flip the Contract' },
      { name: 'twitter:description', content: 'Wholesale glossary, scripts, and a deal checklist for beginner real estate investors.' },
    ],
  }),
})

const TABS = [
  { id: 'motivation', label: 'Daily Motivation', icon: Flame },
  { id: 'glossary', label: 'Wholesale Glossary', icon: GraduationCap },
  { id: 'verbiage', label: 'Key Verbiage', icon: BookOpen },
  { id: 'checklist', label: 'Deal Checklist', icon: ClipboardCheck },
]

function GettingStartedPage() {
  const [activeTab, setActiveTab] = useState('motivation')

  return (
    <SectionLayout
      title="Getting Started"
      subtitle="Daily tips, essential terminology, key verbiage for negotiations, and a step-by-step deal checklist."
      badge="Beginner Friendly"
      badgeColor="green"
      tabs={TABS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'motivation' && <DailyMotivation />}
      {activeTab === 'glossary' && <WholesaleGlossary />}
      {activeTab === 'verbiage' && <KeyVerbiage />}
      {activeTab === 'checklist' && <DealChecklist />}
    </SectionLayout>
  )
}
