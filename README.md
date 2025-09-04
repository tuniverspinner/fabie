# Conversation Explorer

A web-based tool for parsing and exploring chat conversations exported as HTML from AI interfaces like Claude or ChatGPT.

## Motivation

When working with AI chat platforms, conversations can become long and complex. Exporting conversations as HTML provides a raw format that's difficult to read and navigate. Conversation Explorer solves this by:

- **Parsing HTML exports** into clean, readable conversation threads
- **Interactive exploration** with copy, like/dislike, and retry buttons
- **Easy sharing** of formatted conversations without platform dependencies
- **Developer-friendly** tool for analyzing conversation patterns and structures

This tool is particularly useful for:
- Reviewing long AI conversations
- Sharing conversation examples in documentation
- Analyzing conversation flow and structure
- Creating clean exports for archiving

## How to Use

### Quick Start
1. Open `conversation-explorer.html` in your web browser
2. Paste your conversation HTML into the input textarea
3. Click "Parse & Display" or wait for auto-parsing (1 second after pasting)
4. Explore the rendered conversation with interactive features

### Features

- **Auto-parsing**: Automatically parses HTML 1 second after you stop typing
- **Manual parsing**: Click "Parse & Display" button for immediate results
- **Sample data**: Click "Load Sample" to see the tool in action
- **Interactive elements**:
  - Copy message content to clipboard
  - Like/dislike messages
  - Retry functionality (placeholder)
- **Clear function**: Reset the interface with "Clear" button

### Supported HTML Format

The tool parses HTML with specific data attributes:
- `data-test-render-count`: Identifies message containers
- `data-testid="user-message"`: User messages
- `.font-claude-response`: Assistant messages

### Example Usage

```html
<!-- Paste HTML like this into the textarea -->
<div data-test-render-count="1">
  <div data-testid="user-message">Hello, how are you?</div>
</div>
<div data-test-render-count="1">
  <div class="font-claude-response">I'm doing well, thank you!</div>
</div>
```

## Technical Details

- **Frontend-only**: No server required, runs entirely in the browser
- **Vanilla JavaScript**: No external dependencies
- **Responsive design**: Works on desktop and mobile devices
- **Clipboard API**: Modern browsers supported, with fallback for older versions

## Files

- `conversation-explorer.html`: Main HTML structure
- `conversation-explorer.js`: Core parsing and rendering logic
- `conversation-explorer.css`: Styling and layout
- `README.md`: This documentation

## Browser Support

Works in all modern browsers that support:
- ES6+ JavaScript
- DOMParser API
- Clipboard API (with fallback)

## Contributing

Feel free to submit issues or pull requests to improve the tool.

## License

MIT License - feel free to use and modify as needed.
