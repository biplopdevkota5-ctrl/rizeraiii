# **App Name**: Novaris AI

## Core Features:

- AI Conversation Interface: Engage with various AI models (Claude, OpenAI, Groq) via a clean chat UI, featuring streaming responses, markdown rendering for code blocks and lists, a copy button for responses, and options to regenerate or stop generation.
- Multi-Model AI Mode Selection: Users can select different AI modes (Novaris Normal, Deluxe, Premium), with the application intelligently routing user prompts to the appropriate underlying AI tool (Claude, OpenAI, or Groq API) based on selection and subscription status.
- User Authentication & Profiles: Secure user registration and login system with options for Google OAuth and email/password. Includes user profile management for personalized settings and subscription status.
- Persistent Chat History: For logged-in users, conversations are saved to the database, allowing users to view, manage, and delete previous chat histories across sessions. Non-logged-in users have temporary session chats only.
- Subscription & Payment Management: Integrate PayPal payment buttons for Deluxe ($5/month) and Premium ($8/month) subscriptions. The system will automatically upgrade user accounts and store subscription types in the database upon successful payment.
- AI Usage Tracking & Limits: Implement database-backed tracking for AI usage, enforcing limits such as 3 prompts per day for non-subscribed Deluxe users and requiring active subscriptions for Premium mode access.
- Application Settings: A dedicated settings page for users to easily select their preferred AI mode, switch between dark and light themes, delete their chat history, manage subscriptions, and log out.

## Style Guidelines:

- Primary color: A sophisticated, vibrant electric blue (#4D8BEE) chosen to convey intelligence and modern technology, providing excellent contrast in a dark UI.
- Background color: A very dark, almost black charcoal with a subtle blue tint (#111214), aligning with the sleek aesthetic of modern AI interfaces, and highly desaturated from the primary hue.
- Accent color: A bright, clear aqua-cyan (#0DF7FF), used sparingly for highlights, interactive elements, and conveying a futuristic feel, analogous to the primary color but with higher saturation and brightness for visual impact.
- Main user interface font: 'Inter' (sans-serif), selected for its modern, clean, and highly readable characteristics, suitable for both headlines and extensive body text in a chat application. Code blocks within responses will use 'Source Code Pro' (monospace) for optimal readability.
- Minimalistic, line-based icons will be used throughout the application to maintain a clean, modern aesthetic consistent with the Google Gemini-inspired UI. Icons should be clear and easily discernible.
- A responsive layout featuring a persistent left sidebar for navigation (New Chat, Chat History, Modes, Settings, Account), a central conversation area, and dynamic UI elements designed for seamless display across both mobile and desktop devices.
- Subtle and fluid UI animations, including typing indicators during AI response generation and smooth transitions for UI state changes (e.g., chat loading, mode switching), enhancing the interactive and modern feel of the application.