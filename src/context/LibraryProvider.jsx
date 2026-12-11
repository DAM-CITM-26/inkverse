import LibraryContext from './LibraryContext'
import { useLibraryState } from '../hooks/useLibraryState'

function LibraryProvider({ children }) {

    const libraryState = useLibraryState()

    return (
        <LibraryContext.Provider value={libraryState}>
            {children}
        </LibraryContext.Provider>
    )
}

export default LibraryProvider