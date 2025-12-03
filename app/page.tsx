'use client'

import { useState, useEffect } from 'react'
import { FileUp, Home, Settings, Menu, X, ChevronRight } from 'lucide-react'
import DashboardScreen from '@/components/screens/DashboardScreen'
import UploadScreen from '@/components/screens/UploadScreen'
import ResultsScreen from '@/components/screens/ResultsScreen'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

type Screen = 'dashboard' | 'upload' | 'results'

interface SubmissionData {
  id: string
  applicantName: string
  lob: string
  status: 'pending' | 'processing' | 'completed' | 'declined'
  date: string
  extractionResult?: any
  riskAssessment?: any
  pricingAnalysis?: any
  coordinatorResult?: any
}

export default function HomePage() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [submissions, setSubmissions] = useState<SubmissionData[]>([
    {
      id: '1',
      applicantName: 'ABC Manufacturing LLC',
      lob: 'General Liability',
      status: 'completed',
      date: '2024-12-01',
    },
    {
      id: '2',
      applicantName: 'XYZ Tech Services',
      lob: 'Cyber Liability',
      status: 'pending',
      date: '2024-12-02',
    },
    {
      id: '3',
      applicantName: 'Custom Builders Inc',
      lob: 'Contractors Liability',
      status: 'completed',
      date: '2024-11-28',
    },
  ])
  const [activeSubmission, setActiveSubmission] = useState<SubmissionData | null>(null)

  const handleNewSubmission = () => {
    const newSubmission: SubmissionData = {
      id: `sub-${Date.now()}`,
      applicantName: '',
      lob: '',
      status: 'pending',
      date: new Date().toISOString().split('T')[0],
    }
    setActiveSubmission(newSubmission)
    setCurrentScreen('upload')
  }

  const handleUploadComplete = (submissionData: SubmissionData) => {
    setSubmissions([...submissions, submissionData])
    setCurrentScreen('results')
    setActiveSubmission(submissionData)
  }

  const handleViewSubmission = (submission: SubmissionData) => {
    setActiveSubmission(submission)
    setCurrentScreen('results')
  }

  const handleBackToDashboard = () => {
    setCurrentScreen('dashboard')
    setActiveSubmission(null)
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-slate-900 text-white transition-all duration-300 flex flex-col border-r border-slate-800`}
      >
        <div className="p-6 flex items-center justify-between">
          {sidebarOpen && <h1 className="text-xl font-bold">QBE Underwriter</h1>}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1 hover:bg-slate-800 rounded"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <NavItem
            icon={<Home size={20} />}
            label="Dashboard"
            active={currentScreen === 'dashboard'}
            onClick={() => {
              setCurrentScreen('dashboard')
              setActiveSubmission(null)
            }}
            sidebarOpen={sidebarOpen}
          />
          <NavItem
            icon={<FileUp size={20} />}
            label="New Submission"
            active={currentScreen === 'upload'}
            onClick={handleNewSubmission}
            sidebarOpen={sidebarOpen}
          />
        </nav>

        <div className="p-4 border-t border-slate-800">
          {sidebarOpen && (
            <div className="text-xs text-slate-400">
              <p className="font-semibold text-slate-300 mb-2">Quick Stats</p>
              <div className="space-y-1">
                <p>Pending: {submissions.filter(s => s.status === 'pending').length}</p>
                <p>Completed: {submissions.filter(s => s.status === 'completed').length}</p>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between sticky top-0 z-40">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {currentScreen === 'dashboard' && 'Underwriting Dashboard'}
              {currentScreen === 'upload' && 'New Submission'}
              {currentScreen === 'results' && 'Underwriting Results'}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleNewSubmission}
              className="flex items-center gap-2"
            >
              <FileUp size={16} />
              New Submission
            </Button>
          </div>
        </header>

        {/* Screen Content */}
        <div className="p-8">
          {currentScreen === 'dashboard' && (
            <DashboardScreen
              submissions={submissions}
              onNewSubmission={handleNewSubmission}
              onViewSubmission={handleViewSubmission}
            />
          )}
          {currentScreen === 'upload' && activeSubmission && (
            <UploadScreen
              submission={activeSubmission}
              onComplete={handleUploadComplete}
              onCancel={handleBackToDashboard}
            />
          )}
          {currentScreen === 'results' && activeSubmission && (
            <ResultsScreen
              submission={activeSubmission}
              onBack={handleBackToDashboard}
            />
          )}
        </div>
      </main>
    </div>
  )
}

interface NavItemProps {
  icon: React.ReactNode
  label: string
  active: boolean
  onClick: () => void
  sidebarOpen: boolean
}

function NavItem({ icon, label, active, onClick, sidebarOpen }: NavItemProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
        active
          ? 'bg-amber-500 text-white'
          : 'text-slate-300 hover:bg-slate-800'
      }`}
    >
      {icon}
      {sidebarOpen && <span className="text-sm">{label}</span>}
    </button>
  )
}
