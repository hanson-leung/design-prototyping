export const recommendations = [
  // AM Selected Recommendations
  {
    id: 'am-1',
    type: 'am-selected',
    context: 'You mentioned expanding to European markets',
    title: 'Enable multi-currency support',
    description: 'Accept payments in EUR, GBP, and other currencies with automated conversion and localized pricing.',
    icon: 'Globe',
    iconColor: '#3b82f6',
    impact: 'High',
    estimatedTime: '5 min',
    setupSteps: [
      {
        title: 'Select Currencies',
        description: 'Choose which currencies you want to support',
        type: 'multichoice',
        options: ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD']
      },
      {
        title: 'Set Conversion Method',
        description: 'How would you like to handle currency conversion?',
        type: 'radio',
        options: [
          { value: 'auto', label: 'Automatic (real-time rates)', description: 'Update prices automatically based on current exchange rates' },
          { value: 'manual', label: 'Manual rates', description: 'Set your own conversion rates' }
        ]
      },
      {
        title: 'Display Format',
        description: 'Choose how currencies are displayed',
        type: 'radio',
        options: [
          { value: 'symbol', label: 'Symbol ($100)', description: 'Show currency symbols' },
          { value: 'code', label: 'Code (100 USD)', description: 'Show currency codes' }
        ]
      }
    ]
  },
  {
    id: 'am-2',
    type: 'am-selected',
    context: 'You\'re creating invoices manually',
    title: 'Set up automated invoicing',
    description: 'Save hours each week with automatic invoice generation, custom branding, and scheduled delivery.',
    icon: 'FileText',
    iconColor: '#8b5cf6',
    impact: 'Medium',
    estimatedTime: '8 min',
    setupSteps: [
      {
        title: 'Invoice Schedule',
        description: 'When should invoices be generated?',
        type: 'radio',
        options: [
          { value: 'immediate', label: 'Immediately after order', description: 'Send invoice right away' },
          { value: 'daily', label: 'Daily batch', description: 'Once per day at specified time' },
          { value: 'weekly', label: 'Weekly batch', description: 'Once per week' }
        ]
      },
      {
        title: 'Customize Template',
        description: 'Add your branding',
        type: 'form',
        fields: [
          { name: 'logo', label: 'Company Logo URL', type: 'text' },
          { name: 'color', label: 'Brand Color', type: 'color' },
          { name: 'notes', label: 'Default Notes', type: 'textarea' }
        ]
      }
    ]
  },
  // Auto-Generated Recommendations
  {
    id: 'auto-1',
    type: 'auto-generated',
    context: 'You had 23 failed payments last month ($4,320)',
    title: 'Enable automatic payment retries',
    description: 'Recover up to 15% more revenue with smart retry logic that adapts to different failure types.',
    icon: 'RefreshCw',
    iconColor: '#10b981',
    impact: 'High',
    estimatedTime: '3 min',
    setupSteps: [
      {
        title: 'Retry Strategy',
        description: 'Choose your retry approach',
        type: 'radio',
        options: [
          { value: 'smart', label: 'Smart Retry (Recommended)', description: 'AI-optimized timing based on failure type' },
          { value: 'fixed', label: 'Fixed Schedule', description: 'Retry at specific intervals' }
        ]
      },
      {
        title: 'Maximum Attempts',
        description: 'How many times should we retry?',
        type: 'slider',
        min: 1,
        max: 5,
        default: 3
      },
      {
        title: 'Customer Notifications',
        description: 'Keep customers informed',
        type: 'multichoice',
        options: ['Email on first failure', 'Email after all retries fail', 'SMS for high-value transactions']
      }
    ]
  },
  {
    id: 'auto-2',
    type: 'auto-generated',
    context: 'Your transaction volume increased 45% last quarter',
    title: 'Activate advanced fraud detection',
    description: 'Protect your growing business with AI-powered fraud detection that learns from your transaction patterns.',
    icon: 'Shield',
    iconColor: '#ef4444',
    impact: 'High',
    estimatedTime: '4 min',
    setupSteps: [
      {
        title: 'Protection Level',
        description: 'Balance security and user experience',
        type: 'radio',
        options: [
          { value: 'standard', label: 'Standard', description: 'Block obvious fraud, minimal false positives' },
          { value: 'enhanced', label: 'Enhanced (Recommended)', description: 'Advanced detection with review queue' },
          { value: 'maximum', label: 'Maximum', description: 'Strictest protection, may require more reviews' }
        ]
      },
      {
        title: 'Rules Configuration',
        description: 'Customize fraud rules',
        type: 'multichoice',
        options: ['Block high-risk countries', 'Limit transaction velocity', 'Verify new customer purchases', 'Flag mismatched billing addresses']
      }
    ]
  },
  {
    id: 'auto-3',
    type: 'auto-generated',
    context: 'Your checkout abandonment rate is 28%',
    title: 'Enable express checkout options',
    description: 'Reduce abandonment by up to 40% with one-click payment methods and guest checkout.',
    icon: 'Zap',
    iconColor: '#f59e0b',
    impact: 'Medium',
    estimatedTime: '6 min',
    setupSteps: [
      {
        title: 'Express Checkout Options',
        description: 'Enable quick payment methods',
        type: 'multichoice',
        options: ['Apple Pay', 'Google Pay', 'Shop Pay', 'PayPal Express']
      },
      {
        title: 'Guest Checkout',
        description: 'Allow purchases without account creation',
        type: 'radio',
        options: [
          { value: 'required', label: 'Require account', description: 'Users must create account' },
          { value: 'optional', label: 'Optional account', description: 'Suggest account creation after purchase' },
          { value: 'guest', label: 'Guest-first', description: 'Prioritize guest checkout' }
        ]
      }
    ]
  },
  // What's New / Feature Releases
  {
    id: 'new-1',
    type: 'whats-new',
    context: 'New feature released',
    title: 'Analytics Dashboard 2.0',
    description: 'Get real-time insights with custom reports, revenue forecasting, and advanced filtering capabilities.',
    icon: 'BarChart3',
    iconColor: '#6366f1',
    impact: 'Medium',
    estimatedTime: '2 min',
    releaseDate: '2024-02-01',
    setupSteps: [
      {
        title: 'Choose Default View',
        description: 'What metrics matter most to you?',
        type: 'radio',
        options: [
          { value: 'revenue', label: 'Revenue Focus', description: 'Sales, revenue, and financial metrics' },
          { value: 'customers', label: 'Customer Focus', description: 'User behavior and retention' },
          { value: 'operations', label: 'Operations Focus', description: 'Fulfillment and operational efficiency' }
        ]
      },
      {
        title: 'Enable Features',
        description: 'Select which new features to activate',
        type: 'multichoice',
        options: ['Real-time updates', 'Revenue forecasting', 'Custom report builder', 'Email reports']
      }
    ]
  },
  {
    id: 'new-2',
    type: 'whats-new',
    context: 'New feature released',
    title: 'Customer Segments',
    description: 'Target specific customer groups with personalized marketing campaigns and exclusive promotions.',
    icon: 'Target',
    iconColor: '#ec4899',
    impact: 'Medium',
    estimatedTime: '5 min',
    releaseDate: '2024-01-28',
    setupSteps: [
      {
        title: 'Create First Segment',
        description: 'Start with a pre-built segment or create custom',
        type: 'radio',
        options: [
          { value: 'vip', label: 'VIP Customers', description: 'Top 10% of customers by lifetime value' },
          { value: 'atrisk', label: 'At-Risk', description: 'Previously active customers who haven\'t purchased recently' },
          { value: 'new', label: 'New Customers', description: 'Customers who made their first purchase in last 30 days' },
          { value: 'custom', label: 'Custom Segment', description: 'Build your own criteria' }
        ]
      },
      {
        title: 'Segment Actions',
        description: 'What do you want to do with segments?',
        type: 'multichoice',
        options: ['Email campaigns', 'Special discounts', 'Personalized recommendations', 'Export to marketing tools']
      }
    ]
  },
  {
    id: 'new-3',
    type: 'whats-new',
    context: 'New feature released',
    title: 'API Webhooks',
    description: 'Stay synced with real-time notifications for orders, payments, refunds, and more sent directly to your systems.',
    icon: 'Webhook',
    iconColor: '#14b8a6',
    impact: 'Low',
    estimatedTime: '7 min',
    releaseDate: '2024-01-25',
    setupSteps: [
      {
        title: 'Webhook URL',
        description: 'Where should we send notifications?',
        type: 'form',
        fields: [
          { name: 'url', label: 'Webhook URL', type: 'text', placeholder: 'https://your-domain.com/webhook' },
          { name: 'secret', label: 'Secret Key (optional)', type: 'text', placeholder: 'For request verification' }
        ]
      },
      {
        title: 'Select Events',
        description: 'Which events should trigger webhooks?',
        type: 'multichoice',
        options: ['New order', 'Payment received', 'Refund processed', 'Shipping update', 'Customer created']
      },
      {
        title: 'Test Webhook',
        description: 'Send a test event to verify setup',
        type: 'action',
        action: 'test'
      }
    ]
  }
];

export const getRecommendationsByType = (type) => {
  return recommendations.filter(rec => rec.type === type);
};

export const getRecommendationById = (id) => {
  return recommendations.find(rec => rec.id === id);
};
