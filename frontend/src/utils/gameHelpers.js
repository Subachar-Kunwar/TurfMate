// Games that are still ahead of us and not finished or cancelled.
// Expects `games` already sorted by date (the API does that).
export function getUpcomingGames(games) {
  const today = new Date().toLocaleDateString('en-CA')
  return games.filter(
    (game) => game.game_date >= today && (game.status === 'open' || game.status === 'closed'),
  )
}

export function countByStatus(games, status) {
  return games.filter((game) => game.status === status).length
}
