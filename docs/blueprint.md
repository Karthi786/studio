# **App Name**: CleanMadurai

## Core Features:

- Secure User Authentication: User registration with name, email, password, login, and logout. Includes role assignment (USER, DEPARTMENT_ADMIN) and secure, role-based route protection.
- Civic Issue Reporting: Form to submit new civic issues including title, description, category, and an image upload. Sets initial status to PENDING, with all inputs validated.
- Image and Geolocation Capture: Upload issue-related images to Supabase Storage, and automatically detect and record geolocation using the browser API, with a Leaflet map preview for user confirmation.
- User Issue Dashboard: Display a personalized list of all issues reported by the user, each showing image, title, category, creation date, and current status with clear visual indicators.
- Admin Issue Management: Dedicated administration interface for department admins to view a summary of all reported issues, including a detailed table, full images, and map locations for each issue.
- Issue Status Update Mechanism: Admin tool allowing department administrators to update an issue's status to IN_PROGRESS or RESOLVED via a dropdown, automatically updating the 'updated_at' timestamp in the database.

## Style Guidelines:

- Primary color: Dark Green (#2E7D32), reflecting the 'nature green' theme and the app's focus on a clean environment.
- Background color: Light Green (#E8F5E9), a highly desaturated variant of the primary hue, providing a calm and clean base for the application.
- Accent color: A vibrant Yellow-Green (#DEFA8F), chosen to provide subtle contrast for interactive elements and highlights without overpowering the serene natural palette.
- Additional colors for status indicators: Amber (#FFC107) for PENDING, Blue (#2196F3) for IN_PROGRESS, and a distinct Green (#4CAF50) for RESOLVED status badges.
- Headline and body text font: 'Inter' (sans-serif), selected for its modern, clean, and highly readable qualities, perfectly suiting a professional civic reporting platform.
- Utilize clean, modern outline-style icons to represent categories and actions throughout the interface, enhancing clarity and maintaining a consistent visual aesthetic.
- Adoption of a mobile-first design approach with stacked layouts optimized for mobile devices, transitioning to a distinct sidebar layout for desktop screens, ensuring full responsiveness.
- UI elements such as issue cards will feature clean white backgrounds, soft shadows for depth, and a uniform border-radius of 16px, contributing to a polished and approachable look.
- Subtle, quick animations and transitions will be implemented for state changes, form submissions, and navigation, providing a smooth and engaging user experience.