import axios from 'axios'
import type { DiaryEntry, NewDiaryEntry } from './types'

const baseUrl = '/api/diaries'

const getAll = async (): Promise<DiaryEntry[]> => {
  const response = await axios.get<DiaryEntry[]>(baseUrl)
  return response.data
}

const create = async (newEntry: NewDiaryEntry): Promise<DiaryEntry> => {
  const response = await axios.post<DiaryEntry>(baseUrl, newEntry)
  return response.data
}

export default { getAll, create }
