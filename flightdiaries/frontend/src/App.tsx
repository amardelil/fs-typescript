import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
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
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'An unknown error occurred'
        )
      }
    }

    void fetchDiaries()
  }, [])

  const submitDiary = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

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
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'An unknown error occurred'
      )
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

        <div>
          <label htmlFor="weather">Weather</label>
          <select
            id="weather"
            value={weather}
            onChange={(event) => setWeather(event.target.value as Weather)}
          >
            {weatherOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="visibility">Visibility</label>
          <select
            id="visibility"
            value={visibility}
            onChange={(event) =>
              setVisibility(event.target.value as Visibility)
            }
          >
            {visibilityOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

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
