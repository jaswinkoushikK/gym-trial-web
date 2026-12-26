import { Link } from 'react-router-dom'
export default function NotFound() {
  return (
    <div className="text-center py-32">
      <h1 className="text-6xl font-bold text-yellow-500">404</h1>
      <p className="text-gray-400 mt-4">Page not found</p>
      <Link to="/" className="inline-block mt-6 px-6 py-2 bg-yellow-500 text-black rounded font-semibold">Go Home</Link>
    </div>
  )
}
