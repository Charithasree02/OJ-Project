# Mystical Judge - Online Coding Platform

A magical coding challenge platform with AI-powered feedback using Gemini AI.

## 🚀 Features

- **Advanced Code Editor**: Syntax highlighting, auto-indentation, bracket matching
- **AI-Powered Feedback**: Real-time code analysis using Google's Gemini AI
- **Multiple Languages**: Python, C++, Java, JavaScript support
- **Mystical UI**: Beautiful dark theme with magical effects
- **Smart Hints**: Get AI-generated hints when stuck
- **Code Explanation**: AI explains your code logic

## 🔧 Setup Instructions

### 1. Get Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy your API key

### 2. Configure Environment

Create a `.env.local` file in your project root:

\`\`\`env
NEXT_PUBLIC_GEMINI_API_KEY=your_actual_gemini_api_key_here
\`\`\`

**Important**: Replace `your_actual_gemini_api_key_here` with your real Gemini API key.

### 3. Test the Integration

1. Register/login to the platform
2. Go to any problem (e.g., "Two Sum")
3. Write some code in the editor
4. Click "Submit Solution"
5. Check if you receive AI-generated feedback

## 🎮 How to Use

### Code Editor Features:
- **Tab**: Auto-indentation (4 spaces)
- **Enter**: Smart line breaks with proper indentation
- **Backspace**: Smart dedentation
- **Auto-brackets**: Automatic closing of (), [], {}, "", ''
- **Line numbers**: Visual line numbering
- **Syntax highlighting**: Keywords, strings, comments highlighted

### AI Features:
- **💡 Get Hint**: Click for problem-solving hints
- **🤖 AI Feedback**: Automatic feedback after code submission
- **📝 Code Explanation**: AI explains your code logic

## 🔮 Magic Features

- **Mystical Theme**: Purple/blue gradients with glowing effects
- **Animated UI**: Smooth transitions and hover effects
- **Smart Templates**: Language-specific code templates
- **Real-time Stats**: Track your coding progress

## 🛠️ Technical Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Styling**: Tailwind CSS with custom magical theme
- **AI**: Google Gemini Pro API
- **Icons**: Lucide React
- **Components**: shadcn/ui

## 📝 Code Editor Shortcuts

| Key | Action |
|-----|--------|
| `Tab` | Add 4-space indentation |
| `Enter` | Smart line break with auto-indent |
| `Backspace` | Smart dedentation (removes 4 spaces) |
| `(`, `[`, `{` | Auto-close brackets |
| `"`, `'` | Auto-close quotes |

## 🎯 Problem Solving Flow

1. **Browse Problems** - Filter by difficulty or search
2. **Read Statement** - Understand the problem requirements
3. **Get Hint** - Use AI hints if stuck
4. **Write Code** - Use the advanced code editor
5. **Submit** - Get instant AI feedback
6. **Learn** - Review feedback and improve

## 🔐 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_GEMINI_API_KEY` | Your Gemini AI API key | Yes |

## 🚨 Troubleshooting

### AI Feedback Not Working?
1. Check if your Gemini API key is correctly set in `.env.local`
2. Ensure the API key has proper permissions
3. Check browser console for any API errors

### Code Editor Issues?
1. Try refreshing the page
2. Check if JavaScript is enabled
3. Clear browser cache

## 🌟 Contributing

Feel free to contribute to make this platform even more magical!

---

**Happy Coding! 🎭✨**
