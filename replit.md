# Communications Hub - Multi-Channel Messaging Platform

## Overview

This is a comprehensive multi-channel communications platform built for managing and automating messages across email, WhatsApp Business, SMS (Dialog API), Facebook, and Instagram. The application provides a unified dashboard for contact management, campaign automation, message templating, and analytics across all supported communication channels.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern React features
- **Routing**: Wouter for lightweight client-side routing instead of React Router
- **UI Framework**: Radix UI primitives with shadcn/ui styling system for consistent, accessible components
- **Styling**: Tailwind CSS with CSS custom properties for theming and design tokens
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Build Tool**: Vite with custom configuration optimized for development experience

### Backend Architecture
- **Framework**: Express.js with TypeScript for RESTful API development
- **Database ORM**: Drizzle ORM configured for PostgreSQL with type-safe queries
- **Authentication**: Replit Auth integration with session management
- **File Structure**: Monorepo architecture with shared TypeScript schemas between client and server
- **Development**: Hot module replacement with Vite middleware integration for seamless development

### Database Schema Design
- **Users**: Core user authentication and profile management
- **Contacts**: Multi-channel contact information (email, phone, WhatsApp ID, social media IDs)
- **Contact Lists**: Organized grouping of contacts for targeted messaging
- **Messages**: Cross-channel message tracking with delivery status monitoring
- **Message Templates**: Reusable message templates specific to each communication channel
- **Automation Rules**: Trigger-based automated response system
- **Campaigns**: Campaign management with scheduling and progress tracking
- **API Keys**: Secure storage for external service authentication credentials

### Communication Channels Integration
- **Email**: SMTP-based email delivery with support for multiple providers
- **WhatsApp Business**: Meta Business API integration requiring Tech Provider onboarding
- **SMS**: Dialog eSMS API integration for authentic Sri Lankan SMS gateway
- **Facebook/Instagram**: Meta Business API for social media messaging (requires Tech Provider verification)
- **Auto-replies**: Keyword-based automation system across all channels

### File Upload System
- **Storage**: Google Cloud Storage integration with object access control
- **Upload Interface**: Uppy file upload components with dashboard modal interface
- **Security**: Object-level ACL policies for fine-grained access control

## External Dependencies

### Third-Party APIs
- **Meta Business API**: WhatsApp Business, Facebook, and Instagram messaging
- **Dialog eSMS API**: SMS delivery service for Sri Lankan market
- **Google Cloud Storage**: File storage and management service
- **Neon Database**: PostgreSQL serverless database hosting

### Frontend Libraries
- **Radix UI**: Primitive UI components for accessibility and consistency
- **TanStack Query**: Server state management and data synchronization
- **React Hook Form**: Form state management and validation
- **Zod**: Runtime type validation and schema definition
- **Tailwind CSS**: Utility-first CSS framework
- **Uppy**: File upload handling with multiple providers

### Backend Services
- **Replit Auth**: Authentication and user management
- **Express Session**: Session management with PostgreSQL store
- **Drizzle ORM**: Type-safe database operations
- **Google Cloud Storage SDK**: Cloud file storage integration