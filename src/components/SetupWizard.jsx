import React, { useState } from 'react'
import { X, CheckCircle2, Loader2 } from 'lucide-react'
import * as LucideIcons from 'lucide-react'

const SetupWizard = ({ recommendation, onComplete, onCancel }) => {
  const [currentStep, setCurrentStep] = useState(0)
  const [formData, setFormData] = useState({})
  const [isCompleting, setIsCompleting] = useState(false)

  const steps = recommendation.setupSteps
  const totalSteps = steps.length
  const progress = ((currentStep + 1) / totalSteps) * 100

  const Icon = LucideIcons[recommendation.icon] || LucideIcons.Star

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      handleComplete()
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleComplete = () => {
    setIsCompleting(true)
    setTimeout(() => {
      onComplete(recommendation.id, formData)
    }, 1500)
  }

  const updateFormData = (stepIndex, value) => {
    setFormData(prev => ({
      ...prev,
      [stepIndex]: value
    }))
  }

  const currentStepData = steps[currentStep]
  const isLastStep = currentStep === totalSteps - 1

  if (isCompleting) {
    return (
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 animate-bounce" />
          </div>
          <h2 className="text-2xl font-semibold text-slate-900 mb-2">Setting Up...</h2>
          <p className="text-slate-600 mb-6">Your recommendation is being configured</p>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full animate-pulse" style={{ width: '100%' }}></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={(e) => {
      if (e.target === e.currentTarget) onCancel()
    }}>
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl">
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="p-8 border-b border-slate-200 text-center">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: recommendation.iconColor + '15' }}>
            <Icon className="w-8 h-8" style={{ color: recommendation.iconColor }} />
          </div>
          <h2 className="text-2xl font-semibold text-slate-900 mb-3">{recommendation.title}</h2>
          <div className="max-w-md mx-auto">
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-2">
              <div
                className="h-full bg-slate-900 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <span className="text-sm text-slate-600 font-medium">Step {currentStep + 1} of {totalSteps}</span>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-8">
          <StepContent
            step={currentStepData}
            stepIndex={currentStep}
            value={formData[currentStep]}
            onChange={(value) => updateFormData(currentStep, value)}
          />
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-200 flex gap-3">
          <button
            onClick={handleBack}
            disabled={currentStep === 0}
            className="flex-1 px-6 py-3 bg-white border border-slate-300 rounded-lg font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Back
          </button>
          <button
            onClick={handleNext}
            className="flex-1 px-6 py-3 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-colors"
          >
            {isLastStep ? 'Complete Setup' : 'Continue'}
          </button>
        </div>
      </div>
    </div>
  )
}

const StepContent = ({ step, stepIndex, value, onChange }) => {
  switch (step.type) {
    case 'radio':
      return <RadioStep step={step} value={value} onChange={onChange} />
    case 'multichoice':
      return <MultiChoiceStep step={step} value={value} onChange={onChange} />
    case 'slider':
      return <SliderStep step={step} value={value} onChange={onChange} />
    case 'form':
      return <FormStep step={step} value={value} onChange={onChange} />
    case 'action':
      return <ActionStep step={step} value={value} onChange={onChange} />
    default:
      return <div>Unknown step type</div>
  }
}

const RadioStep = ({ step, value, onChange }) => {
  return (
    <div>
      <h3 className="text-xl font-semibold text-slate-900 mb-2">{step.title}</h3>
      <p className="text-slate-600 mb-6">{step.description}</p>
      <div className="space-y-3">
        {step.options.map((option, index) => (
          <label
            key={index}
            className={`flex items-start p-4 border-2 rounded-xl cursor-pointer transition-all ${
              value === option.value
                ? 'border-slate-900 bg-slate-50'
                : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <input
              type="radio"
              name={step.title}
              value={option.value}
              checked={value === option.value}
              onChange={(e) => onChange(e.target.value)}
              className="sr-only"
            />
            <div className="flex items-center gap-4 flex-1">
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                value === option.value ? 'border-slate-900 bg-slate-900' : 'border-slate-300'
              }`}>
                {value === option.value && (
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                )}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-slate-900 mb-1">{option.label}</div>
                <p className="text-sm text-slate-600">{option.description}</p>
              </div>
            </div>
          </label>
        ))}
      </div>
    </div>
  )
}

const MultiChoiceStep = ({ step, value = [], onChange }) => {
  const handleToggle = (option) => {
    const newValue = value.includes(option)
      ? value.filter(v => v !== option)
      : [...value, option]
    onChange(newValue)
  }

  return (
    <div>
      <h3 className="text-xl font-semibold text-slate-900 mb-2">{step.title}</h3>
      <p className="text-slate-600 mb-6">{step.description}</p>
      <div className="space-y-3">
        {step.options.map((option, index) => (
          <label
            key={index}
            className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
              value.includes(option)
                ? 'border-slate-900 bg-slate-50'
                : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <input
              type="checkbox"
              checked={value.includes(option)}
              onChange={() => handleToggle(option)}
              className="sr-only"
            />
            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mr-4 ${
              value.includes(option) ? 'border-slate-900 bg-slate-900' : 'border-slate-300'
            }`}>
              {value.includes(option) && (
                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <span className="font-medium text-slate-900">{option}</span>
          </label>
        ))}
      </div>
    </div>
  )
}

const SliderStep = ({ step, value, onChange }) => {
  const currentValue = value || step.default || step.min

  return (
    <div>
      <h3 className="text-xl font-semibold text-slate-900 mb-2">{step.title}</h3>
      <p className="text-slate-600 mb-8">{step.description}</p>
      <div className="text-center mb-8">
        <div className="text-6xl font-bold text-slate-900 mb-8">{currentValue}</div>
        <input
          type="range"
          min={step.min}
          max={step.max}
          value={currentValue}
          onChange={(e) => onChange(parseInt(e.target.value))}
          className="w-full h-3 bg-slate-200 rounded-full appearance-none cursor-pointer slider-thumb"
        />
        <div className="flex justify-between text-sm text-slate-500 mt-2">
          <span>{step.min}</span>
          <span>{step.max}</span>
        </div>
      </div>
      <style jsx>{`
        .slider-thumb::-webkit-slider-thumb {
          appearance: none;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: #0f172a;
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(15, 23, 42, 0.3);
        }
        .slider-thumb::-moz-range-thumb {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: #0f172a;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 8px rgba(15, 23, 42, 0.3);
        }
      `}</style>
    </div>
  )
}

const FormStep = ({ step, value = {}, onChange }) => {
  const handleFieldChange = (fieldName, fieldValue) => {
    onChange({
      ...value,
      [fieldName]: fieldValue
    })
  }

  return (
    <div>
      <h3 className="text-xl font-semibold text-slate-900 mb-2">{step.title}</h3>
      <p className="text-slate-600 mb-6">{step.description}</p>
      <div className="space-y-5">
        {step.fields.map((field, index) => (
          <div key={index}>
            <label className="block text-sm font-semibold text-slate-900 mb-2">{field.label}</label>
            {field.type === 'textarea' ? (
              <textarea
                placeholder={field.placeholder}
                value={value[field.name] || ''}
                onChange={(e) => handleFieldChange(field.name, e.target.value)}
                rows={4}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-slate-900 focus:outline-none transition-colors resize-none"
              />
            ) : (
              <input
                type={field.type}
                placeholder={field.placeholder}
                value={value[field.name] || ''}
                onChange={(e) => handleFieldChange(field.name, e.target.value)}
                className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-slate-900 focus:outline-none transition-colors"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

const ActionStep = ({ step, value, onChange }) => {
  const [tested, setTested] = useState(false)
  const [testing, setTesting] = useState(false)

  const handleTest = () => {
    setTesting(true)
    setTimeout(() => {
      setTesting(false)
      setTested(true)
      onChange(true)
    }, 2000)
  }

  return (
    <div>
      <h3 className="text-xl font-semibold text-slate-900 mb-2">{step.title}</h3>
      <p className="text-slate-600 mb-8">{step.description}</p>
      <div className="flex flex-col items-center gap-6">
        <button
          onClick={handleTest}
          disabled={testing || tested}
          className={`px-8 py-3 rounded-xl font-medium transition-all ${
            tested
              ? 'bg-emerald-100 text-emerald-700 cursor-default'
              : testing
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-slate-900 text-white hover:bg-slate-800'
          }`}
        >
          {testing ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Testing...
            </span>
          ) : tested ? (
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Test Successful
            </span>
          ) : (
            'Send Test Event'
          )}
        </button>
        {tested && (
          <div className="w-full p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold text-emerald-900 mb-1">Webhook verified!</div>
              <p className="text-sm text-emerald-700">Your endpoint responded successfully (200 OK)</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default SetupWizard
