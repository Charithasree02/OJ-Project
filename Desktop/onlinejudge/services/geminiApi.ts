import { GoogleGenerativeAI } from "@google/generative-ai"

// Initialize Gemini AI
const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "your-gemini-api-key-here"

let genAI: GoogleGenerativeAI | null = null
let model: any = null

// Initialize the AI service
function initializeGemini() {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === "your-gemini-api-key-here") {
    console.warn("Gemini API key not configured. Using mock responses.")
    return false
  }

  try {
    genAI = new GoogleGenerativeAI(GEMINI_API_KEY)
    // Use the correct model name - gemini-1.5-flash is the current available model
    model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
    return true
  } catch (error) {
    console.error("Failed to initialize Gemini AI:", error)
    return false
  }
}

export class GeminiService {
  private isInitialized: boolean

  constructor() {
    this.isInitialized = initializeGemini()
  }

  async getCodeFeedback(
    problemName: string,
    code: string,
    language: string,
    verdict: string,
    problemStatement?: string,
  ): Promise<string> {
    if (!this.isInitialized || !model) {
      return this.getMockFeedback(verdict, language, problemName)
    }

    try {
      const prompt = `
You are an expert programming mentor and code reviewer. Analyze this coding solution and provide constructive feedback.

**Problem:** ${problemName}
${problemStatement ? `**Problem Statement:** ${problemStatement}` : ""}

**Language:** ${language}
**Submission Verdict:** ${verdict}

**Code:**
\`\`\`${language}
${code}
\`\`\`

Please provide:
1. **Code Quality Analysis**: Review the code structure, readability, and best practices
2. **Algorithm Analysis**: Evaluate the approach and time/space complexity
3. **Specific Feedback**: Based on the verdict (${verdict}), provide targeted advice
4. **Improvement Suggestions**: Concrete steps to enhance the solution
5. **Alternative Approaches**: If applicable, mention other ways to solve this problem

Keep your feedback:
- Constructive and educational
- Specific with examples
- Encouraging while being honest about issues
- Focused on learning and improvement

Format your response in a clear, structured way that helps the programmer learn and grow.
      `

      const result = await model.generateContent(prompt)
      const response = await result.response
      return response.text()
    } catch (error) {
      console.error("Gemini API Error:", error)
      return this.getMockFeedback(verdict, language, problemName)
    }
  }

  async getCodeExplanation(code: string, language: string): Promise<string> {
    if (!this.isInitialized || !model) {
      return this.getMockExplanation(code, language)
    }

    try {
      const prompt = `
Explain this ${language} code in a clear, educational way:

\`\`\`${language}
${code}
\`\`\`

Please provide:
1. **Overview**: What does this code do?
2. **Step-by-step breakdown**: Explain each major section
3. **Key concepts**: Highlight important programming concepts used
4. **Potential improvements**: Suggest optimizations or better practices

Keep the explanation beginner-friendly but thorough.
      `

      const result = await model.generateContent(prompt)
      const response = await result.response
      return response.text()
    } catch (error) {
      console.error("Gemini API Error:", error)
      return this.getMockExplanation(code, language)
    }
  }

  async getHint(problemName: string, problemStatement: string, language: string): Promise<string> {
    if (!this.isInitialized || !model) {
      return this.getMockHint(problemName, language)
    }

    try {
      const prompt = `
Provide a helpful hint for solving this coding problem. Don't give away the complete solution, but guide the programmer in the right direction.

**Problem:** ${problemName}
**Problem Statement:** ${problemStatement}
**Preferred Language:** ${language}

Please provide:
1. **Approach Hint**: Suggest the general algorithm or data structure to consider
2. **Key Insight**: Share the main insight needed to solve this problem
3. **Implementation Tip**: Give a specific tip for ${language} implementation
4. **Edge Cases**: Mention important edge cases to consider

Keep the hint helpful but not too revealing - the goal is to guide learning, not provide the answer.
      `

      const result = await model.generateContent(prompt)
      const response = await result.response
      return response.text()
    } catch (error) {
      console.error("Gemini API Error:", error)
      return this.getMockHint(problemName, language)
    }
  }

  private getMockFeedback(verdict: string, language: string, problemName: string): string {
    const feedbackTemplates = {
      Accepted: [
        `🎉 **Excellent work!** Your solution for "${problemName}" is correct and well-implemented.

**Code Quality Analysis:**
- Clean and readable code structure
- Good variable naming conventions
- Proper ${language} syntax usage

**Algorithm Analysis:**
- Efficient approach with good time complexity
- Memory usage is within acceptable limits
- Logic flow is clear and easy to follow

**Suggestions for Growth:**
- Consider adding comments for complex logic sections
- Think about edge cases and error handling
- Explore if there are alternative approaches with different trade-offs

Keep up the great work! 🚀`,

        `✅ **Perfect solution!** Your code successfully solves "${problemName}".

**Strengths:**
- Correct algorithm implementation
- Good code organization
- Efficient use of ${language} features

**Next Steps:**
- Try solving similar problems to reinforce concepts
- Consider the time and space complexity of your solution
- Practice explaining your approach to others

Excellent problem-solving skills! 💪`,
      ],

      "Wrong Answer": [
        `🤔 **Close, but not quite there!** Your approach for "${problemName}" has the right idea but needs some adjustments.

**Code Review:**
- The overall structure looks good
- Logic flow is mostly correct
- ${language} syntax is properly used

**Areas to Focus On:**
- Check your boundary conditions and edge cases
- Verify your algorithm handles all input scenarios
- Double-check mathematical operations and comparisons

**Debugging Tips:**
- Test with the provided examples step by step
- Add print statements to trace your logic
- Consider what happens with minimum/maximum inputs

You're on the right track! 🎯`,

        `⚠️ **Algorithm needs refinement** for "${problemName}".

**What's Working:**
- Good code structure and readability
- Proper use of ${language} constructs
- Clear variable naming

**What to Improve:**
- Review the problem requirements carefully
- Check if you're handling all specified conditions
- Verify your output format matches expectations

**Suggestion:**
Try walking through your code with the sample inputs manually. This often reveals where the logic diverges from expectations.

Keep debugging - you're learning valuable skills! 🔍`,
      ],

      "Wrong Answer (Hidden Test Case)": [
        `🔍 **Hidden test case challenge!** Your solution works for sample cases but fails on edge cases.

**Analysis:**
- Your basic algorithm is correct
- Sample test cases pass successfully
- Hidden test case reveals an edge case issue

**Common Hidden Test Issues:**
- Empty inputs or single elements
- Maximum/minimum constraint values
- Special characters or formatting
- Boundary conditions

**Debugging Strategy:**
- Think about extreme cases
- Consider what the problem doesn't explicitly mention
- Test with edge values like 0, 1, maximum limits
- Review constraints carefully

Hidden test cases teach us to think comprehensively! 🧠`,
      ],

      "Time Limit Exceeded": [
        `⏰ **Optimization needed!** Your solution for "${problemName}" is correct but too slow.

**Current Analysis:**
- Logic is sound and produces correct results
- Code is well-structured and readable
- Algorithm choice needs optimization

**Performance Improvements:**
- Consider more efficient data structures (hash maps, sets, etc.)
- Look for opportunities to reduce nested loops
- Think about mathematical shortcuts or patterns

**${language} Specific Tips:**
- Use built-in optimized functions when available
- Consider list comprehensions (Python) or STL algorithms (C++)
- Avoid unnecessary string concatenations in loops

**Next Steps:**
Research more efficient algorithms for this problem type. Sometimes a completely different approach is needed!

Your logic is correct - now let's make it faster! ⚡`,
      ],

      "Runtime Error": [
        `💥 **Runtime issue detected** in your "${problemName}" solution.

**Code Structure:**
- Overall approach looks reasonable
- ${language} syntax is mostly correct
- Logic flow has potential

**Common Runtime Issues:**
- Array/list index out of bounds
- Null pointer or undefined variable access
- Division by zero
- Stack overflow from infinite recursion

**Debugging Strategy:**
1. Add boundary checks for array access
2. Initialize all variables properly
3. Handle edge cases (empty inputs, single elements)
4. Check for potential infinite loops

**${language} Specific:**
- Use proper exception handling
- Validate input parameters
- Check object/variable existence before use

Debug step by step - runtime errors are usually easier to fix than logic errors! 🔧`,
      ],
    }

    const templates = feedbackTemplates[verdict as keyof typeof feedbackTemplates] || feedbackTemplates["Wrong Answer"]
    return templates[Math.floor(Math.random() * templates.length)]
  }

  private getMockHint(problemName: string, language: string): string {
    const hints = {
      "Two Sum": [
        `💡 **Approach Hint**: Think about using a hash map/dictionary to store numbers you've seen before.

**Key Insight**: For each number, you can calculate what its "partner" should be (target - current number).

**${language} Implementation Tip**: ${
          language === "python"
            ? "Use a dictionary to store {number: index} pairs"
            : language === "javascript"
              ? "Use a Map or plain object to store number-index pairs"
              : "Use an unordered_map or HashMap for O(1) lookups"
        }

**Edge Cases**: Consider duplicate numbers and ensure you don't use the same element twice.`,

        `🎯 **Algorithm Hint**: Instead of checking every pair (O(n²)), try to solve it in one pass.

**Key Insight**: As you iterate through the array, check if the "complement" of the current number exists in your data structure.

**Implementation Strategy**: 
1. Create a lookup structure
2. For each number, calculate complement = target - number
3. Check if complement exists
4. If yes, return indices; if no, store current number

This reduces time complexity from O(n²) to O(n)!`,
      ],

      "Palindrome Check": [
        `💡 **Approach Hint**: Use two pointers - one from the start, one from the end.

**Key Insight**: A palindrome reads the same forwards and backwards. You only need to check half the string.

**${language} Implementation Tip**: ${
          language === "python"
            ? "Use string slicing and the isalnum() method to handle non-alphanumeric characters"
            : "Convert to lowercase and filter out non-alphanumeric characters first"
        }

**Edge Cases**: Empty strings, single characters, and strings with only special characters.`,

        `🎯 **Algorithm Hint**: Clean the string first, then use the two-pointer technique.

**Key Insight**: Ignore case and non-alphanumeric characters when comparing.

**Steps**:
1. Convert to lowercase
2. Remove non-alphanumeric characters  
3. Compare characters from both ends moving inward
4. If any pair doesn't match, it's not a palindrome

Time complexity: O(n), Space complexity: O(1) if done in-place.`,
      ],

      "Valid Parentheses": [
        `💡 **Data Structure Hint**: This is a perfect use case for a stack!

**Key Insight**: Every opening bracket must have a corresponding closing bracket in the correct order.

**${language} Implementation Tip**: ${
          language === "python"
            ? "Use a list as a stack with append() and pop()"
            : language === "javascript"
              ? "Use an array with push() and pop() methods"
              : "Use std::stack or java.util.Stack"
        }

**Algorithm**: Push opening brackets onto stack, pop when you see closing brackets.`,

        `🎯 **Pattern Recognition**: Think about the Last-In-First-Out (LIFO) nature of nested brackets.

**Key Insight**: The most recently opened bracket should be the first to be closed.

**Steps**:
1. Iterate through each character
2. If opening bracket: push to stack
3. If closing bracket: check if it matches the top of stack
4. Stack should be empty at the end

Edge cases: Empty string (valid), unmatched brackets, wrong order.`,
      ],
    }

    const problemHints = hints[problemName as keyof typeof hints] || [
      `💡 **General Hint**: Break down the problem into smaller steps.

**Approach**: 
1. Understand the input and expected output
2. Think about the constraints and edge cases
3. Consider what data structures might help
4. Start with a brute force solution, then optimize

**${language} Tips**: Use the language's built-in functions and libraries when appropriate.

**Debugging**: Test with the sample inputs first, then think about edge cases.`,
    ]

    return problemHints[Math.floor(Math.random() * problemHints.length)]
  }

  private getMockExplanation(code: string, language: string): string {
    return `## Code Explanation (${language})

**Overview**: This code appears to be a solution implementation in ${language}.

**Structure Analysis**:
- The code follows standard ${language} conventions
- Variables and functions are appropriately named
- Logic flow is generally clear

**Key Concepts Used**:
- Basic ${language} syntax and constructs
- Problem-solving approach
- Data manipulation techniques

**Potential Improvements**:
- Consider adding comments for complex logic
- Think about edge case handling
- Optimize for better performance if needed

**Learning Points**:
- This demonstrates fundamental programming concepts
- Good practice for ${language} development
- Shows problem-solving methodology

*Note: For detailed code analysis, please ensure your Gemini API key is properly configured.*`
  }
}

export const geminiService = new GeminiService()
