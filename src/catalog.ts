export const categories = ['All', 'Design', 'Code', 'Motion', 'Nature'] as const
export type Category = typeof categories[number]
export type Video = {
  id: string
  title: string
  creator: string
  category: Exclude<Category, 'All'>
  summary: string
  duration: string
}

export const catalog: readonly Video[] = [
  { id: 'afterglow', title: 'Afterglow', creator: 'Color Studies', category: 'Motion', summary: 'A small motion study in warm, layered color.', duration: '0:05' },
  { id: 'grid-study', title: 'The grid study', creator: 'Type Room', category: 'Design', summary: 'A short visual sketch inspired by editorial grids and spacing.', duration: '0:05' },
  { id: 'green-hour', title: 'The green hour', creator: 'Field Notes', category: 'Nature', summary: 'An abstract take on the changing greens of an evening walk.', duration: '0:05' },
  { id: 'blueprint', title: 'Blueprint', creator: 'Loop Lab', category: 'Code', summary: 'A simple animated pattern made with repeated shapes.', duration: '0:05' },
  { id: 'soft-edges', title: 'Soft edges', creator: 'Color Studies', category: 'Design', summary: 'A short composition exploring contrast and rounded forms.', duration: '0:05' },
  { id: 'signal', title: 'Signal in the dark', creator: 'Loop Lab', category: 'Motion', summary: 'A compact visual loop built around a bright moving signal.', duration: '0:05' },
]

export function filterCatalog(source: readonly Video[], query: string, category: Category) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return source.filter(video =>
    (category === 'All' || video.category === category) &&
    terms.every(term => [video.title, video.creator, video.category, video.summary].join(' ').toLowerCase().includes(term)),
  )
}
