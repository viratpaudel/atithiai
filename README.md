# Atithi AI (अतिथि AI)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18-61DAFB.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38B2AC.svg)](https://tailwindcss.com/)
[![CI](https://github.com/viratpaudel/atithiai/actions/workflows/ci.yml/badge.svg)](https://github.com/viratpaudel/atithiai/actions/workflows/ci.yml)

**An intelligent hospitality companion that adapts guest experiences to preferences, weather, dietary needs, and hotel operation.**

Atithi AI is a React-based hospitality platform for boutique hotels and luxury properties. It combines a guest-facing concierge experience with a hotel operations dashboard, intelligent itinerary planning, pricing, dietary safety checks, feedback analysis, and staff intervention workflows.

**Live demo:** [atithiai-jet.vercel.app](https://atithiai-jet.vercel.app)

## Highlights

- Personalized guest concierge with a chat interface
- Weather-aware itinerary and activity recommendations
- Schedule validation with overlap detection
- Dietary and allergen safety guidance for vegetarian, vegan, and Jain guests
- Multi-currency pricing with hospitality GST and service fee calculations
- Guest feedback sentiment and hospitality service tag analysis
- Live hotel operations dashboard with task and intervention metrics
- Service reservation and housekeeping dispatch workflows

## Application Views

| View | Purpose |
|:---|:---|
| Guest Companion | Browse personalized experiences and interact with the concierge |
| My Itinerary | Review upcoming activities and manage the guest schedule |
| Hotel Dashboard | Monitor guest feedback, occupancy, operations, and interventions |
| Room Services | Discover and request hotel services |

## Architecture

```mermaid
flowchart LR
    Guest[Guest Companion] --> Profile[Context & Preferences]
    Chat[Concierge Chat] --> Profile

    Profile --> Itinerary[Weather-Aware Itinerary]
    Profile --> Diet[Dietary Safety]
    Profile --> Feedback[Feedback Analysis]

    Itinerary --> Hotel[Operations Dashboard]
    Diet --> Services[Hotel Services]
    Pricing[Pricing Engine] --> Services

    Services --> Dispatch[Task & Staff Dispatch]
    Feedback --> Hotel
    Dispatch --> Hotel
```

## Core Modules

| Module | Responsibility | Source |
|:---|:---|:---|
| Concierge Engine | Weather-aware, preference-ranked recommendations | [`src/utils/conciergeEngine.js`](src/utils/conciergeEngine.js) |
| Schedule Validator | Duration parsing, chronological sorting, slot finding, and conflict detection | [`src/utils/scheduleValidator.js`](src/utils/scheduleValidator.js) |
| Dietary Safety | Allergen scanning, diet compliance, and safe-dish filtering | [`src/utils/dietarySafety.js`](src/utils/dietarySafety.js) |
| Pricing Engine | Currency conversion, discounts, bill splitting, GST, and service fees | [`src/utils/pricingEngine.js`](src/utils/pricingEngine.js) |
| Feedback Analyzer | Sentiment scoring, tag categorization, and batch summaries | [`src/utils/feedbackAnalyzer.js`](src/utils/feedbackAnalyzer.js) |
| Hospitality Data | Experiences, guest preferences, and operational data | [`src/data/hospitalityData.js`](src/data/hospitalityData.js) |

## Tech Stack

- **Frontend:** React 18
- **Build tool:** Vite 5
- **Styling:** Tailwind CSS 3
- **Animation:** Framer Motion
- **Icons:** Lucide React
- **Testing:** Node.js native test runner
- **CI:** GitHub Actions

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm

### Installation

```bash
git clone https://github.com/viratpaudel/atithiai.git
cd atithiai
npm install
```

### Configure the environment

```bash
cp .env.example .env
```

Update `.env` with provider and service credentials as needed:

```dotenv
VITE_APP_NAME="Atithi AI"
VITE_HOTEL_NAME="The Aranya House"
OPENAI_API_KEY=your_openai_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
DATABASE_URL=postgresql://user:password@localhost:5432/atithiai_db
OPENWEATHER_API_KEY=your_openweather_api_key_here
```

> Never commit API keys or database credentials. Keep local secrets in `.env`, which is excluded by `.gitignore`.

### Run locally

```bash
npm run dev
```

Open the URL shown by Vite, typically `http://localhost:5173`.

## Available Commands

| Command | Description |
|:---|:---|
| `npm run dev` | Start the local Vite development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run the Node.js test suite |

## Testing

The test suite covers concierge recommendations, pricing and tax calculations, dietary safety, feedback analysis, and itinerary scheduling:

```bash
npm test
npm run build
```

## Project Structure

```text
atithiai/
├── src/
│   ├── App.jsx              # Main application and hotel views
│   ├── main.jsx             # React entry point
│   ├── index.css            # Global styles
│   ├── data/
│   │   └── hospitalityData.js
│   └── utils/
│       ├── conciergeEngine.js
│       ├── dietarySafety.js
│       ├── feedbackAnalyzer.js
│       ├── pricingEngine.js
│       ├── scheduleValidator.js
│       └── textMatching.js
├── tests/
├── .env.example
├── package.json
└── vite.config.js
```

## Deployment

Atithi AI is suitable for static hosting through platforms such as Vercel or Netlify. Build the project with:

```bash
npm run build
```

Deploy the generated `dist/` directory and configure any required environment variables in the hosting platform.

## Roadmap

- [x] Guest companion web experience and concierge chat
- [x] Weather-aware experience and itinerary adaptation
- [x] Hotel operations dashboard
- [x] Pricing, GST, and multi-currency utilities
- [x] Dietary and allergen verification
- [x] Feedback sentiment analysis
- [x] Automated testing and CI
- [ ] Deep Property Management System (PMS) integrations
- [ ] Multilingual voice concierge
- [ ] Live AI provider and weather integrations

## Contributing

Contributions are welcome. Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) before submitting a pull request, and report bugs or request features through the [issue tracker](https://github.com/viratpaudel/atithiai/issues).

## License

Distributed under the [MIT License](LICENSE).

<p align="center">Built with care for the future of luxury hospitality.</p>
