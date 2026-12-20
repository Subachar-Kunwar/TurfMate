import { useEffect, useState } from 'react'
import { getGames } from '../api/games'

// Loads games for a dashboard. `isLoading` is derived from the request key,
// so nothing is set synchronously inside the effect.
function useGames({ status = '', mine = false } = {}) {
  const requestKey = `${status}|${mine}`
  const [result, setResult] = useState({ key: '', games: [], error: '' })

  useEffect(() => {
    let active = true

    getGames({ status, mine })
      .then(({ games }) => active && setResult({ key: requestKey, games, error: '' }))
      .catch((error) => active && setResult({ key: requestKey, games: [], error: error.message }))

    return () => {
      active = false
    }
  }, [status, mine, requestKey])

  return { games: result.games, error: result.error, isLoading: result.key !== requestKey }
}

export default useGames
