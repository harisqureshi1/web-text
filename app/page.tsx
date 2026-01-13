'use client'

import { useState, useRef, useEffect } from 'react'
import { createWorker } from 'tesseract.js'
import styles from './page.module.css'

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isStreaming, setIsStreaming] = useState(false)
  const [extractedText, setExtractedText] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const workerRef = useRef<any>(null)

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
    }
  }, [])

  const initializeWorker = async () => {
    if (!workerRef.current) {
      const worker = await createWorker('eng')
      workerRef.current = worker
    }
    return workerRef.current
  }

  const startCamera = async () => {
    try {
      setError(null)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      })
      
      streamRef.current = stream
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
        setIsStreaming(true)
        
        // Initialize OCR worker
        await initializeWorker()
        
        // Start periodic text extraction
        startTextExtraction()
      }
    } catch (err) {
      setError('Failed to access camera. Please ensure you have granted camera permissions.')
      console.error('Error accessing camera:', err)
    }
  }

  const stopCamera = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    
    setIsStreaming(false)
    setExtractedText('')
  }

  const captureFrame = () => {
    if (!videoRef.current || !canvasRef.current) return null
    
    const video = videoRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    
    if (!ctx) return null
    
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    
    return canvas
  }

  const extractText = async () => {
    if (!isStreaming || isProcessing) return
    
    const canvas = captureFrame()
    if (!canvas) return
    
    try {
      setIsProcessing(true)
      const worker = await initializeWorker()
      const { data: { text } } = await worker.recognize(canvas)
      
      if (text.trim()) {
        setExtractedText(text.trim())
      }
    } catch (err) {
      console.error('OCR Error:', err)
      setError('Failed to extract text. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  const startTextExtraction = () => {
    // Extract text every 2 seconds
    intervalRef.current = setInterval(() => {
      extractText()
    }, 2000)
    
    // Also extract immediately
    extractText()
  }

  const copyToClipboard = async () => {
    if (!extractedText) return
    
    try {
      await navigator.clipboard.writeText(extractedText)
      alert('Text copied to clipboard!')
    } catch (err) {
      console.error('Failed to copy:', err)
      setError('Failed to copy text to clipboard')
    }
  }

  const clearText = () => {
    setExtractedText('')
  }

  return (
    <main className={styles.main}>
      <div className={styles.container}>
        <h1 className={styles.title}>Webcam OCR</h1>
        <p className={styles.subtitle}>Extract text from your webcam in real-time</p>
        
        {error && (
          <div className={styles.error}>
            {error}
          </div>
        )}

        <div className={styles.videoContainer}>
          <video
            ref={videoRef}
            className={styles.video}
            autoPlay
            playsInline
            muted
          />
          <canvas ref={canvasRef} className={styles.canvas} />
          {!isStreaming && (
            <div className={styles.placeholder}>
              <p>Camera feed will appear here</p>
              <p className={styles.placeholderSubtext}>Click "Start Camera" to begin</p>
            </div>
          )}
        </div>

        <div className={styles.controls}>
          {!isStreaming ? (
            <button 
              onClick={startCamera}
              className={styles.button}
            >
              Start Camera
            </button>
          ) : (
            <button 
              onClick={stopCamera}
              className={`${styles.button} ${styles.buttonStop}`}
            >
              Stop Camera
            </button>
          )}
          
          {isStreaming && (
            <button 
              onClick={extractText}
              disabled={isProcessing}
              className={`${styles.button} ${styles.buttonSecondary}`}
            >
              {isProcessing ? 'Processing...' : 'Extract Text Now'}
            </button>
          )}
        </div>

        {extractedText && (
          <div className={styles.textContainer}>
            <div className={styles.textHeader}>
              <h2>Extracted Text</h2>
              <div className={styles.textActions}>
                <button 
                  onClick={copyToClipboard}
                  className={styles.copyButton}
                  title="Copy to clipboard"
                >
                  📋 Copy
                </button>
                <button 
                  onClick={clearText}
                  className={styles.clearButton}
                  title="Clear text"
                >
                  ✕ Clear
                </button>
              </div>
            </div>
            <textarea
              className={styles.textArea}
              value={extractedText}
              readOnly
              placeholder="Extracted text will appear here..."
            />
            <p className={styles.textHint}>
              Text is automatically extracted every 2 seconds. You can also click "Extract Text Now" for manual extraction.
            </p>
          </div>
        )}

        {isProcessing && (
          <div className={styles.processing}>
            <div className={styles.spinner}></div>
            <p>Processing image...</p>
          </div>
        )}
      </div>
    </main>
  )
}

