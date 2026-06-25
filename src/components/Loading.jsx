export default function Loading({ full = false }) {
  return (
    <div className={full ? 'h-screen flex items-center justify-center' : 'flex items-center justify-center py-10'}>
      <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}
