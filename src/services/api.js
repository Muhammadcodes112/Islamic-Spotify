import axios from 'axios';

const BASE_URL = 'https://api.alquran.cloud/v1';

/** Featured reciters (alquran.cloud identifiers) — streamable verse-by-verse */
export const FEATURED_RECITER_IDS = [
  'ar.alafasy',
  'ar.abdurrahmaansudais',
  'ar.saoodshuraym',
  'ar.mahermuaiqly',
  'ar.abdulbasitmurattal',
  'ar.husary',
  'ar.hudhaify',
  'ar.muhammadayyoub',
  'ar.shaatree',
  'ar.ahmedajamy',
];

export const quranApi = {
  getSurahMetaData: async () => {
    try {
      const response = await axios.get(`${BASE_URL}/surah`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching surah metadata:', error);
      return [];
    }
  },

  /** All audio editions (reciters) — merge with featured for home shortcuts */
  getAudioEditions: async () => {
    try {
      const response = await axios.get(`${BASE_URL}/edition/format/audio`);
      return response.data.data || [];
    } catch (error) {
      console.error('Error fetching audio editions:', error);
      return [];
    }
  },

  getSurahAudio: async (surahNumber, reciterId) => {
    try {
      const response = await axios.get(`${BASE_URL}/surah/${surahNumber}/${reciterId}`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching surah audio:', error);
      return null;
    }
  },

  getSurahTranslation: async (surahNumber, translationId = 'en.sahih') => {
    try {
      const response = await axios.get(`${BASE_URL}/surah/${surahNumber}/${translationId}`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching surah translation:', error);
      return null;
    }
  },
};
