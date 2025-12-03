'use client'

import { useState } from 'react'
import { Upload, X, FileText, AlertCircle, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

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

interface UploadScreenProps {
  submission: SubmissionData
  onComplete: (submission: SubmissionData) => void
  onCancel: () => void
}

const LINES_OF_BUSINESS = [
  'General Liability',
  'Commercial Property',
  'Cyber Liability',
  'Contractors Liability',
  'Professional Liability',
  'Workers Compensation',
  'Commercial Auto',
  'Umbrella',
]

export default function UploadScreen({
  submission,
  onComplete,
  onCancel,
}: UploadScreenProps) {
  const [applicantName, setApplicantName] = useState(submission.applicantName)
  const [lob, setLob] = useState(submission.lob)
  const [files, setFiles] = useState<File[]>([])
  const [isDragActive, setIsDragActive] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true)
    } else if (e.type === 'dragleave') {
      setIsDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)

    const droppedFiles = Array.from(e.dataTransfer.files)
    const validFiles = droppedFiles.filter(
      file =>
        file.type === 'application/pdf' ||
        file.type.startsWith('image/')
    )
    setFiles([...files, ...validFiles])
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files)
      setFiles([...files, ...selectedFiles])
    }
  }

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index))
  }

  const handleProcessSubmission = async () => {
    if (!applicantName || !lob || files.length === 0) {
      setError('Please fill in all fields and upload at least one document')
      return
    }

    setIsProcessing(true)
    setError(null)

    try {
      // Create form data with files
      const formData = new FormData()
      files.forEach(file => {
        formData.append('files', file)
      })
      formData.append('applicantName', applicantName)
      formData.append('lob', lob)

      // For demo, simulate document extraction from files
      const fileTexts: string[] = []
      for (const file of files) {
        if (file.type === 'application/pdf') {
          fileTexts.push(`PDF Document: ${file.name}`)
        } else if (file.type.startsWith('image/')) {
          fileTexts.push(`Image Document: ${file.name}`)
        }
      }

      const documentContent = fileTexts.join('\n')

      // Call Underwriting Coordinator Agent
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Please process this insurance submission:\n\nApplicant: ${applicantName}\nLine of Business: ${lob}\n\nSubmission Documents:\n${documentContent}\n\nPlease extract all relevant data, assess risk, and provide pricing analysis.`,
          agent_id: '69300e6b6faee4d469e88b59', // Underwriting Coordinator Agent ID
        }),
      })

      const data = await response.json()

      if (data.success) {
        const updatedSubmission: SubmissionData = {
          ...submission,
          applicantName,
          lob,
          status: 'completed',
          coordinatorResult: data.response,
        }
        onComplete(updatedSubmission)
      } else {
        setError('Failed to process submission. Please try again.')
      }
    } catch (err) {
      setError('An error occurred while processing the submission.')
      console.error(err)
    } finally {
      setIsProcessing(false)
    }
  }

  const steps = [
    { number: 1, label: 'Upload', active: !files.length },
    { number: 2, label: 'Extract', active: false },
    { number: 3, label: 'Assess', active: false },
    { number: 4, label: 'Price', active: false },
    { number: 5, label: 'Complete', active: false },
  ]

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Progress Stepper */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                    step.active
                      ? 'bg-amber-500 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {step.number}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-12 h-1 mx-2 ${
                      step.active ? 'bg-amber-500' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-4 text-xs text-gray-600">
            {steps.map(step => (
              <span key={step.number}>{step.label}</span>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Submission Details */}
      <Card>
        <CardHeader className="border-b border-gray-200">
          <CardTitle>Submission Details</CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Applicant Name
              </label>
              <Input
                value={applicantName}
                onChange={e => setApplicantName(e.target.value)}
                placeholder="Enter applicant name"
                className="border-gray-300"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Line of Business
              </label>
              <Select value={lob} onValueChange={setLob}>
                <SelectTrigger className="border-gray-300">
                  <SelectValue placeholder="Select LOB" />
                </SelectTrigger>
                <SelectContent>
                  {LINES_OF_BUSINESS.map(lobOption => (
                    <SelectItem key={lobOption} value={lobOption}>
                      {lobOption}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Document Upload */}
      <Card>
        <CardHeader className="border-b border-gray-200">
          <CardTitle>Upload Documents</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
              isDragActive
                ? 'border-amber-500 bg-amber-50'
                : 'border-gray-300 bg-gray-50 hover:border-gray-400'
            }`}
          >
            <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="text-lg font-medium text-gray-900 mb-2">
              Drop documents here or click to upload
            </p>
            <p className="text-sm text-gray-600 mb-4">
              Supports PDF, PNG, JPG (ACORD forms, loss runs, financials)
            </p>
            <label>
              <input
                type="file"
                multiple
                accept=".pdf,image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <Button
                variant="outline"
                className="cursor-pointer border-slate-300 text-slate-900 hover:bg-slate-50"
                onClick={e => {
                  const input = (e.currentTarget.parentElement as HTMLElement)?.querySelector('input')
                  input?.click()
                }}
              >
                Choose Files
              </Button>
            </label>
          </div>

          {/* Uploaded Files List */}
          {files.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-medium text-gray-900 mb-3">
                Uploaded Documents ({files.length})
              </h3>
              <div className="space-y-2">
                {files.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {file.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {(file.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFile(index)}
                      className="p-1 hover:bg-gray-200 rounded"
                    >
                      <X className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end gap-4">
        <Button
          variant="outline"
          onClick={onCancel}
          disabled={isProcessing}
          className="border-slate-300 text-slate-900 hover:bg-slate-50"
        >
          Cancel
        </Button>
        <Button
          onClick={handleProcessSubmission}
          disabled={isProcessing}
          className="bg-slate-900 hover:bg-slate-800 flex items-center gap-2"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Processing...
            </>
          ) : (
            'Process Submission'
          )}
        </Button>
      </div>
    </div>
  )
}
