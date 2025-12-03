'use client'

import { useState } from 'react'
import {
  ArrowLeft,
  CheckCircle,
  AlertTriangle,
  XCircle,
  FileText,
  TrendingUp,
  DollarSign,
  AlertCircle,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'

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

interface ResultsScreenProps {
  submission: SubmissionData
  onBack: () => void
}

export default function ResultsScreen({
  submission,
  onBack,
}: ResultsScreenProps) {
  const [notes, setNotes] = useState('')

  const result = submission.coordinatorResult?.result || {}
  const recommendation = result.recommendation_summary || {}
  const extraction = result.extraction_results || {}
  const riskAssessment = result.risk_assessment_results || {}
  const pricing = result.pricing_results || {}

  const getDecisionIcon = (decision: string) => {
    switch (decision) {
      case 'APPROVE':
        return <CheckCircle className="w-6 h-6 text-green-600" />
      case 'REFER':
        return <AlertTriangle className="w-6 h-6 text-amber-600" />
      case 'DECLINE':
        return <XCircle className="w-6 h-6 text-red-600" />
      default:
        return <AlertCircle className="w-6 h-6 text-gray-600" />
    }
  }

  const getDecisionColor = (decision: string) => {
    switch (decision) {
      case 'APPROVE':
        return 'bg-green-50 border-green-200'
      case 'REFER':
        return 'bg-amber-50 border-amber-200'
      case 'DECLINE':
        return 'bg-red-50 border-red-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const getSeverityBadge = (severity: string) => {
    const variants: Record<string, { bg: string; text: string }> = {
      Low: { bg: 'bg-green-100', text: 'text-green-800' },
      Medium: { bg: 'bg-amber-100', text: 'text-amber-800' },
      High: { bg: 'bg-red-100', text: 'text-red-800' },
      Warning: { bg: 'bg-amber-100', text: 'text-amber-800' },
      Critical: { bg: 'bg-red-100', text: 'text-red-800' },
    }
    const variant = variants[severity] || variants.Medium
    return <Badge className={`${variant.bg} ${variant.text}`}>{severity}</Badge>
  }

  const applicantInfo = extraction.applicant_info || {}
  const coverageReqs = extraction.coverage_requirements || {}
  const lossHistory = extraction.loss_history || {}
  const financials = extraction.financials || {}

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header with Back Button */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={onBack}
          className="flex items-center gap-2 border-slate-300 text-slate-900 hover:bg-slate-50"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Button>
      </div>

      {/* Recommendation Summary Card */}
      <Card className={`border-2 ${getDecisionColor(recommendation.decision || '')}`}>
        <CardContent className="p-8">
          <div className="flex items-start gap-6">
            <div className="flex-shrink-0">
              {getDecisionIcon(recommendation.decision || '')}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-2xl font-bold text-slate-900">
                  {recommendation.decision || 'Pending'}
                </h2>
                {recommendation.confidence_score && (
                  <Badge variant="outline" className="ml-auto">
                    Confidence: {(recommendation.confidence_score * 100).toFixed(0)}%
                  </Badge>
                )}
              </div>
              <p className="text-gray-600 mb-4">
                {recommendation.action_required || 'Processing submission...'}
              </p>
              {recommendation.key_factors && (
                <div className="flex flex-wrap gap-2">
                  {Array.isArray(recommendation.key_factors) &&
                    recommendation.key_factors.slice(0, 3).map((factor: string, idx: number) => (
                      <Badge key={idx} variant="secondary">
                        {factor}
                      </Badge>
                    ))}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Applicant Overview */}
      <Card>
        <CardHeader className="border-b border-gray-200">
          <CardTitle>Applicant Overview</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600 mb-1">Applicant Name</p>
              <p className="text-lg font-semibold text-slate-900">
                {submission.applicantName}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Line of Business</p>
              <p className="text-lg font-semibold text-slate-900">
                {submission.lob}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Submission Date</p>
              <p className="text-lg font-semibold text-slate-900">
                {new Date(submission.date).toLocaleDateString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Results Tabs */}
      <Card>
        <CardContent className="p-0">
          <Tabs defaultValue="extracted" className="w-full">
            <TabsList className="w-full justify-start border-b border-gray-200 rounded-none bg-gray-50 p-0">
              <TabsTrigger
                value="extracted"
                className="rounded-none border-b-2 border-transparent px-6 py-4 data-[state=active]:border-slate-900 data-[state=active]:bg-white"
              >
                <FileText className="w-4 h-4 mr-2" />
                Extracted Data
              </TabsTrigger>
              <TabsTrigger
                value="risk"
                className="rounded-none border-b-2 border-transparent px-6 py-4 data-[state=active]:border-slate-900 data-[state=active]:bg-white"
              >
                <AlertCircle className="w-4 h-4 mr-2" />
                Risk Assessment
              </TabsTrigger>
              <TabsTrigger
                value="pricing"
                className="rounded-none border-b-2 border-transparent px-6 py-4 data-[state=active]:border-slate-900 data-[state=active]:bg-white"
              >
                <DollarSign className="w-4 h-4 mr-2" />
                Pricing
              </TabsTrigger>
            </TabsList>

            {/* Extracted Data Tab */}
            <TabsContent value="extracted" className="p-6 space-y-6">
              {/* Applicant Info */}
              <div>
                <h3 className="font-semibold text-slate-900 mb-4">Applicant Information</h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                  {applicantInfo.legal_name && (
                    <>
                      <div>
                        <p className="text-xs text-gray-600 uppercase tracking-wide">Legal Name</p>
                        <p className="text-sm font-medium text-slate-900 mt-1">
                          {applicantInfo.legal_name}
                        </p>
                      </div>
                    </>
                  )}
                  {applicantInfo.entity_type && (
                    <div>
                      <p className="text-xs text-gray-600 uppercase tracking-wide">Entity Type</p>
                      <p className="text-sm font-medium text-slate-900 mt-1">
                        {applicantInfo.entity_type}
                      </p>
                    </div>
                  )}
                  {applicantInfo.years_in_business && (
                    <div>
                      <p className="text-xs text-gray-600 uppercase tracking-wide">
                        Years in Business
                      </p>
                      <p className="text-sm font-medium text-slate-900 mt-1">
                        {applicantInfo.years_in_business}
                      </p>
                    </div>
                  )}
                  {applicantInfo.fein && (
                    <div>
                      <p className="text-xs text-gray-600 uppercase tracking-wide">FEIN</p>
                      <p className="text-sm font-medium text-slate-900 mt-1">
                        {applicantInfo.fein}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Coverage Requirements */}
              {coverageReqs.lines_of_business && (
                <div>
                  <h3 className="font-semibold text-slate-900 mb-4">Coverage Requirements</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="grid grid-cols-2 gap-4">
                      {coverageReqs.lines_of_business && (
                        <div>
                          <p className="text-xs text-gray-600 uppercase tracking-wide">
                            Lines Requested
                          </p>
                          <p className="text-sm font-medium text-slate-900 mt-1">
                            {Array.isArray(coverageReqs.lines_of_business)
                              ? coverageReqs.lines_of_business.join(', ')
                              : coverageReqs.lines_of_business}
                          </p>
                        </div>
                      )}
                      {coverageReqs.effective_date && (
                        <div>
                          <p className="text-xs text-gray-600 uppercase tracking-wide">
                            Effective Date
                          </p>
                          <p className="text-sm font-medium text-slate-900 mt-1">
                            {coverageReqs.effective_date}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Financials */}
              {(financials.annual_revenue || financials.payroll || financials.employee_count) && (
                <div>
                  <h3 className="font-semibold text-slate-900 mb-4">Financial Information</h3>
                  <div className="grid grid-cols-3 gap-4 bg-gray-50 p-4 rounded-lg">
                    {financials.annual_revenue && (
                      <div>
                        <p className="text-xs text-gray-600 uppercase tracking-wide">
                          Annual Revenue
                        </p>
                        <p className="text-sm font-medium text-slate-900 mt-1">
                          ${Number(financials.annual_revenue).toLocaleString()}
                        </p>
                      </div>
                    )}
                    {financials.payroll && (
                      <div>
                        <p className="text-xs text-gray-600 uppercase tracking-wide">Payroll</p>
                        <p className="text-sm font-medium text-slate-900 mt-1">
                          ${Number(financials.payroll).toLocaleString()}
                        </p>
                      </div>
                    )}
                    {financials.employee_count && (
                      <div>
                        <p className="text-xs text-gray-600 uppercase tracking-wide">
                          Employee Count
                        </p>
                        <p className="text-sm font-medium text-slate-900 mt-1">
                          {financials.employee_count}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Loss History */}
              {(lossHistory.five_year_loss_ratio ||
                lossHistory.total_claims ||
                lossHistory.total_incurred) && (
                <div>
                  <h3 className="font-semibold text-slate-900 mb-4">Loss History</h3>
                  <div className="grid grid-cols-3 gap-4 bg-gray-50 p-4 rounded-lg">
                    {lossHistory.five_year_loss_ratio && (
                      <div>
                        <p className="text-xs text-gray-600 uppercase tracking-wide">
                          5-Year Loss Ratio
                        </p>
                        <p className="text-sm font-medium text-slate-900 mt-1">
                          {(lossHistory.five_year_loss_ratio * 100).toFixed(1)}%
                        </p>
                      </div>
                    )}
                    {lossHistory.total_claims && (
                      <div>
                        <p className="text-xs text-gray-600 uppercase tracking-wide">
                          Total Claims
                        </p>
                        <p className="text-sm font-medium text-slate-900 mt-1">
                          {lossHistory.total_claims}
                        </p>
                      </div>
                    )}
                    {lossHistory.total_incurred && (
                      <div>
                        <p className="text-xs text-gray-600 uppercase tracking-wide">
                          Total Incurred
                        </p>
                        <p className="text-sm font-medium text-slate-900 mt-1">
                          ${Number(lossHistory.total_incurred).toLocaleString()}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </TabsContent>

            {/* Risk Assessment Tab */}
            <TabsContent value="risk" className="p-6 space-y-6">
              {/* Risk Rating */}
              {(riskAssessment.overall_rating || riskAssessment.acceptability) && (
                <div>
                  <h3 className="font-semibold text-slate-900 mb-4">Risk Summary</h3>
                  <div className="grid grid-cols-2 gap-6 bg-gray-50 p-4 rounded-lg">
                    {riskAssessment.overall_rating && (
                      <div>
                        <p className="text-xs text-gray-600 uppercase tracking-wide">
                          Overall Rating
                        </p>
                        <p className="text-sm font-medium text-slate-900 mt-1">
                          {riskAssessment.overall_rating}
                        </p>
                      </div>
                    )}
                    {riskAssessment.acceptability && (
                      <div>
                        <p className="text-xs text-gray-600 uppercase tracking-wide">
                          Acceptability
                        </p>
                        <p className="text-sm font-medium text-slate-900 mt-1">
                          {riskAssessment.acceptability}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Risk Factors */}
              {riskAssessment.risk_factors && Array.isArray(riskAssessment.risk_factors) && (
                <div>
                  <h3 className="font-semibold text-slate-900 mb-4">Risk Factors</h3>
                  <div className="space-y-3">
                    {riskAssessment.risk_factors.map((factor: any, idx: number) => (
                      <div
                        key={idx}
                        className="border border-gray-200 rounded-lg p-4 bg-white"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-medium text-slate-900">{factor.factor}</p>
                              {getSeverityBadge(factor.severity)}
                            </div>
                            <p className="text-sm text-gray-600">{factor.description}</p>
                            {factor.mitigation && (
                              <p className="text-sm text-green-700 mt-2 bg-green-50 p-2 rounded">
                                Mitigation: {factor.mitigation}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Red Flags */}
              {riskAssessment.red_flags && Array.isArray(riskAssessment.red_flags) && (
                <div>
                  <h3 className="font-semibold text-slate-900 mb-4">Alerts & Flags</h3>
                  <div className="space-y-3">
                    {riskAssessment.red_flags.map((flag: any, idx: number) => (
                      <div
                        key={idx}
                        className="border-l-4 border-red-500 bg-red-50 p-4 rounded"
                      >
                        <div className="flex items-start gap-3">
                          <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <p className="font-medium text-slate-900">{flag.issue}</p>
                            <p className="text-sm text-gray-600 mt-1">
                              {flag.recommendation}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            {/* Pricing Tab */}
            <TabsContent value="pricing" className="p-6 space-y-6">
              {/* Total Premium */}
              {pricing.pricing_summary && (
                <div>
                  <div className="bg-slate-900 text-white p-6 rounded-lg">
                    <p className="text-sm font-medium mb-1">Total Premium</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold">
                        ${Number(pricing.pricing_summary.total_premium || 0).toLocaleString()}
                      </span>
                      {pricing.pricing_summary.pricing_confidence && (
                        <span className="text-sm opacity-75">
                          Confidence: {(pricing.pricing_summary.pricing_confidence * 100).toFixed(0)}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Premium Breakdown */}
              {pricing.premium_breakdown && Array.isArray(pricing.premium_breakdown) && (
                <div>
                  <h3 className="font-semibold text-slate-900 mb-4">Premium Breakdown by Coverage</h3>
                  <div className="space-y-2">
                    {pricing.premium_breakdown.map((item: any, idx: number) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                      >
                        <div>
                          <p className="font-medium text-slate-900">{item.coverage}</p>
                          <p className="text-xs text-gray-600 mt-1">
                            Base: ${Number(item.base_premium || 0).toLocaleString()} | Mod:{' '}
                            {(item.schedule_mod || 1).toFixed(2)}x
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-slate-900">
                            ${Number(item.final_premium || 0).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Terms & Conditions */}
              {pricing.terms_conditions && (
                <div>
                  <h3 className="font-semibold text-slate-900 mb-4">Terms & Conditions</h3>
                  <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                    {pricing.terms_conditions.deductibles && (
                      <div>
                        <p className="text-xs text-gray-600 uppercase tracking-wide">Deductibles</p>
                        <p className="text-sm font-medium text-slate-900 mt-1">
                          {JSON.stringify(pricing.terms_conditions.deductibles)}
                        </p>
                      </div>
                    )}
                    {pricing.terms_conditions.payment_terms && (
                      <div>
                        <p className="text-xs text-gray-600 uppercase tracking-wide">
                          Payment Terms
                        </p>
                        <p className="text-sm font-medium text-slate-900 mt-1">
                          {pricing.terms_conditions.payment_terms}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Endorsements */}
              {pricing.endorsements && (
                <div>
                  <h3 className="font-semibold text-slate-900 mb-4">Required Endorsements</h3>
                  <div className="grid grid-cols-2 gap-4">
                    {pricing.endorsements.mandatory &&
                      Array.isArray(pricing.endorsements.mandatory) && (
                        <div>
                          <h4 className="font-medium text-slate-900 mb-2">Mandatory</h4>
                          <ul className="space-y-1">
                            {pricing.endorsements.mandatory.map((e: string, idx: number) => (
                              <li
                                key={idx}
                                className="text-sm text-gray-600 flex items-center gap-2"
                              >
                                <span className="w-1.5 h-1.5 bg-slate-900 rounded-full" />
                                {e}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    {pricing.endorsements.optional_recommended &&
                      Array.isArray(pricing.endorsements.optional_recommended) && (
                        <div>
                          <h4 className="font-medium text-slate-900 mb-2">Optional</h4>
                          <ul className="space-y-1">
                            {pricing.endorsements.optional_recommended.map((e: string, idx: number) => (
                              <li
                                key={idx}
                                className="text-sm text-gray-600 flex items-center gap-2"
                              >
                                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                                {e}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Notes Section */}
      <Card>
        <CardHeader className="border-b border-gray-200">
          <CardTitle>Underwriting Notes</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <Textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Add any additional notes or conditions..."
            className="min-h-24 border-gray-300"
          />
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-between items-center bg-white p-6 rounded-lg border border-gray-200">
        <Button
          variant="outline"
          onClick={onBack}
          className="border-slate-300 text-slate-900 hover:bg-slate-50"
        >
          Back to Dashboard
        </Button>
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="border-amber-300 text-amber-600 hover:bg-amber-50"
          >
            Refer to Senior
          </Button>
          <Button className="bg-green-600 hover:bg-green-700">
            Approve Quote
          </Button>
        </div>
      </div>
    </div>
  )
}
