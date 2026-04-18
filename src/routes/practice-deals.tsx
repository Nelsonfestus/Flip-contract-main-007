import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Gamepad2, Phone } from 'lucide-react'
import SectionLayout from '../components/SectionLayout'
import PracticeDeal from '../components/sections/PracticeDeal'
import ScriptCoach from '../components/sections/ScriptCoach'

export const Route = createFileRoute('/practice-deals')({
  component: PracticeDealsPage,
  head: () => ({
    meta: [
      { title: 'Practice Deals — Wholesale Deal Simulator & Script Coach | Flip the Contract' },
      { name: 'description', content: 'Practice every part of the wholesale process risk-free — simulate leads, run numbers, write contracts, find buyers, and close. Includes AI-powered script coach for cold call training.' },
      { name: 'keywords', content: 'wholesale real estate simulator, deal practice game, wholesale training, cold call script coach, real estate investing practice, risk-free wholesale training' },
      { property: 'og:title', content: 'Practice Deals — Wholesale Simulator | Flip the Contract' },
      { property: 'og:description', content: 'Simulate the entire wholesale process — find leads, write contracts, find buyers, and close — without risking real money.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: 'Practice Deals | Flip the Contract' },
      { name: 'twitter:description', content: 'A wholesale real estate simulator and AI script coach for stress-free training.' },
    ],
  }),
})

const TABS = [
  { id: 'simulator', label: 'Deal Simulator', icon: Gamepad2 },
  { id: 'script-coach', label: 'Script Coach', icon: Phone },
]

function PracticeDealsPage() {
  const [activeTab, setActiveTab] = useState('simulator')

  return (
    <SectionLayout
      title="Practice Deals"
      subtitle="Simulate the entire wholesale process — find leads, run numbers, write contracts, find buyers, and close — all without risking real money. Like a video game for wholesale education."
      badge="Simulator"
      badgeColor="purple"
      tabs={TABS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'simulator' && <PracticeDeal />}
      {activeTab === 'script-coach' && <ScriptCoach />}
    </SectionLayout>
  )
}
