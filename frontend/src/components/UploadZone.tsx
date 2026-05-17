import React, { useCallback, useRef, useState } from 'react'
import { Upload, FileText, AlertCircle, Loader2 } from 'lucide-react'
import { ALLOWED_EXTENSIONS, MAX_FILE_SIZE_MB, ALLOWED_FILE_TYPES } from '../constants'

interface UploadZoneProps {
  onUpload: (file: File) => Promise<void>
  isLoading: boolean
  error: string | null
}

function validateClientSide(file: File): string | null {
  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return `Unsupported file type. Please upload: ${ALLOWED_EXTENSIONS.join(', ')}`
  }
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    return `File too large. Maximum size is ${MAX_FILE_SIZE_MB}MB.`
  }
  return null
}

export const UploadZone: React.FC<UploadZoneProps> = ({ onUpload, isLoading, error }) => {
  const [isDragOver, setIsDragOver] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const errorId = 'upload-error'

  const handleFile = useCallback(
    async (file: File) => {
      const validationError = validateClientSide(file)
      if (validationError) {
        setLocalError(validationError)
        return
      }
      setLocalError(null)
      await onUpload(file)
    },
    [onUpload]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      setIsDragOver(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFile(file)
    },
    [handleFile]
  )

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false)
  }, [])

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) handleFile(file)
    },
    [handleFile]
  )

  const displayError = localError || error

  return (
    <div className="w-full">
      <div
        role="region"
        aria-label="File upload area"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !isLoading && fileInputRef.current?.click()}
        className={`
          relative border-2 border-dashed rounded-2xl p-14 text-center cursor-pointer transition-all duration-200 shadow-sm
          ${isDragOver ? 'border-indigo-400 bg-indigo-50 shadow-indigo-100 shadow-lg' : 'border-slate-200 bg-white hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-50'}
          ${isLoading ? 'cursor-not-allowed opacity-75' : ''}
          focus-within:outline-none focus-within:ring-2 focus-within:ring-indigo-400 focus-within:ring-offset-2
        `}
        aria-describedby={displayError ? errorId : undefined}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={ALLOWED_EXTENSIONS.join(',')}
          onChange={handleInputChange}
          className="hidden"
          disabled={isLoading}
          aria-label="Choose a contract file to upload (PDF, DOCX, or image)"
        />

        {isLoading ? (
          <div aria-live="polite" aria-label="Analyzing contract...">
            <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Loader2 className="text-indigo-600 animate-spin" size={28} aria-hidden="true" />
            </div>
            <p className="text-lg font-semibold text-slate-800">Analyzing your contract...</p>
            <p className="text-sm text-slate-400 mt-1.5">Running AI pipeline · This may take up to 60 seconds</p>
            <div className="mt-4 flex justify-center gap-1.5">
              {['Extracting clauses', 'Scoring risks', 'Adversarial review'].map((step, i) => (
                <span key={step} className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-full px-2.5 py-1">
                  {step}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-colors ${isDragOver ? 'bg-indigo-100' : 'bg-slate-100'}`}>
              {isDragOver
                ? <FileText className="text-indigo-600" size={28} aria-hidden="true" />
                : <Upload className="text-slate-400" size={28} aria-hidden="true" />
              }
            </div>
            <p className="text-lg font-semibold text-slate-800 mb-1">
              {isDragOver ? 'Drop to analyze' : 'Drop your contract here'}
            </p>
            <p className="text-sm text-slate-400 mb-5">or click to browse your files</p>
            <div className="inline-flex items-center gap-1.5 bg-indigo-600 text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors">
              <Upload size={14} aria-hidden="true" />
              Choose File
            </div>
            <p className="text-xs text-slate-300 mt-4">
              PDF · DOCX · DOC · PNG · JPG &nbsp;·&nbsp; Max {MAX_FILE_SIZE_MB}MB
            </p>
          </>
        )}
      </div>

      {displayError && (
        <div
          id={errorId}
          role="alert"
          aria-live="assertive"
          className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3"
        >
          <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={17} aria-hidden="true" />
          <p className="text-sm text-red-700">{displayError}</p>
        </div>
      )}
    </div>
  )
}
