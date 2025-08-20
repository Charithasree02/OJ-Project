"use client"

import type React from "react"
import { useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Settings, Maximize2 } from "lucide-react"

interface CodeEditorProps {
  value: string
  onChange: (value: string) => void
  language: string
  onLanguageChange: (language: string) => void
  placeholder?: string
}

export function CodeEditor({ value, onChange, language, onLanguageChange, placeholder }: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const textarea = e.currentTarget
    const { selectionStart, selectionEnd } = textarea

    // Handle Tab key for indentation
    if (e.key === "Tab") {
      e.preventDefault()
      const beforeTab = value.substring(0, selectionStart)
      const afterTab = value.substring(selectionEnd)
      const indentSize = getIndentSize(language)
      const indent = " ".repeat(indentSize)
      const newValue = beforeTab + indent + afterTab
      onChange(newValue)

      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = selectionStart + indentSize
      }, 0)
    }

    // Handle Enter key for auto-indentation
    if (e.key === "Enter") {
      e.preventDefault()
      const beforeCursor = value.substring(0, selectionStart)
      const afterCursor = value.substring(selectionEnd)

      const lines = beforeCursor.split("\n")
      const currentLine = lines[lines.length - 1]

      // Calculate indentation of current line
      const indentMatch = currentLine.match(/^(\s*)/)
      let indent = indentMatch ? indentMatch[1] : ""

      // Add extra indentation for certain characters based on language
      const lastChar = currentLine.trim().slice(-1)
      const indentSize = getIndentSize(language)
      const indentStr = " ".repeat(indentSize)

      if (shouldAddIndent(lastChar, language)) {
        indent += indentStr
      }

      const newValue = beforeCursor + "\n" + indent + afterCursor
      onChange(newValue)

      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = selectionStart + 1 + indent.length
      }, 0)
    }

    // Handle backspace for smart dedentation
    if (e.key === "Backspace") {
      const beforeCursor = value.substring(0, selectionStart)
      const afterCursor = value.substring(selectionEnd)

      if (selectionStart === selectionEnd) {
        const lines = beforeCursor.split("\n")
        const currentLine = lines[lines.length - 1]
        const indentSize = getIndentSize(language)
        const indentPattern = new RegExp(`^ {${indentSize}}$`)

        if (indentPattern.test(currentLine)) {
          e.preventDefault()
          const newValue = value.substring(0, selectionStart - indentSize) + afterCursor
          onChange(newValue)

          setTimeout(() => {
            textarea.selectionStart = textarea.selectionEnd = selectionStart - indentSize
          }, 0)
        }
      }
    }

    // Handle closing brackets/quotes
    if (shouldAutoClose(e.key)) {
      const closingChar = getClosingChar(e.key)
      if (closingChar && selectionStart === selectionEnd) {
        e.preventDefault()
        const beforeCursor = value.substring(0, selectionStart)
        const afterCursor = value.substring(selectionEnd)
        const newValue = beforeCursor + e.key + closingChar + afterCursor
        onChange(newValue)

        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = selectionStart + 1
        }, 0)
      }
    }
  }

  const getIndentSize = (lang: string) => {
    switch (lang) {
      case "python":
        return 4
      case "cpp":
      case "java":
      case "javascript":
        return 2
      default:
        return 4
    }
  }

  const shouldAddIndent = (lastChar: string, lang: string) => {
    switch (lang) {
      case "python":
        return lastChar === ":"
      case "cpp":
      case "java":
      case "javascript":
        return lastChar === "{" || lastChar === "(" || lastChar === "["
      default:
        return lastChar === ":" || lastChar === "{" || lastChar === "(" || lastChar === "["
    }
  }

  const shouldAutoClose = (key: string) => {
    return ["(", "[", "{", '"', "'"].includes(key)
  }

  const getClosingChar = (key: string) => {
    const pairs: { [key: string]: string } = {
      "(": ")",
      "[": "]",
      "{": "}",
      '"': '"',
      "'": "'",
    }
    return pairs[key]
  }

  const getLanguageTemplate = (lang: string) => {
    switch (lang) {
      case "python":
        return `# Write your Python solution here
def solution():
    # Your code here
    pass

# Example usage:
# result = solution()
# print(result)`

      case "cpp":
        return `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

class Solution {
public:
  // Write your C++ solution here
  void solve() {
    // Your code here
  }
};

int main() {
  Solution sol;
  sol.solve();
  return 0;
}`

      case "java":
        return `import java.util.*;

public class Solution {
  // Write your Java solution here
  public void solve() {
    // Your code here
  }
  
  public static void main(String[] args) {
    Solution sol = new Solution();
    sol.solve();
  }
}`

      case "javascript":
        return `// Write your JavaScript solution here
function solution() {
  // Your code here
}

// Example usage:
// const result = solution();
// console.log(result);`

      default:
        return ""
    }
  }

  // Set template when language changes and editor is empty
  useEffect(() => {
    if (!value.trim()) {
      onChange(getLanguageTemplate(language))
    }
  }, [language])

  return (
    <Card className="glass-card h-full glow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-white font-semibold flex items-center gap-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            Code Editor
          </CardTitle>
          <div className="flex items-center gap-2">
            <Select value={language} onValueChange={onLanguageChange}>
              <SelectTrigger className="w-32 glass border-white/20 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="glass border-white/20">
                <SelectItem value="python">Python</SelectItem>
                <SelectItem value="cpp">C++</SelectItem>
                <SelectItem value="java">Java</SelectItem>
                <SelectItem value="javascript">JavaScript</SelectItem>
              </SelectContent>
            </Select>
            <Button size="sm" variant="ghost" className="text-white/70 hover:text-white">
              <Settings className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="ghost" className="text-white/70 hover:text-white">
              <Maximize2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col h-full p-0">
        <div className="relative flex-1">
          {/* Line numbers */}
          <div className="absolute left-0 top-0 bottom-0 w-12 bg-black/20 border-r border-white/10 text-gray-400 text-sm font-mono overflow-hidden z-10">
            {value.split("\n").map((_, index) => (
              <div key={index} className="h-6 flex items-center justify-end pr-2 leading-6 text-xs">
                {index + 1}
              </div>
            ))}
          </div>

          {/* Code textarea - ONLY this, no overlay */}
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full h-full min-h-96 pl-14 pr-4 py-3 code-editor text-white font-mono text-sm leading-6 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent"
            style={{
              tabSize: getIndentSize(language),
              fontFamily: 'var(--font-mono), "JetBrains Mono", "Fira Code", "Monaco", monospace',
            }}
            spellCheck={false}
          />
        </div>
      </CardContent>
    </Card>
  )
}
