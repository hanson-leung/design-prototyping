import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Box, Typography, IconButton, TextField, Switch, Button, Drawer, Stack, Grow } from '@mui/material'
import { Close, ArrowUpward, CheckCircle } from '@mui/icons-material'

/* ═══════════════════════════════════════════════════════════════════════════
   DESIGN TOKENS
   ═══════════════════════════════════════════════════════════════════════════ */
const T = {
  bg: '#ffffff',
  surfaceLight: '#f7f7f7',
  bubbleUser: '#111111',
  bubbleBot: '#f2f2f2',
  text: '#111111',
  textSec: '#666666',
  textTer: '#999999',
  border: '#e5e5e5',
  borderLight: '#f0f0f0',
  r: '16px',
  rSm: '12px',
}
const font = { sans: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", sans-serif' }

/* ═══════════════════════════════════════════════════════════════════════════
   DATA
   ═══════════════════════════════════════════════════════════════════════════ */
const MOCK_POLICIES = [
  { id: 'p1', name: 'General Employee Spending', description: '234 employees · 3 existing rules', memberCount: 234, rulesCount: 3 },
  { id: 'p2', name: 'Sales — Travel & Client Meals', description: '67 employees · 5 existing rules', memberCount: 67, rulesCount: 5 },
  { id: 'p3', name: 'Contractors & Freelancers', description: '48 contractors · 2 existing rules', memberCount: 48, rulesCount: 2 },
  { id: 'p4', name: 'Marketing — Events & Sponsorships', description: '31 employees · 4 existing rules', memberCount: 31, rulesCount: 4 },
]

const WORKFLOW_CONDITIONS = [
  { id: 'amount', label: 'Purchase amount', description: 'Ask for receipt when spend exceeds a dollar amount', recommended: true },
  { id: 'category', label: 'Type of purchase', description: 'Only apply to certain spending categories (e.g. travel, meals)' },
  { id: 'vendor', label: 'Specific merchant', description: 'Target individual merchants like Amazon, Uber, etc.' },
  { id: 'department', label: 'Team or department', description: 'Only apply to certain teams in your company' },
]

const RELATED_FEATURES = [
  { id: 'auto-lock-cards', title: 'Auto-lock cards for missing receipts', description: 'If someone doesn\'t submit a receipt within 5 days, their card pauses until they do.', time: '3 min' },
  { id: 'auto-approve-low-spend', title: 'Auto-approve purchases under $15', description: 'Small purchases skip the approval queue — saves managers ~2 hours/week.', time: '2 min' },
  { id: 'scheduled-reports', title: 'Weekly compliance reports', description: 'Get a Monday morning email showing who\'s missing receipts and where spend went.', time: '2 min' },
  { id: 'card-controls', title: 'Smart card controls', description: 'Set per-transaction limits, block certain merchants, or disable cards after hours.', time: '4 min' },
  { id: 'violation-alerts', title: 'Real-time spend alerts', description: 'Get notified the moment someone violates a policy — not days later.', time: '2 min' },
]

/* ── Gmail Integration Data ── */
const GMAIL_CLIENT_ID = '110849657840853948844'
const GMAIL_OAUTH_SCOPE = 'https://www.googleapis.com/auth/gmail.readonly'

/* ── Flow configuration ── */
const FLOWS = {
  'adv-workflows-receipts': { startPhase: 'intro', headerSubtitle: 'Receipt requirements' },
  'gmail-integration': { startPhase: 'gmail-intro', headerSubtitle: 'Gmail integration' },
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════════════════ */
const SetupAssistant = ({ recommendation, onClose, onComplete }) => {
  const flowId = recommendation?.id || 'adv-workflows-receipts'
  const flow = FLOWS[flowId] || FLOWS['adv-workflows-receipts']

  const [messages, setMessages] = useState([])
  const [currentPhase, setCurrentPhase] = useState(flow.startPhase)
  const [isTyping, setIsTyping] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const messagesEndRef = useRef(null)
  const phaseGuard = useRef(new Set())
  const quickReplyRef = useRef(null)

  // ── Advanced Workflows state ──
  const [selectedPolicy, setSelectedPolicy] = useState(null)
  const [selectedConditions, setSelectedConditions] = useState(['amount'])
  const [amountThreshold, setAmountThreshold] = useState(75)
  const [requireReceipt, setRequireReceipt] = useState(true)


  // ── Unified input area state ──
  // inputMode: 'text' | 'choices' | 'multiselect' | 'config'
  const [inputMode, setInputMode] = useState('text')
  const [choicesData, setChoicesData] = useState(null)       // { options, onSelect }
  const [multiselectData, setMultiselectData] = useState(null) // { options, onSubmit }
  const [multiselectSelected, setMultiselectSelected] = useState([])
  const [multiselectOtherValue, setMultiselectOtherValue] = useState('')
  const [configData, setConfigData] = useState(null)          // { conditions, threshold, requireReceipt, onUpdate, onConfirm }

  const scrollToBottom = useCallback(() => {
    setTimeout(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, 80)
  }, [])

  const addBotMessage = useCallback((content, widgetType = null, widgetProps = null, delay = 350) => {
    return new Promise((resolve) => {
      setIsTyping(true); scrollToBottom()
      setTimeout(() => {
        setIsTyping(false)
        setMessages(prev => [...prev, { id: `m-${Date.now()}-${Math.random().toString(36).slice(2)}`, sender: 'bot', content, widgetType, widgetProps, stream: !!content, timestamp: new Date() }])
        scrollToBottom()
        // Wait for streaming to finish before resolving — keeps messages sequential
        const wordCount = content ? content.split(/\s+/g).length : 0
        const streamDuration = wordCount * 25 // ~25ms per word average
        setTimeout(resolve, streamDuration + 60)
      }, delay)
    })
  }, [scrollToBottom])

  const addUserMessage = useCallback((content) => {
    setMessages(prev => [...prev, { id: `m-${Date.now()}-${Math.random().toString(36).slice(2)}`, sender: 'user', content, timestamp: new Date() }])
    scrollToBottom()
  }, [scrollToBottom])

  // ── Input area helpers ──
  const clearInput = useCallback(() => {
    setInputMode('text'); setChoicesData(null); setMultiselectData(null); setMultiselectSelected([]); setMultiselectOtherValue(''); setConfigData(null)
  }, [])

  const showChoices = useCallback((options, onSelect) => {
    setInputMode('choices'); setChoicesData({ options, onSelect })
    setTimeout(() => scrollToBottom(), 50)
  }, [scrollToBottom])

  const showMultiselect = useCallback((options, selected, onSubmit) => {
    setInputMode('multiselect'); setMultiselectData({ options, onSubmit }); setMultiselectSelected(selected || []); setMultiselectOtherValue('')
    setTimeout(() => scrollToBottom(), 50)
  }, [scrollToBottom])

  const showConfig = useCallback((props) => {
    setInputMode('config'); setConfigData(props)
    setTimeout(() => scrollToBottom(), 50)
  }, [scrollToBottom])

  // ── Choice selection ──
  const handleChoiceSelect = (value, label) => {
    if (!choicesData) return
    const { onSelect } = choicesData
    clearInput()
    onSelect(value, label)
  }

  // ── Multiselect ──
  const toggleMultiselectOption = (id) => setMultiselectSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  const submitMultiselect = () => {
    if (!multiselectData) return
    const selections = [...multiselectSelected]
    if (multiselectOtherValue.trim()) selections.push(`other:${multiselectOtherValue.trim()}`)
    const labels = selections.map(s => s.startsWith('other:') ? s.slice(6) : (multiselectData.options.find(o => o.id === s)?.label || s))
    addUserMessage(labels.join(', '))
    multiselectData.onSubmit(selections)
    clearInput()
  }

  // ── Config confirm ──
  const handleConfigConfirm = () => {
    if (!configData) return
    configData.onConfirm?.()
    clearInput()
  }

  // ── Text input ──
  const handleSendMessage = () => {
    if (inputMode !== 'text') return
    const text = inputValue.trim(); if (!text) return
    setInputValue(''); addUserMessage(text)
    const lower = text.toLowerCase()
    setTimeout(async () => {
      if (lower.includes('skip') || lower.includes('cancel')) await addBotMessage("No worries — you can set this up anytime from the [Policies page](/setup-assistant).")
      else if (lower.includes('help') || lower.includes('what')) await addBotMessage("I'm helping you turn on a receipt requirement for your team's spending. Just follow the steps, or ask me anything.")
      else if (['yes','let','start','go','ready'].some(w => lower.includes(w))) {
        if (currentPhase === 'intro') quickReplyRef.current('yes', text)
        else await addBotMessage("Let's keep going — we're almost there.")
      } else await addBotMessage("Tap one of the options below to continue, or type **help** if you have a question.")
    }, 200)
  }
  const handleKeyDown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage() } }

  // ── Core action handler (called by choices) ──
  // Keep quickReplyRef always pointing to the latest closure
  const handleQuickReply = useCallback(async (value, label) => {
    addUserMessage(label)
    if (currentPhase === 'intro') {
      if (value === 'more') {
        await addBotMessage("Here's the idea: when someone on your team spends over $75, Ramp will automatically ask them to attach a receipt before they forget.\n\nNo more chasing people down. No more missing documentation at audit time.\n\n**73% of companies your size** already have this turned on.")
        showChoices([{ label: "Sounds good, let's set it up", value: 'yes', primary: true }, { label: 'Not right now', value: 'cancel' }], (v, l) => quickReplyRef.current(v, l))
        return
      }
      if (value === 'cancel') {
        await addBotMessage("No problem — receipt requirements will be here whenever you're ready.")
        await addBotMessage("In the meantime, here are a few other things I can help you set up:\n\n- **Auto-lock cards** for missing receipts — if someone doesn't submit within 5 days, their card pauses\n- **Auto-approve small purchases** under $15 — saves managers ~2 hours/week\n- **Weekly compliance reports** — a Monday morning email showing who's missing receipts\n- **Smart card controls** — per-transaction limits, merchant blocks, after-hours lockdowns\n- **Real-time spend alerts** — get notified the moment someone violates a policy\n\nJust say the word and I'll walk you through any of these.", null, null, 400)
        clearInput()
        return
      }
      setCurrentPhase('prereqs'); return
    }
    if (currentPhase === 'configure-done') { if (value === 'add-condition') setCurrentPhase('condition-select'); else if (value === 'use-recommended') setCurrentPhase('review'); return }
    if (currentPhase === 'review-ready') { if (value === 'activate') setCurrentPhase('complete'); else if (value === 'edit') setCurrentPhase('condition-select'); return }
    if (currentPhase === 'complete-done') {
      if (value === 'explore') {
        await addBotMessage("These work great alongside your new receipt rule. Each one takes just a few minutes:")
        showChoices(RELATED_FEATURES.map(f => ({ label: `${f.title} (${f.time})`, value: f.id, description: f.description })), (val, label) => { addUserMessage(label); addBotMessage(`Great pick — I'll help you set up **${label.replace(/ \(\d+ min\)/, '')}** next. (This is where the next setup flow would start.)`) })
      }
      else if (value === 'done') { await addBotMessage("You're all set. Your team will start seeing receipt prompts on their next qualifying purchase."); setTimeout(() => onComplete?.(recommendation?.id, { policy: selectedPolicy, conditions: selectedConditions, threshold: amountThreshold }), 800) }
    }
    // ── Gmail Integration flow ──
    if (currentPhase === 'gmail-intro') {
      if (value === 'more') {
        await addBotMessage("When someone on your team gets an order confirmation or purchase receipt email, Ramp automatically finds it and attaches it to the matching transaction.\n\nNo one has to forward emails, take photos, or upload anything.\n\n**It's read-only** — Ramp can only see receipt-like emails. It can't send, delete, or read anything else. It's ISO 27001 and SOC 2 certified.")
        showChoices([{ label: "Sounds good, let's connect it", value: 'yes', primary: true }, { label: 'Not right now', value: 'cancel' }], (v, l) => quickReplyRef.current(v, l))
        return
      }
      if (value === 'cancel') {
        await addBotMessage("No problem — the Gmail integration will be here whenever you're ready.")
        await addBotMessage("In the meantime, here are a few other things I can help you set up:\n\n- **Receipt requirements** — automatically ask employees for receipts on purchases over $75\n- **Auto-lock cards** for missing receipts — card pauses until they submit\n- **Weekly compliance reports** — Monday morning email with spend summary\n- **Smart card controls** — per-transaction limits, merchant blocks\n\nJust say the word and I'll walk you through any of these.", null, null, 400)
        clearInput()
        return
      }
      setCurrentPhase('gmail-prereqs'); return
    }
    if (currentPhase === 'gmail-privacy-done') {
      if (value === 'privacy-ok') setCurrentPhase('gmail-admin-guide')
      else if (value === 'privacy-questions') {
        await addBotMessage("Great question. Here's the full picture:\n\n- Ramp **only scans email subject lines and attachments** that look like receipts — order confirmations, booking receipts, purchase emails\n- **Nothing is stored** unless it matches a Ramp transaction\n- Employees can **opt out individually** from their Ramp settings at any time\n- Your existing memo, receipt, and coding rules all still apply\n- All data handling follows your **Ramp Platform Agreement**\n\nFeel good about it?")
        showChoices([{ label: 'Yes, let\'s continue', value: 'privacy-ok', primary: true }, { label: 'I need to check with my team', value: 'cancel' }], (v, l) => quickReplyRef.current(v, l))
      }
      else if (value === 'cancel') { await addBotMessage("Totally fair — take your time. You can start this setup anytime from the [Integrations page](/setup-assistant)."); clearInput() }
      return
    }
    if (currentPhase === 'gmail-admin-guide-done') {
      if (value === 'admin-done') setCurrentPhase('gmail-connecting')
      else if (value === 'admin-help') {
        await addBotMessage("No worries — here are a few things to check:\n\n- Make sure you're signed in as a **Google Workspace superadmin** (not just a regular admin)\n- The Domain-wide Delegation page is at: **Security → API Controls → Domain-wide Delegation**\n- If you don't see \"Add new\", your organization may have restricted API access — check with your IT team\n\nWant to try again?")
        showChoices([{ label: 'I got it — it\'s authorized', value: 'admin-done', primary: true }, { label: 'I\'ll come back later', value: 'cancel' }], (v, l) => quickReplyRef.current(v, l))
      }
      else if (value === 'cancel') { await addBotMessage("No rush — you can pick this up anytime from the [Integrations page](/setup-assistant). The steps above will be the same."); clearInput() }
      return
    }
    if (currentPhase === 'gmail-complete-done') {
      if (value === 'explore') {
        await addBotMessage("These pair nicely with your new Gmail integration:")
        showChoices([
          { label: 'Receipt requirements ($75 threshold)', value: 'receipt-req', description: 'Auto-require receipts on larger purchases' },
          { label: 'Auto-lock cards for missing receipts', value: 'auto-lock', description: 'Card pauses until receipt is submitted' },
          { label: 'Weekly compliance reports', value: 'reports', description: 'Monday morning email with spend + receipt status' },
        ], (val, lbl) => { addUserMessage(lbl); addBotMessage(`I'll help you set up **${lbl.replace(/ \(.*\)/, '')}** next. (This is where the next setup flow would start.)`) })
      }
      else if (value === 'done') { await addBotMessage("You're all set. Receipts will start matching automatically — most employees won't even notice the change."); setTimeout(() => onComplete?.(recommendation?.id, {}), 800) }
    }
  }, [currentPhase, addUserMessage, addBotMessage, showChoices, clearInput, selectedPolicy, selectedConditions, amountThreshold, onComplete, recommendation])

  // Always keep ref in sync with latest handleQuickReply
  quickReplyRef.current = handleQuickReply
  const stableQuickReply = useCallback((v, l) => quickReplyRef.current(v, l), [])

  // ── Phase effects ──

  useEffect(() => {
    if (currentPhase !== 'intro' || phaseGuard.current.has('intro')) return; phaseGuard.current.add('intro')
    ;(async () => {
      await addBotMessage("Right now, when your team spends over $75, there's no automatic receipt requirement — which means your finance team ends up chasing people down later.", null, null, 400)
      await addBotMessage("I can turn on an automatic receipt prompt in about 60 seconds. **Your employees won't notice much** — they'll just get a quick nudge to snap a photo of their receipt.", null, null, 400)
      showChoices([{ label: "Let's do it", value: 'yes', primary: true }, { label: 'Tell me more first', value: 'more' }], stableQuickReply)
    })()
  }, [currentPhase, addBotMessage, showChoices, stableQuickReply]) // eslint-disable-line

  useEffect(() => {
    if (currentPhase !== 'prereqs' || phaseGuard.current.has('prereqs')) return; phaseGuard.current.add('prereqs')
    addBotMessage("Let me make sure everything's ready on your account...", 'prereq-checker', {
      checks: [{ label: 'Your Ramp account is active' }, { label: 'You have admin permissions' }, { label: 'At least one spending policy exists' }, { label: 'Advanced Workflows is enabled' }],
      onComplete: () => setCurrentPhase('prereqs-done')
    }, 300)
  }, [currentPhase, addBotMessage])

  useEffect(() => {
    if (currentPhase !== 'prereqs-done' || phaseGuard.current.has('prereqs-done')) return; phaseGuard.current.add('prereqs-done')
    ;(async () => {
      await addBotMessage("Everything looks good. You have **4 employee groups** set up — which ones should require receipts on purchases over $75?", null, null, 400)
      const policyOptions = [
        ...MOCK_POLICIES.map(p => ({ id: p.id, label: p.name, description: p.description })),
        { id: 'all', label: 'All expense policies', description: `${MOCK_POLICIES.reduce((n, p) => n + p.memberCount, 0)} employees across all policies` },
      ]
      showMultiselect(policyOptions, [], (sel) => {
        const hasAll = sel.includes('all')
        if (hasAll) {
          setSelectedPolicy({ id: 'all', name: 'All expense policies', memberCount: MOCK_POLICIES.reduce((n, p) => n + p.memberCount, 0), rulesCount: MOCK_POLICIES.reduce((n, p) => n + p.rulesCount, 0) })
        } else {
          const pid = sel[0]?.startsWith('other:') ? null : sel[0]
          setSelectedPolicy(MOCK_POLICIES.find(p => p.id === pid) || { id: 'custom', name: sel[0]?.replace('other:', '') || 'Custom', memberCount: 0, rulesCount: 0 })
        }
        setCurrentPhase('configure')
      })
    })()
  }, [currentPhase, addBotMessage, showMultiselect])

  useEffect(() => {
    if (currentPhase !== 'configure' || phaseGuard.current.has('configure') || !selectedPolicy) return; phaseGuard.current.add('configure')
    clearInput()
    ;(async () => {
      await addBotMessage(`**${selectedPolicy.name}** — ${selectedPolicy.memberCount} people, ${selectedPolicy.rulesCount} existing rules. This won't conflict with any of them.`, null, null, 300)
      await addBotMessage("We recommend **$75 as the threshold** — high enough to skip coffee and lunch, low enough to catch everything that matters. Want to go with this, or adjust?", null, null, 350)
      showChoices([{ label: 'Use this — looks right', value: 'use-recommended', primary: true }, { label: 'Let me customize', value: 'add-condition' }], stableQuickReply)
      setCurrentPhase('configure-done')
    })()
  }, [currentPhase, selectedPolicy, addBotMessage, clearInput, showChoices, stableQuickReply])

  useEffect(() => {
    if (currentPhase !== 'condition-select' || phaseGuard.current.has('condition-select')) return; phaseGuard.current.add('condition-select')
    ;(async () => {
      await addBotMessage("When should employees be asked for a receipt? Pick one or more:", null, null, 300)
      showMultiselect(WORKFLOW_CONDITIONS.map(c => ({ id: c.id, label: c.label, description: c.description, recommended: c.recommended })), selectedConditions, (sel) => {
        setSelectedConditions(sel.filter(s => !s.startsWith('other:')).length > 0 ? sel.filter(s => !s.startsWith('other:')) : ['amount'])
        setCurrentPhase('condition-configure')
      })
    })()
  }, [currentPhase, addBotMessage, selectedConditions, showMultiselect])

  useEffect(() => {
    if (currentPhase !== 'condition-configure' || phaseGuard.current.has('condition-configure')) return; phaseGuard.current.add('condition-configure')
    clearInput()
    ;(async () => {
      await addBotMessage("Set the dollar amount and action. You can always change this later.", null, null, 300)
      showConfig({
        conditions: selectedConditions, threshold: amountThreshold, requireReceipt,
        onUpdate: ({ threshold, receipt }) => { if (threshold !== undefined) setAmountThreshold(threshold); if (receipt !== undefined) setRequireReceipt(receipt) },
        onConfirm: () => setCurrentPhase('review')
      })
    })()
  }, [currentPhase, addBotMessage, selectedConditions, amountThreshold, requireReceipt, clearInput, showConfig])

  useEffect(() => {
    if (currentPhase !== 'review' || phaseGuard.current.has('review')) return; phaseGuard.current.add('review')
    clearInput()
    ;(async () => {
      await addBotMessage("Here's exactly what will happen when you turn this on:", 'workflow-preview', { policy: selectedPolicy, conditions: selectedConditions, threshold: amountThreshold, requireReceipt }, 350)
      await addBotMessage(`This will apply to all **${selectedPolicy?.memberCount || 0} people** in ${selectedPolicy?.name} immediately. They'll see a receipt prompt on their next qualifying purchase.\n\nYou can turn this off or adjust it anytime from the [Policies page](/setup-assistant).`, null, null, 300)
      showChoices([{ label: 'Turn it on', value: 'activate', primary: true }, { label: 'Go back and edit', value: 'edit' }], stableQuickReply)
      setCurrentPhase('review-ready')
    })()
  }, [currentPhase, selectedPolicy, selectedConditions, amountThreshold, requireReceipt, addBotMessage, clearInput, showChoices, stableQuickReply])

  useEffect(() => {
    if (currentPhase !== 'complete' || phaseGuard.current.has('complete')) return; phaseGuard.current.add('complete')
    clearInput()
    ;(async () => {
      addUserMessage('Turn it on')
      await addBotMessage(null, 'activation-progress', {
        steps: ['Checking your configuration...', `Applying to ${selectedPolicy?.memberCount || 0} employees...`, 'Turning on the receipt rule...'],
        onComplete: () => setCurrentPhase('complete-done')
      }, 300)
    })()
  }, [currentPhase, addBotMessage, addUserMessage, selectedPolicy, clearInput])

  useEffect(() => {
    if (currentPhase !== 'complete-done' || phaseGuard.current.has('complete-done')) return; phaseGuard.current.add('complete-done')
    ;(async () => {
      await addBotMessage(null, 'success-banner', { title: 'Receipt rule is live', subtitle: `${selectedPolicy?.memberCount || 0} employees in ${selectedPolicy?.name || 'your policy'} will now be prompted for receipts on purchases over $${amountThreshold}.` }, 300)
      await addBotMessage("Want to see a few more things you can automate? Most admins set these up at the same time:", null, null, 300)
      showChoices([{ label: 'Show me', value: 'explore', primary: true }, { label: "I'm done for now", value: 'done' }], stableQuickReply)
    })()
  }, [currentPhase, selectedPolicy, amountThreshold, addBotMessage, showChoices, stableQuickReply])

  /* ═══════════════════════════════════════════════════════════════════════
     GMAIL INTEGRATION — Phase effects
     ═══════════════════════════════════════════════════════════════════════ */

  useEffect(() => {
    if (currentPhase !== 'gmail-intro' || phaseGuard.current.has('gmail-intro')) return; phaseGuard.current.add('gmail-intro')
    ;(async () => {
      await addBotMessage("Right now, your employees are manually uploading receipts — or your finance team is chasing them down after the fact.", null, null, 400)
      await addBotMessage("I can connect Ramp to your team's Gmail so receipts are captured automatically. Order confirmations, booking emails, purchase receipts — all matched to the right transaction **without anyone lifting a finger**.", null, null, 450)
      await addBotMessage("It takes about 2 minutes, and it's completely read-only — Ramp can't send, delete, or read anything that isn't a receipt.", null, null, 400)
      showChoices([{ label: "Let's connect it", value: 'yes', primary: true }, { label: 'How exactly does it work?', value: 'more' }], stableQuickReply)
    })()
  }, [currentPhase, addBotMessage, showChoices, stableQuickReply])

  useEffect(() => {
    if (currentPhase !== 'gmail-prereqs' || phaseGuard.current.has('gmail-prereqs')) return; phaseGuard.current.add('gmail-prereqs')
    addBotMessage("Let me check a few things on your account...", 'prereq-checker', {
      checks: [
        { label: 'Your Ramp account is active' },
        { label: 'You have admin permissions' },
        { label: 'Google Workspace detected' },
        { label: 'Domain-wide delegation is available' },
      ],
      onComplete: () => setCurrentPhase('gmail-privacy')
    }, 300)
  }, [currentPhase, addBotMessage])

  useEffect(() => {
    if (currentPhase !== 'gmail-privacy' || phaseGuard.current.has('gmail-privacy')) return; phaseGuard.current.add('gmail-privacy')
    clearInput()
    ;(async () => {
      await addBotMessage("Everything checks out. This will apply to **all 325 employees** on your Google Workspace. Quick security note — here's exactly what Ramp will and won't have access to:", 'permission-preview', null, 350)
      await addBotMessage("Employees can opt out individually from their Ramp settings if they'd rather upload receipts manually.", null, null, 350)
      showChoices([{ label: 'That works for me', value: 'privacy-ok', primary: true }, { label: 'I have questions about privacy', value: 'privacy-questions' }], stableQuickReply)
      setCurrentPhase('gmail-privacy-done')
    })()
  }, [currentPhase, addBotMessage, clearInput, showChoices, stableQuickReply])

  useEffect(() => {
    if (currentPhase !== 'gmail-admin-guide' || phaseGuard.current.has('gmail-admin-guide')) return; phaseGuard.current.add('gmail-admin-guide')
    clearInput()
    ;(async () => {
      await addBotMessage("Now I need you to do one thing in your Google Admin Console. It takes about 2 minutes:", 'google-admin-steps', { clientId: GMAIL_CLIENT_ID, oauthScope: GMAIL_OAUTH_SCOPE }, 350)
      await addBotMessage("Once you've clicked **Authorize** in the Google Admin Console, let me know and I'll test the connection.", null, null, 350)
      showChoices([{ label: 'Done — I authorized it', value: 'admin-done', primary: true }, { label: 'I need help with this step', value: 'admin-help' }], stableQuickReply)
      setCurrentPhase('gmail-admin-guide-done')
    })()
  }, [currentPhase, addBotMessage, clearInput, showChoices, stableQuickReply])

  useEffect(() => {
    if (currentPhase !== 'gmail-connecting' || phaseGuard.current.has('gmail-connecting')) return; phaseGuard.current.add('gmail-connecting')
    clearInput()
    ;(async () => {
      addUserMessage('Done — I authorized it')
      await addBotMessage(null, 'activation-progress', {
        steps: [
          'Testing the connection to Google Workspace...',
          'Verifying domain-wide delegation permissions...',
          'Setting up inbox scanning for 325 employees...',
        ],
        onComplete: () => setCurrentPhase('gmail-complete')
      }, 300)
    })()
  }, [currentPhase, addBotMessage, addUserMessage, clearInput])

  useEffect(() => {
    if (currentPhase !== 'gmail-complete' || phaseGuard.current.has('gmail-complete')) return; phaseGuard.current.add('gmail-complete')
    ;(async () => {
      await addBotMessage(null, 'success-banner', {
        title: 'Gmail integration is live',
        subtitle: 'Ramp will now automatically capture receipts from all employee inboxes and match them to transactions.'
      }, 300)
      await addBotMessage("Most employees won't notice anything — their receipt emails will just show up matched to the right transaction in Ramp. No uploading, no forwarding.\n\nYou can manage this anytime from the [Integrations page](/setup-assistant).", null, null, 350)
      showChoices([{ label: 'Show me related automations', value: 'explore', primary: true }, { label: "I'm done for now", value: 'done' }], stableQuickReply)
      setCurrentPhase('gmail-complete-done')
    })()
  }, [currentPhase, addBotMessage, showChoices, stableQuickReply])

  return (
    <Drawer anchor="right" open onClose={onClose}
      PaperProps={{ sx: { width: { xs: '100%', sm: 420 }, maxWidth: '100vw', display: 'flex', flexDirection: 'column', borderRadius: 0, fontFamily: font.sans, overflow: 'hidden', bgcolor: T.bg } }}
      slotProps={{ backdrop: { sx: { bgcolor: 'rgba(0,0,0,0.2)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' } } }}
    >
      {/* ── Header ── */}
      <Box sx={{
        flexShrink: 0, px: 2, py: 1.5,
        bgcolor: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${T.border}`,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Box sx={{ width: 34, height: 34, borderRadius: '10px', bgcolor: T.text, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Typography sx={{ color: 'white', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.02em' }}>AI</Typography>
          </Box>
          <Box>
            <Typography sx={{ fontFamily: font.sans, fontWeight: 600, fontSize: '0.9rem', color: T.text, lineHeight: 1.25 }}>Setup Assistant</Typography>
            <Typography sx={{ fontFamily: font.sans, fontSize: '0.7rem', color: T.textTer, lineHeight: 1.2 }}>{flow.headerSubtitle}</Typography>
          </Box>
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ color: T.textTer, '&:hover': { bgcolor: T.surfaceLight }, borderRadius: '50%', width: 30, height: 30 }}>
          <Close sx={{ fontSize: 16 }} />
        </IconButton>
      </Box>

      {/* ── Messages ── */}
      <Box sx={{ flex: 1, overflow: 'auto', px: 1.5, py: 1.5, bgcolor: T.bg, '&::-webkit-scrollbar': { width: 0 } }}>
        <Stack spacing={0.75}>
          {messages.map((msg) => <MessageBubble key={msg.id} message={msg} />)}
          {isTyping && <ThinkingShimmer />}
          <div ref={messagesEndRef} />
        </Stack>
      </Box>

      {/* ── Input area (unified) ── */}
      <Box sx={{
        flexShrink: 0,
        bgcolor: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
        borderTop: `1px solid ${T.border}`,
      }}>
        {inputMode === 'choices' && choicesData && (
          <ChoicesInput options={choicesData.options} onSelect={handleChoiceSelect} />
        )}
        {inputMode === 'multiselect' && multiselectData && (
          <MultiselectInput options={multiselectData.options} selected={multiselectSelected} otherValue={multiselectOtherValue} onToggle={toggleMultiselectOption} onOtherChange={setMultiselectOtherValue} onSubmit={submitMultiselect} />
        )}
        {inputMode === 'config' && configData && (
          <ConfigInput {...configData} onConfirm={handleConfigConfirm} />
        )}
        {inputMode === 'text' && (
          <Box sx={{ p: 1, display: 'flex', gap: 0.75, alignItems: 'flex-end' }}>
            <TextField fullWidth size="small" placeholder="Ask a question..." value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyDown={handleKeyDown} multiline maxRows={4}
              sx={{ '& .MuiOutlinedInput-root': { fontFamily: font.sans, fontSize: '0.875rem', borderRadius: '20px', bgcolor: T.surfaceLight, minHeight: 40, '& fieldset': { border: 'none' }, px: 0.5 } }}
            />
            <IconButton onClick={handleSendMessage} disabled={!inputValue.trim()} sx={{
              width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
              bgcolor: inputValue.trim() ? T.text : 'transparent', color: inputValue.trim() ? 'white' : T.textTer,
              '&:hover': { bgcolor: inputValue.trim() ? '#333' : T.surfaceLight },
              transition: 'all 0.15s ease', '&.Mui-disabled': { color: T.textTer },
            }}>
              <ArrowUpward sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        )}
      </Box>
    </Drawer>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   CHOICES INPUT — single-select options in the input area
   ═══════════════════════════════════════════════════════════════════════════ */
const ChoicesInput = ({ options, onSelect }) => {
  const [showOther, setShowOther] = useState(false)
  const [otherValue, setOtherValue] = useState('')
  const otherRef = useRef(null)
  useEffect(() => { if (showOther && otherRef.current) otherRef.current.focus() }, [showOther])

  return (
    <Box sx={{ p: 1.5 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {options.map((o) => (
          <Box key={o.value} component="button" onClick={() => onSelect(o.value, o.label)}
            sx={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              width: '100%', textAlign: 'left',
              px: 1.5, py: 1.125, borderRadius: T.rSm, cursor: 'pointer',
              fontFamily: font.sans, fontSize: '0.85rem', fontWeight: 500,
              border: '1px solid', outline: 'none',
              transition: 'all 0.15s ease',
              ...(o.primary
                ? { bgcolor: T.text, color: 'white', borderColor: T.text, '&:hover': { bgcolor: '#333' } }
                : { bgcolor: 'white', color: T.text, borderColor: T.border, '&:hover': { bgcolor: T.surfaceLight } }),
            }}
          >
            {o.label}
            <Typography component="span" sx={{ fontSize: '0.8rem', opacity: 0.5 }}>→</Typography>
          </Box>
        ))}
        {/* Other — free text */}
        <Box sx={{
          display: 'flex', alignItems: 'center',
          width: '100%', px: 1.5, py: 1.125, borderRadius: T.rSm,
          fontFamily: font.sans, fontSize: '0.85rem',
          border: '1px dashed', borderColor: T.border, color: T.textSec,
          cursor: 'pointer', '&:hover': { bgcolor: T.surfaceLight },
          transition: 'all 0.15s ease',
        }} onClick={() => { if (!showOther) setShowOther(true) }}>
          {showOther ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, width: '100%' }}>
              <Box component="input" ref={otherRef} value={otherValue} onChange={(e) => setOtherValue(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && otherValue.trim()) { e.preventDefault(); onSelect('other', otherValue.trim()) } }}
                placeholder="Type your response..."
                sx={{ border: 'none', outline: 'none', flex: 1, fontSize: '0.85rem', fontFamily: font.sans, bgcolor: 'transparent', color: T.text, '&::placeholder': { color: T.textTer } }}
              />
              {otherValue.trim() && (
                <IconButton size="small" onClick={(e) => { e.stopPropagation(); onSelect('other', otherValue.trim()) }}
                  sx={{ width: 28, height: 28, borderRadius: '50%', bgcolor: T.text, color: 'white', '&:hover': { bgcolor: '#333' }, flexShrink: 0 }}>
                  <ArrowUpward sx={{ fontSize: 14 }} />
                </IconButton>
              )}
            </Box>
          ) : 'Something else...'}
        </Box>
      </Box>
    </Box>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   MULTISELECT INPUT — multi-select options in the input area
   ═══════════════════════════════════════════════════════════════════════════ */
const MultiselectInput = ({ options, selected, otherValue, onToggle, onOtherChange, onSubmit }) => {
  const [showOther, setShowOther] = useState(false)
  const otherRef = useRef(null)
  useEffect(() => { if (showOther && otherRef.current) otherRef.current.focus() }, [showOther])

  return (
    <Box sx={{ p: 1.5 }}>
      <Typography sx={{ fontFamily: font.sans, fontSize: '0.75rem', color: T.textSec, mb: 1, fontWeight: 500, textAlign: 'center' }}>
        Select all that apply
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '6px', mb: 1.25 }}>
        {options.map((opt) => {
          const on = selected.includes(opt.id)
          return (
            <Box key={opt.id} onClick={() => onToggle(opt.id)} sx={{
              display: 'flex', alignItems: 'center', gap: 1.25,
              px: 1.5, py: 1, borderRadius: T.rSm, cursor: 'pointer',
              bgcolor: on ? T.surfaceLight : 'transparent',
              border: '1px solid', borderColor: on ? T.text : T.border,
              transition: 'all 0.15s ease', '&:hover': { bgcolor: T.surfaceLight },
              userSelect: 'none',
            }}>
              <Box sx={{
                width: 20, height: 20, borderRadius: '6px', flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.15s ease',
                ...(on ? { bgcolor: T.text } : { bgcolor: 'white', border: `1.5px solid ${T.border}` }),
              }}>
                {on && <CheckCircle sx={{ fontSize: 16, color: 'white' }} />}
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontFamily: font.sans, fontSize: '0.85rem', fontWeight: 500, lineHeight: 1.3, color: T.text }}>{opt.label}</Typography>
                {opt.description && <Typography sx={{ fontFamily: font.sans, fontSize: '0.75rem', color: T.textSec, lineHeight: 1.35, mt: '2px' }}>{opt.description}</Typography>}
              </Box>
              {opt.recommended && (
                <Box sx={{ fontFamily: font.sans, fontSize: '0.625rem', fontWeight: 600, color: T.textSec, bgcolor: T.surfaceLight, border: `1px solid ${T.border}`, borderRadius: '8px', px: 0.75, py: '2px', flexShrink: 0 }}>Most popular</Box>
              )}
            </Box>
          )
        })}
        <Box onClick={() => { if (!showOther) setShowOther(true) }} sx={{
          display: 'flex', alignItems: 'center', gap: 1.25,
          px: 1.5, py: 1, borderRadius: T.rSm, cursor: 'pointer',
          fontFamily: font.sans, fontSize: '0.85rem', color: T.textSec,
          border: '1px dashed', borderColor: T.border,
          '&:hover': { bgcolor: T.surfaceLight }, transition: 'all 0.15s ease', userSelect: 'none',
        }}>
          {showOther ? (
            <Box component="input" ref={otherRef} value={otherValue} onChange={(e) => onOtherChange(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onSubmit() } }} placeholder="Type something else..." sx={{ border: 'none', outline: 'none', flex: 1, fontSize: '0.85rem', fontFamily: font.sans, bgcolor: 'transparent', color: T.text, '&::placeholder': { color: T.textTer } }} />
          ) : 'Other...'}
        </Box>
      </Box>
      <Button fullWidth disabled={selected.length === 0 && !otherValue.trim()} onClick={onSubmit} sx={{
        fontFamily: font.sans, fontWeight: 600, fontSize: '0.85rem', textTransform: 'none',
        borderRadius: '20px', py: 1.25, minHeight: 44,
        bgcolor: T.text, color: 'white', '&:hover': { bgcolor: '#333' },
        '&.Mui-disabled': { bgcolor: T.surfaceLight, color: T.textTer },
        transition: 'all 0.15s ease',
      }}>
        Continue {selected.length > 0 && `(${selected.length})`}
      </Button>
    </Box>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   CONFIG INPUT — threshold + toggle in the input area
   ═══════════════════════════════════════════════════════════════════════════ */
const ConfigInput = ({ conditions, threshold: initT, requireReceipt: initR, onUpdate, onConfirm }) => {
  const [threshold, setThreshold] = useState(initT || 75)
  const [receipt, setReceipt] = useState(initR !== false)
  const changeT = (d) => { const n = Math.max(0, Math.min(500, threshold + d)); setThreshold(n); onUpdate?.({ threshold: n }) }

  return (
    <Box sx={{ p: 1.5 }}>
      {conditions.includes('amount') && (
        <Box sx={{ mb: 1.5 }}>
          <Typography sx={{ fontFamily: font.sans, fontSize: '0.75rem', fontWeight: 500, color: T.textSec, mb: 1, textAlign: 'center' }}>
            Ask for a receipt when someone spends more than
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2.5 }}>
            <IconButton onClick={() => changeT(-25)} disabled={threshold <= 0} sx={{ width: 36, height: 36, borderRadius: '50%', border: `1px solid ${T.border}`, '&:hover:not(:disabled)': { bgcolor: T.surfaceLight }, color: T.text, fontSize: 18 }}>−</IconButton>
            <Typography sx={{ fontFamily: font.sans, fontSize: '2rem', fontWeight: 700, color: T.text, minWidth: 80, textAlign: 'center' }}>${threshold}</Typography>
            <IconButton onClick={() => changeT(25)} disabled={threshold >= 500} sx={{ width: 36, height: 36, borderRadius: '50%', border: `1px solid ${T.border}`, '&:hover:not(:disabled)': { bgcolor: T.surfaceLight }, color: T.text, fontSize: 18 }}>+</IconButton>
          </Box>
        </Box>
      )}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 0.5, py: 1, borderTop: `1px solid ${T.borderLight}`, mb: 1.5 }}>
        <Typography sx={{ fontFamily: font.sans, fontSize: '0.85rem', fontWeight: 500, color: T.text }}>Require a receipt</Typography>
        <Switch size="small" checked={receipt} onChange={() => { setReceipt(!receipt); onUpdate?.({ receipt: !receipt }) }}
          sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: T.text }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: T.text } }} />
      </Box>
      <Button fullWidth onClick={() => { onUpdate?.({ threshold, receipt }); onConfirm() }}
        sx={{
          fontFamily: font.sans, fontWeight: 600, fontSize: '0.85rem', textTransform: 'none',
          borderRadius: '20px', py: 1.25, minHeight: 44,
          bgcolor: T.text, color: 'white', '&:hover': { bgcolor: '#333' },
        }}>
        Looks good
      </Button>
    </Box>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   THINKING SHIMMER — subtle skeleton line instead of bouncing dots
   ═══════════════════════════════════════════════════════════════════════════ */
const ThinkingShimmer = () => (
  <Box sx={{ display: 'flex', justifyContent: 'flex-start', pl: 0.5 }}>
    <Box sx={{ px: 0.25, py: 0.5, display: 'flex', alignItems: 'center' }}>
      <Box sx={{
        width: 60, height: 6, borderRadius: 3,
        background: `linear-gradient(90deg, ${T.border} 25%, ${T.surfaceLight} 50%, ${T.border} 75%)`,
        backgroundSize: '200% 100%',
        animation: 'shimmer 1.5s ease-in-out infinite',
        '@keyframes shimmer': { '0%': { backgroundPosition: '200% 0' }, '100%': { backgroundPosition: '-200% 0' } },
      }} />
    </Box>
  </Box>
)

/* ═══════════════════════════════════════════════════════════════════════════
   MESSAGE BUBBLE (display only — no interactive widgets)
   ═══════════════════════════════════════════════════════════════════════════ */
const MessageBubble = ({ message }) => {
  if (message.sender === 'user') {
    return (
      <Grow in timeout={150}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Box sx={{ px: 1.75, py: 0.875, borderRadius: '18px 18px 4px 18px', bgcolor: T.bubbleUser, color: 'white', maxWidth: '82%' }}>
            <Typography sx={{ fontFamily: font.sans, fontSize: '0.875rem', lineHeight: 1.45 }}>{message.content}</Typography>
          </Box>
        </Box>
      </Grow>
    )
  }
  return (
    <Grow in timeout={200}>
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', maxWidth: '92%' }}>
        {message.content && (
          <Box sx={{ px: 0.5, py: 0.25, maxWidth: '100%', mb: message.widgetType ? 0.5 : 0 }}>
            <StreamingText text={message.content} stream={message.stream} />
          </Box>
        )}
        {message.widgetType && (
          <Box sx={{ width: '100%', mt: message.content ? 0.25 : 0 }}>
            <DisplayWidget type={message.widgetType} props={message.widgetProps} />
          </Box>
        )}
      </Box>
    </Grow>
  )
}

/* ── Streaming text — word-by-word reveal for bot messages ── */
const StreamingText = ({ text, stream }) => {
  const [visibleWords, setVisibleWords] = useState(stream ? 0 : Infinity)
  const words = text.split(/(\s+)/g)
  const ran = useRef(false)

  useEffect(() => {
    if (!stream || ran.current) return; ran.current = true
    let i = 0
    const tick = () => {
      i += 1
      setVisibleWords(i)
      if (i < words.length) setTimeout(tick, 18 + Math.random() * 22)
    }
    setTimeout(tick, 40)
  }, []) // eslint-disable-line

  const shown = visibleWords >= words.length ? text : words.slice(0, visibleWords).join('')
  return <MarkdownText text={shown} />
}

const MarkdownText = ({ text }) => {
  const parts = text.split(/(\*\*.*?\*\*|\[.*?\]\(.*?\)|\n|- )/g)
  return (
    <Typography sx={{ fontFamily: font.sans, fontSize: '0.875rem', lineHeight: 1.55, color: T.text }}>
      {parts.map((part, i) => {
        if (part === '\n') return <br key={i} />
        if (part === '- ') return <span key={i} style={{ display: 'inline', color: T.textSec }}> · </span>
        if (part.startsWith('**') && part.endsWith('**')) return <strong key={i} style={{ fontWeight: 600 }}>{part.slice(2, -2)}</strong>
        const linkMatch = part.match(/^\[(.*?)\]\((.*?)\)$/)
        if (linkMatch) return <a key={i} href={linkMatch[2]} style={{ color: T.text, fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: '2px' }}>{linkMatch[1]}</a>
        return <span key={i}>{part}</span>
      })}
    </Typography>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   DISPLAY-ONLY WIDGETS (rendered inline with messages)
   ═══════════════════════════════════════════════════════════════════════════ */
const DisplayWidget = ({ type, props }) => {
  const map = { 'prereq-checker': PrereqCheckerWidget, 'workflow-preview': WorkflowPreviewWidget, 'activation-progress': ActivationProgressWidget, 'success-banner': SuccessBannerWidget, 'permission-preview': PermissionPreviewWidget, 'google-admin-steps': GoogleAdminStepsWidget }
  const Comp = map[type]
  return Comp ? <Comp {...props} /> : null
}

const Card = ({ children, sx = {} }) => (
  <Box sx={{ bgcolor: 'white', borderRadius: T.rSm, border: `1px solid ${T.border}`, overflow: 'hidden', ...sx }}>{children}</Box>
)

/* ── Prereq Checker ── */
const PrereqCheckerWidget = ({ checks, onComplete }) => {
  const [states, setStates] = useState(checks.map(() => 'pending'))
  const ran = useRef(false)
  useEffect(() => { if (ran.current) return; ran.current = true; checks.forEach((_, i) => { setTimeout(() => { setStates(p => { const n = [...p]; n[i] = 'checking'; return n }); setTimeout(() => { setStates(p => { const n = [...p]; n[i] = 'passed'; return n }); if (i === checks.length - 1) setTimeout(() => onComplete?.(), 400) }, 500) }, i * 500) }) }, []) // eslint-disable-line
  return (
    <Card>
      {checks.map((c, i) => (
        <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 0.875, borderBottom: i < checks.length - 1 ? `1px solid ${T.borderLight}` : 'none' }}>
          <Box sx={{ width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            {states[i] === 'pending' && <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: T.border }} />}
            {states[i] === 'checking' && <Box sx={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid', borderColor: T.border, borderTopColor: T.text, animation: 'spin 0.7s linear infinite', '@keyframes spin': { to: { transform: 'rotate(360deg)' } } }} />}
            {states[i] === 'passed' && <CheckCircle sx={{ fontSize: 16, color: T.text }} />}
          </Box>
          <Typography sx={{ fontFamily: font.sans, fontSize: '0.8125rem', fontWeight: states[i] === 'passed' ? 500 : 400, color: states[i] === 'pending' ? T.textTer : T.text, transition: 'color 0.15s' }}>{c.label}</Typography>
        </Box>
      ))}
    </Card>
  )
}


/* ── Workflow Preview ── */
const WorkflowPreviewWidget = ({ policy, conditions, threshold, requireReceipt }) => {
  const labels = { amount: `Purchase over $${threshold}`, category: 'Specific purchase category', vendor: 'Specific merchant', department: 'Specific team' }
  return (
    <Card>
      <Box sx={{ px: 1.5, py: 0.875, bgcolor: T.surfaceLight, borderBottom: `1px solid ${T.borderLight}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography sx={{ fontFamily: font.sans, fontSize: '0.7rem', fontWeight: 600, color: T.textSec, textTransform: 'uppercase', letterSpacing: '0.04em' }}>What will happen</Typography>
        <Typography sx={{ fontFamily: font.sans, fontSize: '0.7rem', color: T.textTer }}>{policy?.name}</Typography>
      </Box>
      <Box sx={{ px: 1.5, py: 1.25 }}>
        <Box sx={{ display: 'flex', gap: 1, mb: 0.75, alignItems: 'flex-start' }}>
          <Box sx={{ fontFamily: font.sans, fontSize: '0.7rem', fontWeight: 700, color: T.textSec, bgcolor: T.surfaceLight, border: `1px solid ${T.border}`, px: 0.75, py: '2px', borderRadius: '6px', flexShrink: 0 }}>WHEN</Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
            {conditions.map((c, i) => (
              <React.Fragment key={c}>
                {i > 0 && <Typography sx={{ fontFamily: font.sans, fontSize: '0.8rem', color: T.textTer, alignSelf: 'center' }}>+</Typography>}
                <Typography sx={{ fontFamily: font.sans, fontSize: '0.85rem', fontWeight: 500, color: T.text }}>{labels[c] || c}</Typography>
              </React.Fragment>
            ))}
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <Box sx={{ fontFamily: font.sans, fontSize: '0.7rem', fontWeight: 700, color: T.textSec, bgcolor: T.surfaceLight, border: `1px solid ${T.border}`, px: 0.75, py: '2px', borderRadius: '6px' }}>THEN</Box>
          {requireReceipt && <Typography sx={{ fontFamily: font.sans, fontSize: '0.85rem', fontWeight: 500, color: T.text }}>Employee is asked for a receipt</Typography>}
        </Box>
      </Box>
    </Card>
  )
}

/* ── Activation Progress ── */
const ActivationProgressWidget = ({ steps, onComplete }) => {
  const [states, setStates] = useState(steps.map(() => 'pending'))
  const ran = useRef(false)
  useEffect(() => { if (ran.current) return; ran.current = true; steps.forEach((_, i) => { setTimeout(() => { setStates(p => { const n = [...p]; n[i] = 'active'; return n }); setTimeout(() => { setStates(p => { const n = [...p]; n[i] = 'done'; return n }); if (i === steps.length - 1) setTimeout(() => onComplete?.(), 300) }, 600) }, i * 600) }) }, []) // eslint-disable-line
  return (
    <Card sx={{ p: 1.5 }}>
      {steps.map((step, i) => (
        <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.5 }}>
          <Box sx={{ width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            {states[i] === 'pending' && <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: T.border }} />}
            {states[i] === 'active' && <Box sx={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid', borderColor: T.border, borderTopColor: T.text, animation: 'spin 0.7s linear infinite' }} />}
            {states[i] === 'done' && <CheckCircle sx={{ fontSize: 16, color: T.text }} />}
          </Box>
          <Typography sx={{ fontFamily: font.sans, fontSize: '0.8125rem', fontWeight: states[i] !== 'pending' ? 500 : 400, color: states[i] === 'pending' ? T.textTer : T.text }}>{step}</Typography>
        </Box>
      ))}
    </Card>
  )
}

/* ── Success Banner ── */
const SuccessBannerWidget = ({ title, subtitle }) => (
  <Card sx={{ p: 1.5, display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
    <Box sx={{ width: 32, height: 32, borderRadius: '8px', bgcolor: T.text, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, mt: '1px' }}>
      <CheckCircle sx={{ fontSize: 18, color: 'white' }} />
    </Box>
    <Box>
      <Typography sx={{ fontFamily: font.sans, fontSize: '0.9rem', fontWeight: 600, color: T.text }}>{title}</Typography>
      <Typography sx={{ fontFamily: font.sans, fontSize: '0.8125rem', color: T.textSec, lineHeight: 1.45, mt: 0.25 }}>{subtitle}</Typography>
    </Box>
  </Card>
)

/* ── Permission Preview (Gmail) ── */
const PermissionPreviewWidget = () => {
  const items = [
    { allowed: true, label: 'Receipt-like emails (order confirmations, booking receipts)' },
    { allowed: true, label: 'Email subject lines for transaction matching' },
    { allowed: false, label: 'Personal or private emails' },
    { allowed: false, label: 'Send, delete, or modify any email' },
    { allowed: false, label: 'Non-receipt content or attachments' },
  ]
  return (
    <Card>
      <Box sx={{ px: 1.5, py: 0.875, bgcolor: T.surfaceLight, borderBottom: `1px solid ${T.borderLight}` }}>
        <Typography sx={{ fontFamily: font.sans, fontSize: '0.7rem', fontWeight: 600, color: T.textSec, textTransform: 'uppercase', letterSpacing: '0.04em' }}>What Ramp can access</Typography>
      </Box>
      {items.map((item, i) => (
        <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 0.75, borderBottom: i < items.length - 1 ? `1px solid ${T.borderLight}` : 'none' }}>
          <Box sx={{ width: 18, height: 18, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, bgcolor: item.allowed ? T.text : 'transparent', border: item.allowed ? 'none' : `1.5px solid ${T.border}` }}>
            {item.allowed
              ? <CheckCircle sx={{ fontSize: 14, color: 'white' }} />
              : <Close sx={{ fontSize: 10, color: T.textTer }} />
            }
          </Box>
          <Typography sx={{ fontFamily: font.sans, fontSize: '0.8125rem', fontWeight: 400, color: item.allowed ? T.text : T.textTer }}>{item.label}</Typography>
        </Box>
      ))}
    </Card>
  )
}

/* ── Google Admin Steps (Gmail) ── */
const GoogleAdminStepsWidget = ({ clientId, oauthScope }) => {
  const [copiedId, setCopiedId] = useState(null)
  const copy = (text, id) => {
    navigator.clipboard?.writeText(text).then(() => { setCopiedId(id); setTimeout(() => setCopiedId(null), 2000) })
  }
  const steps = [
    { num: 1, text: 'Open **admin.google.com** and sign in as a superadmin' },
    { num: 2, text: 'Go to **Security → API Controls → Domain-wide Delegation**' },
    { num: 3, text: 'Click **"Add new"** next to API clients' },
    { num: 4, text: 'Paste the Client ID below', copyable: clientId, copyId: 'client' },
    { num: 5, text: 'Paste the OAuth Scope below', copyable: oauthScope, copyId: 'scope' },
    { num: 6, text: 'Click **Authorize**' },
  ]
  return (
    <Card>
      <Box sx={{ px: 1.5, py: 0.875, bgcolor: T.surfaceLight, borderBottom: `1px solid ${T.borderLight}` }}>
        <Typography sx={{ fontFamily: font.sans, fontSize: '0.7rem', fontWeight: 600, color: T.textSec, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Google Admin Console steps</Typography>
      </Box>
      {steps.map((step, i) => (
        <Box key={i} sx={{ px: 1.5, py: 0.875, borderBottom: i < steps.length - 1 ? `1px solid ${T.borderLight}` : 'none' }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
            <Box sx={{ width: 20, height: 20, borderRadius: '50%', bgcolor: T.surfaceLight, border: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, mt: '1px' }}>
              <Typography sx={{ fontFamily: font.sans, fontSize: '0.65rem', fontWeight: 700, color: T.textSec }}>{step.num}</Typography>
            </Box>
            <Box sx={{ flex: 1 }}>
              <StepMarkdown text={step.text} />
              {step.copyable && (
                <Box onClick={() => copy(step.copyable, step.copyId)} sx={{
                  mt: 0.75, px: 1.25, py: 0.75, borderRadius: '8px',
                  bgcolor: T.surfaceLight, border: `1px solid ${T.border}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  cursor: 'pointer', '&:hover': { borderColor: T.textTer }, transition: 'border-color 0.15s',
                }}>
                  <Typography sx={{ fontFamily: 'ui-monospace, "SF Mono", Monaco, monospace', fontSize: '0.7rem', color: T.text, wordBreak: 'break-all', lineHeight: 1.4 }}>{step.copyable}</Typography>
                  <Typography sx={{ fontFamily: font.sans, fontSize: '0.65rem', fontWeight: 600, color: copiedId === step.copyId ? T.text : T.textTer, ml: 1, flexShrink: 0, transition: 'color 0.15s' }}>
                    {copiedId === step.copyId ? 'Copied' : 'Copy'}
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      ))}
    </Card>
  )
}

/* Helper for step text with bold markdown */
const StepMarkdown = ({ text }) => {
  const parts = text.split(/(\*\*.*?\*\*)/g)
  return (
    <Typography sx={{ fontFamily: font.sans, fontSize: '0.8125rem', lineHeight: 1.45, color: T.text }}>
      {parts.map((p, i) => p.startsWith('**') && p.endsWith('**') ? <strong key={i} style={{ fontWeight: 600 }}>{p.slice(2, -2)}</strong> : <span key={i}>{p}</span>)}
    </Typography>
  )
}


export default SetupAssistant
