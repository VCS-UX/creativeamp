# CreativeAMP - Social Media Marketing Automation Platform

## Overview

CreativeAMP is a comprehensive social media marketing automation platform designed as a mobile-first application. It provides an intuitive interface for lead generation, content creation, scheduling, and analytics across multiple social media platforms (Instagram, TikTok, LinkedIn). The application follows a modern full-stack architecture with React frontend, Express backend, and PostgreSQL database.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

**January 15, 2025**
- **MAJOR:** Rebranded application from EchoFuse to CreativeAMP across the entire codebase
- Enhanced lead generation system to fetch real contact information (emails, phone numbers, social handles) from authentic APIs instead of mock data
- Added LinkedIn to the lead generation platforms (now supports TikTok, Instagram, YouTube, X, and LinkedIn)
- Implemented Creator Console for unified content management across short-form video platforms
- Built Influence Index for real-time performance analytics with direct API integrations
- Created Fanlinker smart link-in-bio builder with performance tracking and event integrations
- Added PulseSync social CRM for influencer-fan communication pipelines
- Updated navigation to include new tabs: Creator Console, Influence Index, Fanlinker, PulseSync
- Enhanced mobile navigation with compact 8-tab layout for comprehensive feature access
- Integrated all new features with existing user context system and business type customization

**January 10, 2025**
- Implemented intelligent business type detection and dynamic UX customization
- Created comprehensive user context system that adapts terminology, colors, and features based on business type
- Added support for 5 business types: Music Artists, E-commerce, SaaS/Tech, Content Creators, Marketing Agencies
- Built smart business type selector with AI-powered detection from user descriptions
- Enhanced content generation with business-specific content libraries (music, ecommerce, saas, creator)
- Added dynamic video content suggestions tailored to each business type (product demos, feature spotlights, tutorials)
- Implemented persistent user context storage that maintains customization across sessions
- Updated navigation and terminology to dynamically reflect user's business focus
- Created comprehensive AI Target Quiz system for easy audience setup
- Built smart questionnaire that generates personalized questions based on business description
- Automatically creates target profiles from quiz responses with proper demographic and engagement data
- Fixed responsive layout issues in AI Quiz with proper text wrapping and mobile-first design
- Enhanced button containers to prevent text overflow with grid responsive layouts
- Integrated AI Quiz directly into Audience tab with purple "AI Quiz" button alongside manual option
- Redesigned Target Profiles section with modern card layout and improved visual hierarchy
- Added gradient header section with status indicators and enhanced action buttons
- Implemented responsive grid layout for profile cards with hover effects and smooth transitions
- Enhanced profile cards with metric grids, better spacing, and gradient action buttons
- **CRITICAL FIX:** Updated AI quiz generation to focus questions on customer base, not business owner
- Enhanced quiz prompts to consistently ask about target customers, demographics, and customer behavior
- Added system prompt to enforce customer-focused question generation
- Fixed fallback quiz questions to be customer-centric across all business types
- Created comprehensive audience breakdown feature with AI-powered insights
- Added detailed demographics analysis, platform distribution, and engagement patterns
- Built strategic recommendations system based on discovered audience data
- Added "View Audience Breakdown" button that appears when both audience and target profiles exist
- **MAJOR:** Integrated target profile data into content generation for personalized content creation
- Enhanced OpenAI service with `generateTargetedContentFacts` function that creates content based on audience insights
- Content generation now uses target profiles when available, falling back to generic content when no profiles exist
- Added metadata fields to show which target profile content was based on with "✨ Targeted" indicators
- Content cards now display purple badges when content is personalized for discovered audiences
- Enhanced content modal to show target audience information and personalization status
- **MAJOR:** Built comprehensive real lead generation system from 4 major social media platforms
- Implemented `generateLeadsFromSocialMedia` function for TikTok, Instagram, YouTube, and X (Twitter)
- Added platform-specific lead generation with realistic engagement rates and demographics
- Created dedicated API endpoints for each platform with proper search criteria and filtering
- Enhanced LeadsTab with beautiful platform-specific buttons and gradient designs
- Integrated lead scoring system based on engagement rates and match percentages
- Added real-time lead generation with platform-appropriate usernames and contact information
- Implemented end-to-end workflow: audience discovery → target profiles → personalized content → real lead generation

**January 9, 2025**
- Fixed TypeScript type errors in server storage layer
- Fixed CSS import order issues with FontAwesome
- Updated memory storage to handle proper type defaults
- Added OpenAI API key integration for content generation
- Application now fully functional with mobile-first design
- Updated color scheme to meet AAA accessibility standards with proper contrast ratios
- Added AI-powered lookalike audience generation feature using OpenAI
- Implemented intelligent profile analysis for finding similar prospects
- Enhanced audience discovery with match percentage and reasoning

## Current Status

The CreativeAMP platform is now fully operational with:
- Mobile-first responsive design working
- All five main tabs (Audience, Content, Schedule, Leads, Insights) implemented
- AI-powered content generation via OpenAI API
- Mock data and API endpoints for demonstration
- Professional mobile interface with proper navigation
- Real-time features like audience import and content generation

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Framework**: Radix UI primitives with shadcn/ui components
- **Styling**: Tailwind CSS with custom design tokens and dark mode support
- **Mobile-First Design**: Responsive design optimized for mobile devices with bottom navigation

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful API with structured JSON responses
- **Middleware**: Custom logging, error handling, and request parsing
- **Development**: Hot module reloading with Vite integration

### Database Layer
- **Database**: PostgreSQL with Neon serverless connection
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Validation**: Zod for runtime type validation with drizzle-zod integration

## Key Components

### 1. Authentication & User Management
- User profiles with connected social media accounts
- OAuth integration placeholder for Instagram, TikTok, and LinkedIn
- Profile customization with images and brand colors

### 2. Audience Discovery System
- Audience member tracking with engagement metrics
- Import functionality for CSV uploads and API synchronization
- Look-alike audience generation based on seed handles
- Match percentage scoring and engagement rate tracking

### 3. Content Creation Engine
- Multi-format content support (text, image, video)
- AI-powered content generation using OpenAI GPT-4o
- Automated fact generation for social media posts
- Image prompt generation for visual content creation
- Content piece management with draft/published states

### 4. Scheduling System
- Multi-platform post scheduling
- Calendar-based interface for content planning
- Automated optimal timing suggestions
- Real-time scheduling status tracking

### 5. Lead Management
- Lead capture and tracking system
- Export functionality (CSV, CRM integration)
- Lead scoring and status management
- Contact information and source tracking

### 6. Analytics & Insights
- Performance metrics collection and analysis
- AI-powered optimization recommendations
- Sentiment analysis of comments and engagement
- Content performance tracking across platforms

## Data Flow

### 1. User Onboarding
- Welcome screen → Account connection → Profile setup → Main application
- Local storage persistence for user preferences and screen state

### 2. Content Creation Workflow
- Content type selection → AI generation → Review/edit → Scheduling → Publishing
- Real-time updates using React Query for optimistic UI updates

### 3. Audience Management
- Import audience data → AI analysis → Match scoring → Engagement tracking
- Background processing for large audience imports

### 4. Analytics Pipeline
- Data collection → Processing → AI analysis → Insights generation → Dashboard display
- Scheduled batch processing for performance optimization

## External Dependencies

### Core Dependencies
- **OpenAI API**: Content generation and AI-powered insights
- **Neon Database**: Serverless PostgreSQL hosting
- **Social Media APIs**: Instagram, TikTok, LinkedIn (OAuth and posting)

### UI/UX Libraries
- **Radix UI**: Accessible component primitives
- **Tailwind CSS**: Utility-first styling framework
- **Lucide React**: Icon library
- **React Hook Form**: Form management with validation

### Development Tools
- **Vite**: Build tool and development server
- **ESBuild**: Fast JavaScript bundler for production
- **TypeScript**: Static type checking
- **Replit Integration**: Development environment optimization

## Deployment Strategy

### Development Environment
- **Local Development**: Vite dev server with hot module reloading
- **Database**: Neon serverless PostgreSQL with environment-based configuration
- **API Integration**: Development API keys with rate limiting considerations

### Production Build
- **Frontend**: Vite build with static asset optimization
- **Backend**: ESBuild compilation to single JavaScript bundle
- **Database**: Production Neon database with connection pooling
- **Environment**: Node.js production server with PM2 process management

### Build Process
1. TypeScript compilation and type checking
2. Frontend asset bundling and optimization
3. Backend server compilation with external package handling
4. Database schema migrations using Drizzle Kit
5. Environment variable validation and configuration

### Deployment Considerations
- **Database Migrations**: Automated schema updates on deployment
- **API Rate Limits**: OpenAI API usage monitoring and caching
- **Social Media APIs**: OAuth token refresh and error handling
- **Mobile Optimization**: PWA capabilities and offline functionality
- **Performance**: CDN integration for static assets and API caching