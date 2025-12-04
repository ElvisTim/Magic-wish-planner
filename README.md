# Magic Wish Planner

A magical Christmas experience platform where children can chat with Santa Claus and the Three Wise Men, creating their wish lists while parents maintain full control.

## Features

- 🎅 Interactive chat with Santa and the Three Wise Men
- 📝 Automatic wishlist creation from conversations
- 👨‍👩‍👧‍👦 Family management panel
- 🎄 Magical Christmas-themed interface
- 🔒 Privacy-focused (no personal data collection from children)

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **UI Components**: shadcn-ui + Tailwind CSS
- **Backend**: Supabase (Database + Edge Functions)
- **Payments**: Stripe integration

## Getting Started

### Prerequisites

- Node.js 18+ and npm (or bun)
- Supabase account
- Stripe account (for payments)

### Installation

```sh
# Clone the repository
git clone <YOUR_GIT_URL>

# Navigate to the project directory
cd magic-wish-planner

# Install dependencies
npm install

# Start the development server
npm run dev
```

### Environment Variables

Create a `.env` file with the following variables:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/          # Page components
├── hooks/          # Custom React hooks
├── lib/            # Utility functions
└── integrations/   # External service integrations
```

## Deployment

The project can be deployed to any static hosting service that supports Vite applications (Vercel, Netlify, etc.).

## License

All rights reserved.
