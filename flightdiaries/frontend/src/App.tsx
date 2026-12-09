import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import axios from 'axios'
import type { DiaryEntry, NewDiaryEntry, Weather, Visibility } from './types'
import diaryService from './diaryService'
import './App.css'

const weatherOptions: Weather[] = [
  'sunny',
  'rainy',
  'cloudy',
  'stormy',
  'windy',
]

const visibilityOptions: Visibility[] = [
  'great',
  'good',
  'ok',
  'poor',
]

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const responseData: unknown = error.response?.data

    if (typeof responseData === 'string') {
      return responseData
    }

    if (
      typeof responseData === 'object' &&
      responseData !== null &&
      'error' in responseData &&
      typeof responseData.error === 'string'
    ) {
      return responseData.error
    }

    if (
      typeof responseData === 'object' &&
      responseData !== null &&
      'message' in responseData &&
      typeof responseData.message === 'string'
    ) {
      return responseData.message
    }

    return error.message
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'An unknown error occurred'
}

const App = () => {
  const [diaries, setDiaries] = useState<DiaryEntry[]>([])
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [weather, setWeather] = useState<Weather>('sunny')
  const [visibility, setVisibility] = useState<Visibility>('good')

  useEffect(() => {
    const fetchDiaries = async () => {
      try {
        const entries = await diaryService.getAll()
        setDiaries(entries)
      } catch (error: unknown) {
        setErrorMessage(getErrorMessage(error))
      }
    }

    void fetchDiaries()
  }, [])

  const submitDiary = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorMessage(null)

    const newEntry: NewDiaryEntry = {
      date,
      weather,
      visibility,
    }

    try {
      const createdEntry = await diaryService.create(newEntry)
      setDiaries((currentDiaries) => currentDiaries.concat(createdEntry))
      setErrorMessage(null)
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error))
    }
  }

  return (
    <main className="container">
      <h1>Flight Diaries</h1>

      <h2>Add a new diary entry</h2>

      <form onSubmit={submitDiary} className="diary-form">
        <div>
          <label htmlFor="date">Date</label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
          />
        </div>

        <fieldset>
          <legend>Weather</legend>
          <div className="radio-options">
            {weatherOptions.map((option) => (
              <label key={option} className="radio-option">
                <input
                  type="radio"
                  name="weather"
                  value={option}
                  checked={weather === option}
                  onChange={() => setWeather(option)}
                />
                {option}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Visibility</legend>
          <div className="radio-options">
            {visibilityOptions.map((option) => (
              <label key={option} className="radio-option">
                <input
                  type="radio"
                  name="visibility"
                  value={option}
                  checked={visibility === option}
                  onChange={() => setVisibility(option)}
                />
                {option}
              </label>
            ))}
          </div>
        </fieldset>

        <button type="submit">Add entry</button>
      </form>

      {errorMessage && <p className="error">{errorMessage}</p>}

      <h2>Diary entries</h2>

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
