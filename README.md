# Webcam OCR App

A modern web application that extracts text from your webcam feed in real-time using OCR (Optical Character Recognition).

## Features

- 🎥 Live webcam feed
- 📝 Real-time text extraction using Tesseract.js
- 📋 Copy extracted text to clipboard
- 🎨 Modern, responsive UI
- ⚡ Automatic text extraction every 2 seconds
- 🔄 Manual extraction on demand

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A webcam connected to your device
- Modern browser with camera permissions

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

4. Grant camera permissions when prompted

5. Click "Start Camera" to begin text extraction

## Usage

1. **Start Camera**: Click the "Start Camera" button to activate your webcam
2. **Automatic Extraction**: Text is automatically extracted every 2 seconds
3. **Manual Extraction**: Click "Extract Text Now" for immediate extraction
4. **Copy Text**: Click the "Copy" button to copy extracted text to clipboard
5. **Clear Text**: Click "Clear" to remove the extracted text
6. **Stop Camera**: Click "Stop Camera" to stop the webcam feed

## Technology Stack

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tesseract.js** - Client-side OCR engine
- **CSS Modules** - Styled components

## Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## Notes

- The OCR accuracy depends on:
  - Camera quality
  - Lighting conditions
  - Text clarity and size
  - Camera distance from text
- For best results, ensure good lighting and hold text steady
- The app processes images client-side, so no data is sent to external servers

## License

MIT

# web-text
