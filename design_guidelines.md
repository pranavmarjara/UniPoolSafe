# Student Carpooling Platform Design Guidelines

## Design Approach: System-Based with Trust & Safety Focus

**Selected System**: Material Design with custom safety-focused adaptations
**Justification**: Function-differentiated platform requiring reliability, clear hierarchy for safety information, and consistent university branding system.

## Core Design Principles
- **Trust-First Design**: Every element reinforces safety and verification
- **University Identity**: Seamless branding integration throughout the platform
- **Efficiency Over Aesthetics**: Clear, scannable information architecture
- **Accessibility**: High contrast, readable typography for all users

## Color Palette

### Primary Colors (Default)
- **Primary**: 220 84% 25% (Deep university blue)
- **Primary Light**: 220 45% 88% (Light blue for backgrounds)
- **Surface**: 0 0% 98% (Light mode background)
- **Surface Dark**: 220 8% 12% (Dark mode background)

### Secondary Colors
- **Success**: 142 71% 45% (Ride confirmed, safety verified)
- **Warning**: 38 92% 50% (Pending verification, ride alerts)
- **Error**: 0 84% 60% (Safety concerns, failed verification)

### Customizable Theme System
- RGB color picker for primary brand color in settings
- Automatic generation of light/dark variants using HSL manipulation
- University name variable replaces "CarPool" throughout interface

## Typography
- **Primary Font**: Inter (Google Fonts) - Clean, professional readability
- **Heading Scale**: text-2xl (28px), text-xl (20px), text-lg (18px)
- **Body Text**: text-base (16px) for readability
- **Caption/Meta**: text-sm (14px) for timestamps, verification badges

## Layout System
**Spacing Primitives**: Tailwind units of 2, 4, 6, and 8
- **Micro spacing**: p-2, m-2 (8px)
- **Component spacing**: p-4, m-4 (16px) 
- **Section spacing**: p-6, m-6 (24px)
- **Page spacing**: p-8, m-8 (32px)

## Component Library

### Navigation
- **Top Navigation**: University logo + name, user avatar with verification badge
- **Bottom Navigation**: Dashboard, Find Rides, My Rides, Messages, Settings
- **Tab Navigation**: Active state matches primary brand color

### Dashboard Cards
- **Ride Cards**: Clean white/dark cards with subtle shadows
- **Safety Indicators**: Green shields for verified users, amber for pending
- **Cost Savings**: Prominent savings display vs. bus/taxi alternatives

### Forms & Inputs
- **University Email Input**: Built-in domain validation UI
- **Ride Creation Form**: Step-by-step wizard with clear progress indicator
- **Theme Settings**: Live preview of color changes

### Safety Features
- **Verification Badges**: University shield icons next to usernames
- **Trust Indicators**: Star ratings, ride completion count
- **Emergency Button**: Always-visible red emergency contact button

### Data Display
- **Ride Listings**: Card-based layout with key details (time, cost, seats, driver verification)
- **User Profiles**: Photo, verification status, university, rating, bio
- **Ride History**: Timeline view with cost savings totals

## Animations
Minimal, functional animations only:
- **Loading states**: Simple skeleton screens
- **Success confirmations**: Subtle checkmark animations
- **Transitions**: 200ms ease-out between screens

## Images
### Hero Section
- **Location**: Dashboard header area (not full-screen hero)
- **Content**: University campus or students commuting illustration
- **Treatment**: Subtle overlay with primary brand color (20% opacity)
- **Buttons**: Use outline buttons with blurred backgrounds on images

### Supporting Images
- **Safety illustrations**: Simple icons for verification process
- **Empty states**: Friendly illustrations for "no rides found"
- **University logos**: Dynamic loading based on settings input

This system prioritizes functional clarity while allowing meaningful customization per university, ensuring trust and usability across all student communities.