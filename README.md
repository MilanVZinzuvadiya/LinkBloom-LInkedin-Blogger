# LinkBloom

LinkBloom is a LinkedIn posting automation tool. Generate, preview, and publish LinkedIn posts using AI.

## Features

- Generate engaging LinkedIn posts using AI (Google Gemini, OpenAI, Anthropic Claude).
- Customize post length, type, tone, and style.
- Preview generated posts before publishing.
- Save posts as drafts and view history.
- Manage API keys and LinkedIn integration settings.

## Getting Started

1. Clone the repository.
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`
3. Start the development server:
   \`\`\`bash
   npm run dev
   \`\`\`
4. Open your browser and navigate to \`http://localhost:3000\`.

## Configuration

To use the AI generation features, you will need to configure your API keys in the Settings page of the application.

- **Google Gemini API Key:** Required for using the Gemini model.
- **OpenAI API Key:** Required for using OpenAI models.
- **Claude API Key:** Required for using Anthropic Claude models.

To publish directly to LinkedIn, you will need to configure your LinkedIn Client ID, Client Secret, and Access Token in the Settings page.

## Technologies Used

- React
- TypeScript
- Tailwind CSS
- Vite
- Express
- Better SQLite3
- Google Gen AI SDK
- OpenAI SDK
- Anthropic SDK
