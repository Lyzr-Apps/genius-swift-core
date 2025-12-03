'use client'

import { BarChart3, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'

interface Submission {
  id: string
  applicantName: string
  lob: string
  status: 'pending' | 'processing' | 'completed' | 'declined'
  date: string
}

interface DashboardScreenProps {
  submissions: Submission[]
  onNewSubmission: () => void
  onViewSubmission: (submission: Submission) => void
}

export default function DashboardScreen({
  submissions,
  onNewSubmission,
  onViewSubmission,
}: DashboardScreenProps) {
  const stats = [
    {
      label: 'Pending',
      value: submissions.filter(s => s.status === 'pending').length,
      icon: Clock,
      color: 'bg-blue-50',
      textColor: 'text-blue-600',
    },
    {
      label: 'In Review',
      value: submissions.filter(s => s.status === 'processing').length,
      icon: AlertCircle,
      color: 'bg-amber-50',
      textColor: 'text-amber-600',
    },
    {
      label: 'Completed',
      value: submissions.filter(s => s.status === 'completed').length,
      icon: CheckCircle,
      color: 'bg-green-50',
      textColor: 'text-green-600',
    },
    {
      label: 'Declined',
      value: submissions.filter(s => s.status === 'declined').length,
      icon: AlertCircle,
      color: 'bg-red-50',
      textColor: 'text-red-600',
    },
  ]

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { bg: string; text: string }> = {
      pending: { bg: 'bg-blue-100', text: 'text-blue-800' },
      processing: { bg: 'bg-amber-100', text: 'text-amber-800' },
      completed: { bg: 'bg-green-100', text: 'text-green-800' },
      declined: { bg: 'bg-red-100', text: 'text-red-800' },
    }
    const variant = variants[status] || variants.pending
    return (
      <Badge className={`${variant.bg} ${variant.text} font-medium`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  return (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label} className={`${stat.color} border-0`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                    <p className={`text-3xl font-bold ${stat.textColor}`}>
                      {stat.value}
                    </p>
                  </div>
                  <Icon className={`w-12 h-12 ${stat.textColor} opacity-20`} />
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Submissions Table */}
      <Card>
        <CardHeader className="border-b border-gray-200">
          <div className="flex items-center justify-between">
            <CardTitle>Recent Submissions</CardTitle>
            <Button onClick={onNewSubmission} className="bg-slate-900 hover:bg-slate-800">
              New Submission
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {submissions.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p>No submissions yet. Create one to get started.</p>
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-gray-50 border-b border-gray-200">
                <TableRow className="hover:bg-gray-50">
                  <TableHead className="text-gray-600 font-semibold">
                    Applicant
                  </TableHead>
                  <TableHead className="text-gray-600 font-semibold">
                    Line of Business
                  </TableHead>
                  <TableHead className="text-gray-600 font-semibold">
                    Status
                  </TableHead>
                  <TableHead className="text-gray-600 font-semibold">
                    Date
                  </TableHead>
                  <TableHead className="text-gray-600 font-semibold text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {submissions.map((submission) => (
                  <TableRow
                    key={submission.id}
                    className="border-b border-gray-200 hover:bg-gray-50"
                  >
                    <TableCell className="font-medium text-gray-900">
                      {submission.applicantName}
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {submission.lob}
                    </TableCell>
                    <TableCell>{getStatusBadge(submission.status)}</TableCell>
                    <TableCell className="text-gray-600">
                      {new Date(submission.date).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onViewSubmission(submission)}
                        className="text-slate-900 border-slate-300 hover:bg-slate-50"
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
