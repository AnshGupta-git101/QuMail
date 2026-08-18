# QuMail - Design System

---

## 1. Color Palette

### Primary Colors
```
Blue (Primary):
- 50:  #EFF6FF
- 100: #DBEAFE
- 200: #BFDBFE
- 300: #93C5FD
- 400: #60A5FA
- 500: #3B82F6  ← Main Brand Color
- 600: #2563EB  ← Primary Action
- 700: #1D4ED8
- 800: #1E40AF
- 900: #1E3A8A

Purple (Quantum Accent):
- 500: #8B5CF6
- 600: #7C3AED  ← Quantum Features
- 700: #6D28D9

Green (Success):
- 500: #10B981
- 600: #059669  ← Success States

Red (Error):
- 500: #EF4444
- 600: #DC2626  ← Error States
```

### Neutral Colors
```
Gray:
- 50:  #F9FAFB  ← Background
- 100: #F3F4F6
- 200: #E5E7EB  ← Borders
- 300: #D1D5DB
- 400: #9CA3AF
- 500: #6B7280  ← Secondary Text
- 600: #4B5563
- 700: #374151  ← Primary Text
- 800: #1F2937
- 900: #111827
```

### Tailwind Classes
```jsx
// Primary Button
className="bg-blue-600 hover:bg-blue-700 text-white"

// Secondary Button
className="bg-gray-200 hover:bg-gray-300 text-gray-800"

// Quantum Feature
className="bg-purple-600 hover:bg-purple-700 text-white"

// Success Message
className="bg-green-50 text-green-600"

// Error Message
className="bg-red-50 text-red-600"
```

---

## 2. Typography

### Font Family
```
Primary: Inter (Google Fonts)
Fallback: system-ui, -apple-system, sans-serif

Monospace: Fira Code, JetBrains Mono (for quantum keys)
```

### Font Sizes
```
xs:   12px (0.75rem)  - Captions, labels
sm:   14px (0.875rem) - Secondary text
base: 16px (1rem)     - Body text
lg:   18px (1.125rem) - Subheadings
xl:   20px (1.25rem)  - Section titles
2xl:  24px (1.5rem)   - Page titles
3xl:  30px (1.875rem) - Hero text
```

### Font Weights
```
Normal: 400
Medium: 500
Semibold: 600
Bold: 700
```

### Tailwind Classes
```jsx
// Page Title
className="text-2xl font-bold text-gray-800"

// Section Heading
className="text-xl font-semibold text-gray-800"

// Body Text
className="text-base text-gray-600"

// Label
className="text-sm font-medium text-gray-700"

// Quantum Key Display
className="font-mono text-xs text-gray-500"
```

---

## 3. Spacing & Layout

### Spacing Scale
```
1:  4px   (0.25rem)
2:  8px   (0.5rem)
3:  12px  (0.75rem)
4:  16px  (1rem)
5:  20px  (1.25rem)
6:  24px  (1.5rem)
8:  32px  (2rem)
10: 40px  (2.5rem)
12: 48px  (3rem)
16: 64px  (4rem)
```

### Layout Patterns
```jsx
// Page Container
className="min-h-screen bg-gray-50"

// Card
className="bg-white rounded-xl shadow-lg p-6"

// Flex Container
className="flex items-center gap-4"

// Grid
className="grid grid-cols-1 md:grid-cols-2 gap-6"

// Section
className="space-y-4"
```

---

## 4. Components

### Buttons
```jsx
// Primary Button
<button className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition">
  Send Email
</button>

// Secondary Button
<button className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg font-semibold hover:bg-gray-300 transition">
  Cancel
</button>

// Quantum Button
<button className="px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition">
  Generate Quantum Key
</button>

// Disabled Button
<button className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold opacity-50 cursor-not-allowed" disabled>
  Sending...
</button>
```

### Input Fields
```jsx
// Text Input
<input
  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
  placeholder="Email address"
/>

// Text Area
<textarea
  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent h-48"
  placeholder="Write your message..."
/>

// Select Dropdown
<select
  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
>
  <option>Level 1 - No Quantum</option>
  <option>Level 2 - Quantum AES</option>
  <option>Level 3 - One-Time Pad</option>
</select>
```

### Cards
```jsx
// Email Card
<div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition cursor-pointer">
  <div className="flex items-center justify-between">
    <h3 className="font-semibold text-gray-800">Email Subject</h3>
    <span className="text-xs text-gray-500">2 hours ago</span>
  </div>
  <p className="text-gray-600 text-sm mt-2">Email preview text...</p>
</div>

// Feature Card
<div className="bg-white rounded-xl shadow-lg p-6">
  <h2 className="text-xl font-bold text-gray-800 mb-4">Feature Title</h2>
  <p className="text-gray-600">Feature description...</p>
</div>
```

### Alerts
```jsx
// Success Alert
<div className="bg-green-50 text-green-600 p-4 rounded-lg">
  ✓ Email sent successfully!
</div>

// Error Alert
<div className="bg-red-50 text-red-600 p-4 rounded-lg">
  ✗ Failed to send email. Please try again.
</div>

// Info Alert
<div className="bg-blue-50 text-blue-600 p-4 rounded-lg">
  ℹ Quantum key generated successfully
</div>
```

---

## 5. Icons

### Icon Library
- **Lucide React** (primary)
- Size: `w-5 h-5` (standard), `w-6 h-6` (large)

### Common Icons
```jsx
import { Mail, Lock, Shield, Send, Inbox, User, Key, Zap } from 'lucide-react';

// Login Icon
<Lock className="w-5 h-5 text-gray-400" />

// Email Icon
<Mail className="w-5 h-5" />

// Security Icon
<Shield className="w-6 h-6 text-blue-600" />

// Quantum Icon
<Zap className="w-6 h-6 text-purple-600" />

// Key Icon
<Key className="w-5 h-5" />
```

---

## 6. Animations

### Transitions
```jsx
// Button Hover
className="transition hover:bg-blue-700"

// Modal Fade
className="transition-opacity duration-300"

// Loading Spinner
className="animate-spin"

// Slide In
className="transform transition-transform duration-300"
```

### Loading States
```jsx
// Spinner
<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>

// Skeleton Loader
<div className="animate-pulse bg-gray-200 rounded h-4 w-full"></div>
```

---

## 7. Responsive Design

### Breakpoints
```
sm:  640px   (mobile)
md:  768px   (tablet)
lg:  1024px  (desktop)
xl:  1280px  (large desktop)
```

### Responsive Classes
```jsx
// Mobile-first
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"

// Responsive Padding
className="p-4 md:p-6 lg:p-8"

// Hide on Mobile
className="hidden md:block"
```

---

## 8. Design Principles

### Core Principles
1. **Clarity**: Every element has a clear purpose
2. **Consistency**: Same patterns throughout the app
3. **Efficiency**: Minimize clicks to complete tasks
4. **Trust**: Professional, secure appearance
5. **Accessibility**: High contrast, readable fonts

### Quantum Theme
- Use purple accent for quantum features
- Display quantum keys in monospace font
- Add subtle animations for key generation
- Use shield/lock icons for security

---

**Document Version**: 1.0  
**Last Updated**: 2026-08-15  
**Applied To**: All frontend components
