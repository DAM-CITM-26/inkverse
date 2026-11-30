
import { useState } from 'react'

import Loading from '../components/molecules/Loading'
import ErrorState from '../components/molecules/ErrorState'
import EmptyState from '../components/molecules/EmptyState'

function ComponentStatesPreview() {
  const [activeState, setActiveState] = useState('loading')

  // Simulamos un nuevo intento de carga.
  const handleRetry = () => {
    setActiveState('loading')
  }

  return (
    <section className="stack">

      <h2>Component States Preview</h2>

      {/* Permite seleccionar el estado que queremos visualizar */}
      <div className="row">
        <button onClick={() => setActiveState('loading')}>
          Loading
        </button>

        <button onClick={() => setActiveState('error')}>
          Error
        </button>

        <button onClick={() => setActiveState('empty')}>
          Empty
        </button>
      </div>

      {/* Renderizamos el componente seleccionado */}
      {activeState === 'loading' && (
        <Loading message="Loading your content..." />
      )}

      {activeState === 'error' && (
        <ErrorState
          title="Couldn't load your content"
          message="Something went wrong. Please try again."
          onRetry={handleRetry}
        />
      )}

      {activeState === 'empty' && (
        <EmptyState
          title="No works found"
          message="There are no works available in this section yet."
        />
      )}

    </section>
  )
}

export default ComponentStatesPreview
