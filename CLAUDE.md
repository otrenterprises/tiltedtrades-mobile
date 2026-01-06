# TiltedTrades Mobile - Project Context

## Quick Reference

- **Source Project**: `D:\source\repos\tiltedtrades.com` (read-only reference)
- **Framework**: React Native with Expo (managed workflow)
- **Backend**: Same as web - API Gateway `meg38vpdz4`, Cognito, DynamoDB

---

## Project Overview

Mobile app conversion of TiltedTrades futures trading journal. This project:

1. Uses React Native (Expo) to build native iOS/Android apps
2. Shares the same backend as the web app (no backend changes)
3. References the web codebase for patterns but rewrites for mobile

---

## Tech Stack

| Layer          | Technology                        |
| -------------- | --------------------------------- |
| **Framework**  | React Native 0.74.2 + Expo 51     |
| **Navigation** | React Navigation v6               |
| **Styling**    | NativeWind (Tailwind CSS for RN)  |
| **State**      | TanStack Query + React Context    |
| **Auth**       | AWS Amplify v6 (React Native SDK) |
| **Charts**     | Victory Native                    |
| **Icons**      | lucide-react-native               |

---

## Theme Colors

| Name             | Value     | Usage             |
| ---------------- | --------- | ----------------- |
| `primary`        | `#0F172A` | Background        |
| `secondary`      | `#1E293B` | Cards             |
| `tertiary`       | `#334155` | Elevated surfaces |
| `accent`         | `#3B82F6` | Primary actions   |
| `profit`         | `#10B981` | Positive P&L      |
| `loss`           | `#EF4444` | Negative P&L      |
| `text-primary`   | `#F8FAFC` | Main text         |
| `text-secondary` | `#CBD5E1` | Secondary text    |

---

## Project Structure

```
tiltedtrades-mobile/
├── App.tsx                 # Entry point with provider hierarchy
├── src/
│   ├── components/
│   │   ├── ui/            # Button, Card, Input, Modal, Badge
│   │   ├── common/        # MetricCard, EmptyState, LoadingSpinner
│   │   ├── charts/        # Victory Native chart components
│   │   └── [feature]/     # Feature-specific components
│   ├── screens/           # Screen components by feature
│   ├── navigation/        # React Navigation configuration
│   ├── contexts/          # React Context providers
│   ├── hooks/             # Custom hooks (ported from web)
│   ├── services/
│   │   ├── api/          # API client and services
│   │   └── auth/         # Amplify auth integration
│   ├── config/           # Environment and Amplify config
│   ├── types/            # TypeScript type definitions
│   └── utils/            # Pure utility functions
├── assets/               # App icons, splash screen
└── CONVERSION_PLAN.md    # Implementation roadmap
```

---

## Development Commands

```bash
# Start Expo development server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Type check
npx tsc --noEmit

# Lint
npm run lint
```

---

## Agent Delegation Configuration

### Allowed Bash Commands

The following commands are pre-approved for agent sessions working on this project:

```
gemini -p *
gemini --sandbox *
gemini -o json *
gemini --sandbox -o json *
```

### Agent Instructions

When delegating work to PM agents with Gemini workers:

1. **Reference the web codebase** at `D:\source\repos\tiltedtrades.com\src` for patterns
2. **Use Gemini CLI** for code generation: `gemini -p "your prompt here"`
3. **Write directly** to `D:\source\repos\tiltedtrades-mobile\src\**\*`
4. **Validate imports** ensure cross-file references are correct

### Gemini CLI Usage Pattern

**SECURITY:** Gemini can ONLY access the mobile project directory. Source project content must be passed via prompt.

```bash
# Secure invocation - mobile project only
cd "D:\source\repos\tiltedtrades-mobile" && gemini -y -p "YOUR_PROMPT_HERE"
```

**Access Matrix:**
| Directory | Read | Write |
|-----------|------|-------|
| `tiltedtrades-mobile/` | ✅ | ✅ |
| `tiltedtrades.com/` | ❌ | ❌ |
| AWS/Other | ❌ | ❌ |

**Pattern for PM Agents - Reference Source Code:**

1. PM Agent reads source file with Claude's Read tool
2. PM Agent passes content to Gemini via prompt
3. Gemini generates mobile version in mobile project only

```bash
# Example - PM agent workflow
# Step 1: Claude reads source (PM agent does this)
# source_content = Read("D:\source\repos\tiltedtrades.com\src\components\ui\Button.tsx")

# Step 2: Pass to Gemini with content embedded in prompt
cd "D:\source\repos\tiltedtrades-mobile" && gemini -y -p "
Reference this web Button component:
\`\`\`tsx
[PASTE SOURCE CONTENT HERE]
\`\`\`

Create a React Native version at src/components/ui/Button.tsx
using NativeWind with theme colors: primary #0F172A, accent #3B82F6.
"
```

This ensures Gemini cannot read or write to the source project or any external systems.

---

## Conversion Status

See `CONVERSION_PLAN.md` for detailed implementation status.

| Phase   | Status      | Description                  |
| ------- | ----------- | ---------------------------- |
| Phase 1 | ✅ Complete | Foundation & Auth (36 files) |
| Phase 2 | ✅ Complete | Dashboard & Trade List       |
| Phase 3 | ✅ Complete | Calendar & Positions         |
| Phase 4 | ✅ Complete | Journal & Settings           |
| Phase 5 | ✅ Complete | Balance, Analytics & Upload  |
| Phase 6 | 🔲 Pending  | Polish, Testing & App Store  |

---

## Key Implementation Notes

### Navigation Pattern

```typescript
// RootNavigator switches between auth and main based on auth state
isAuthenticated ? <MainNavigator /> : <AuthNavigator />
```

### Auth State Management

- Uses `useReducer` for complex state transitions
- Listens to `AppState` changes for session refresh
- Stores tokens via `expo-secure-store`

### API Client

- Uses `axios` with interceptors for auth headers
- Same endpoints as web: `https://meg38vpdz4.execute-api.us-east-1.amazonaws.com/v1`

### Styling

- NativeWind compiles Tailwind classes to native styles
- Theme colors defined in `tailwind.config.js`
- Use `className` prop (converted by babel plugin)
