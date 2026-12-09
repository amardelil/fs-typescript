import { useEffect, useState } from 'react'
import type { DiaryEntry } from './types'
import diaryService from './diaryService'
import './App.css'

const App = () => {
  const [diaries, setDiaries] = useState<DiaryEntry[]>([])
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    const fetchDiaries = async () => {
      try {
        const entries = await diaryService.getAll()
        setDiaries(entries)
      } catch (error: unknown) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'An unknown error occurred'
        )
      }
    }

    void fetchDiaries()
  }, [])

  return (
    <main className="container">
      <h1>Flight Diaries</h1>

      {errorMessage && (
        <p className="error">{errorMessage}</p>
      )}

      <h2>Diary entries</h2>

      {diaries.length === 0 && !errorMessage && (
        <p>Loading diary entries...</p>
      )}

      {diaries.map((diary) => (
        <article className="diary-entry" key={diary.id}>
          <h3>{diary.date}</h3>
          <p>Weather: {diary.weather}</p>
          <p>Visibility: {diary.visibility}</p>
        </article>
      ))}
    </main>
  )
}

export default App
