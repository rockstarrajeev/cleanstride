import AsyncStorage from '@react-native-async-storage/async-storage';

const HISTORY_KEY = 'cleanstride_walk_history';

/**
 * Saves a completed walk session to local storage.
 * @param {object} walk - Walk data to persist.
 */
export async function saveWalk(walk) {
  try {
    const existing = await loadWalks();
    const updated = [walk, ...existing];
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save walk:', e);
  }
}

/**
 * Loads all saved walk sessions from local storage.
 * @returns {Promise<Array>} Array of walk objects.
 */
export async function loadWalks() {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to load walks:', e);
    return [];
  }
}
