import { HashRouter, Routes, Route } from 'react-router-dom'
import { Experience } from './ui/Experience'
import { ReaderMode } from './ui/ReaderMode'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Experience />} />
        <Route path="/exhibit/:id" element={<Experience />} />
        <Route path="/read" element={<ReaderMode />} />
        <Route path="/read/:id" element={<ReaderMode />} />
      </Routes>
    </HashRouter>
  )
}
